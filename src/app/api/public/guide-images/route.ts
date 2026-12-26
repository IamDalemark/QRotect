import { publicDatabase } from '@/lib/directory/server';
import { serveStepImage } from '@/lib/directory/serve-step-image';

export async function GET(request: Request) {
  return serveStepImage(request, publicDatabase());
}
