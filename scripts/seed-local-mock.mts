import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { validateTarget } from './database-content.mjs';
import { localMockDirectory } from './local-mock.mjs';
import { snapshotSchema } from '../src/lib/directory/schema';

// Never use the application's environment files or accept a caller-supplied destination.
const { DB_URL } = JSON.parse(
  execFileSync('pnpm', ['exec', 'supabase', 'status', '-o', 'json'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }),
);
validateTarget('local', DB_URL, undefined, undefined);
const url = new URL(DB_URL);
if (url.hostname !== '127.0.0.1' || url.search) throw new Error('Expected local Supabase.');
const db = new pg.Client({ connectionString: DB_URL });
const draft = localMockDirectory();
const id = randomUUID();
const fixture = snapshotSchema.parse({
  ...draft,
  fixture: true,
  version: id,
  publishedAt: new Date().toISOString(),
});
try {
  await db.connect();
  await db.query('begin');
  const admin =
    await db.query(`select user_id from public.administrators a join auth.users u on u.id = a.user_id
    where a.active and u.email = 'administrator@qrotect.local'`);
  if (admin.rowCount !== 1) throw new Error('Run pnpm setup:local first.');
  const actor = admin.rows[0].user_id;
  await db.query("select set_config('request.jwt.claim.sub',$1,true)", [actor]);
  const state = await db.query('select revision from public.directory_drafts where id for update');
  await db.query('lock table public.publications in share row exclusive mode');
  const current = await db.query(
    'select public._directory_document() payload, exists(select 1 from public.publications) published',
  );
  const { payload, published } = current.rows[0];
  if (
    published ||
    payload.contacts.length ||
    payload.guidance.length ||
    payload.map ||
    payload.testContact ||
    payload.quickCalls?.length
  )
    throw new Error('Local content already exists. No changes made.');
  const saved = await db.query('select public.save_directory($1::jsonb,$2::bigint) revision', [
    draft,
    state.rows[0].revision,
  ]);
  // Install an explicit fixture like seed:demo. Normal publication still requires review.
  await db.query(
    'insert into public.publications(id,snapshot,current,published_by,source_revision) values ($1,$2,true,$3,$4)',
    [id, fixture, actor, saved.rows[0].revision],
  );
  await db.query('commit');
  console.log(
    'Local mock installed with %d contacts and %d illustrated guides.',
    draft.contacts.length,
    draft.guidance.length,
  );
} catch (error) {
  await db.query('rollback').catch(() => {});
  throw error;
} finally {
  await db.end();
}
