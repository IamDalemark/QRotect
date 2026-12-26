import sharp from 'sharp';
import { validImageFile } from '../directory/step-images';

export async function optimizeStepImage(file: File) {
  if (!validImageFile(file)) return null;
  try {
    const input = sharp(await file.arrayBuffer(), {
      limitInputPixels: 50_000_000,
      failOn: 'warning',
    });
    const { format, pages } = await input.metadata();
    if (
      !['png', 'jpeg', 'webp'].includes(format) ||
      file.type !== 'image/' + format ||
      (pages ?? 1) > 1
    )
      return null;
    // Re-encode without metadata. Preserve the whole instruction, including edge details.
    return await input
      .autoOrient()
      .resize(1200, 900, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    return null;
  }
}
