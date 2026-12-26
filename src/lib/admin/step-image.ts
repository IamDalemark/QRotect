import sharp from 'sharp';
import { validImageFile } from '../directory/step-images';

async function readImage(file: File) {
  if (!validImageFile(file)) return null;
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const input = sharp(bytes, {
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
    return { input, bytes, format };
  } catch {
    return null;
  }
}

export async function validateMap(file: File) {
  const image = await readImage(file);
  if (!image) return null;
  try {
    // Decode every pixel before storing the original at full resolution.
    await image.input.stats();
    return {
      bytes: image.bytes,
      contentType: file.type,
      ext: image.format === 'jpeg' ? 'jpg' : image.format,
    };
  } catch {
    return null;
  }
}

export async function optimizeStepImage(file: File) {
  const image = await readImage(file);
  if (!image) return null;
  const { input } = image;
  try {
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
