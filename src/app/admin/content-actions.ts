'use server';
import { optimizeStepImage, validateMap } from '@/lib/admin/step-image';
import { uploadName } from '@/lib/directory/step-images';
import { revalidatePath, updateTag } from 'next/cache';
import { currentSnapshot, PUBLIC_SNAPSHOT_TAG } from '@/lib/directory/server';
import { requireAdmin } from '@/lib/admin/auth';
import { z } from 'zod';
import { prepareContactInput } from '@/lib/admin/phone-input';
import { itemErrors, itemSchemas, type FieldErrors } from '@/lib/admin/item-validation';
import type { Json } from '@/lib/supabase/database.types';
export async function restorePublication(id: string, revision: number) {
  const { client } = await requireAdmin();
  if (!z.uuid().safeParse(id).success || !Number.isSafeInteger(revision))
    return { ok: false, message: 'Invalid publication.' };
  const { error } = await client.rpc('restore_directory', {
    source_id: id,
    expected_revision: revision,
  });
  if (error)
    return {
      ok: false,
      message: 'Restore failed. Reload the draft; the current publication is unchanged.',
    };
  return refreshPublication('Restored as a new publication');
}
export async function uploadMap(form: FormData) {
  const { client } = await requireAdmin();
  const file = form.get('file');
  const image = file instanceof File && (await validateMap(file));
  if (!image)
    return {
      ok: false,
      message:
        'The file contents must be a PNG, JPEG, or WebP image up to 5 MB that can be opened.',
    };
  const { bytes, ext } = image;
  const id = crypto.randomUUID(),
    assetPath = `${id}.${ext}`;
  const { error } = await client.storage.from('campus-maps').upload(assetPath, bytes, {
    contentType: image.contentType,
    upsert: false,
  });
  return error
    ? { ok: false, message: 'Upload failed. Reconnect and try again.' }
    : {
        ok: true,
        message: 'Image uploaded privately. Complete its reviewed text before publishing.',
        id,
        assetPath,
      };
}

async function refreshPublication(action: string) {
  try {
    // Expire immediately for corrections; do not deliberately serve the previous
    // publication on the first read after a successful administrator mutation.
    updateTag(PUBLIC_SNAPSHOT_TAG);
    revalidatePath('/', 'layout');
    await currentSnapshot();
    return {
      ok: true,
      message: `${action}.`,
    };
  } catch {
    // The transaction already committed. Reporting a failed publication here
    // would invite an unnecessary second publication and hide the real problem.
    return {
      ok: true,
      message: `${action} in the database. Public refresh could not be confirmed. Check the public directory before retrying.`,
    };
  }
}

export async function publishItem(
  kind: string,
  key: string,
  input: unknown,
  revision: number,
): Promise<{ ok: boolean; message: string; errors?: FieldErrors; revision?: number }> {
  const { client } = await requireAdmin();
  const validKind = z.enum(['contact', 'guidance', 'map', 'quick-call']).safeParse(kind);
  if (!validKind.success || !Number.isSafeInteger(revision) || revision < 0)
    return { ok: false, message: 'Reload this page before publishing.' };
  const type = validKind.data;
  if (
    type === 'map'
      ? key !== 'campus-map'
      : type === 'quick-call'
        ? !z.enum(['police', 'fire', 'medical', 'hospital', 'disaster', 'school']).safeParse(key)
            .success
        : !z.uuid().safeParse(key).success
  )
    return { ok: false, message: 'Choose a valid item before publishing.' };
  const prepared = type === 'contact' ? prepareContactInput(input) : input;
  const errors = itemErrors(type, prepared);
  if (Object.keys(errors).length)
    return { ok: false, message: 'Check the highlighted fields.', errors };
  const parsed = input === null ? null : itemSchemas[type].parse(prepared);
  // Retain the legacy field on the wire; visibility is no longer configurable.
  const item = type === 'contact' && parsed ? { ...parsed, active: true } : parsed;
  const { data, error } = await client.rpc('publish_directory_item', {
    item_kind: type,
    item_key: key,
    item: item as Json,
    expected_revision: revision,
  });
  if (error) {
    const message =
      error.code === '40001'
        ? 'Another administrator changed the directory. Reload this page before publishing; your changes have not been published.'
        : error.code === '23503'
          ? 'This change affects a Home quick call. Clear or reassign it in Home quick calls first. Assignments must use an already published contact.'
          : ['PGRST202', '42883'].includes(error.code)
            ? 'Publishing is temporarily unavailable. Ask the system administrator to finish the update, then reload this page.'
            : 'This item could not be published. Check its details and try again. The public version is unchanged.';
    return { ok: false, message, errors: { _form: message } };
  }
  const label = {
    contact: input === null ? 'Contact deleted' : 'Contact published',
    guidance: 'Guidance published',
    map: input === null ? 'Map removed' : 'Map published',
    'quick-call': 'Assignment published',
  }[type];
  return { ...(await refreshPublication(label)), revision: data };
}

export async function uploadStepImage(form: FormData) {
  const { client } = await requireAdmin();
  const file = form.get('file');
  const bytes = file instanceof File && (await optimizeStepImage(file));
  if (!bytes) return { error: 'Choose a readable, still PNG, JPEG or WebP image up to 5 MB.' };
  const id = uploadName.parse(`${crypto.randomUUID()}.webp`);
  const { error } = await client.storage.from('guide-images').upload(id, bytes, {
    contentType: 'image/webp',
    cacheControl: '0',
    upsert: false,
  });
  if (error) return { error: 'Upload failed. Check your connection and try again.' };
  return { id };
}
