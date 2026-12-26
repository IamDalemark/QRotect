import { afterEach, expect, it, vi } from 'vitest';
import { currentSnapshot, loadCurrentSnapshot } from '@/lib/directory/server';
import { GET as health } from '@/app/api/health/route';
import { GET as snapshot } from '@/app/api/public/snapshot/route';
vi.mock('server-only', () => ({}));
afterEach(() => {
  vi.unstubAllEnvs();
});
it('does not serve samples or report a healthy site when configuration is incomplete', async () => {
  vi.stubEnv('SUPABASE_URL', '');
  vi.stubEnv('QROTECT_REVIEW_MODE', '');
  await expect(currentSnapshot()).rejects.toThrow('not configured');
  await expect(loadCurrentSnapshot()).rejects.toThrow('not configured');
  expect((await health()).status).toBe(503);
  expect((await snapshot(new Request('http://localhost/api/public/snapshot'))).status).toBe(503);
});
it('allows an explicit sample preview', async () => {
  vi.stubEnv('QROTECT_REVIEW_MODE', 'sample');
  expect((await currentSnapshot()).fixture).toBe(true);
});
