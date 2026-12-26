import { requireAdmin } from '@/lib/admin/auth';
import { serveStepImage } from '@/lib/directory/serve-step-image';

export async function GET(request: Request) {
  const { client } = await requireAdmin();
  return serveStepImage(request, client);
}
