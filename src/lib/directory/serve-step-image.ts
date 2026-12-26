import 'server-only';
import { uploadName } from './step-images';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';

export async function serveStepImage(request: Request, client: SupabaseClient<Database>) {
  const id = uploadName.safeParse(new URL(request.url).searchParams.get('id'));
  if (!id.success) return new Response(null, { status: 400 });
  // Storage checks the current approved publication on each anonymous read.
  const { data, error } = await client.storage.from('guide-images').download(id.data);
  if (error || !data)
    return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return new Response(data, {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
