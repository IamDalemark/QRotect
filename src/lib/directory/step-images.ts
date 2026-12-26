import { z } from 'zod';
import { illustrationIds, type IllustrationId } from './illustrations';

export const uploadName = z.templateLiteral([z.uuidv4(), '.webp']);
export const stepImage = z.union([z.enum(illustrationIds), uploadName]);
export type StepImage = z.infer<typeof stepImage>;
export function isLibraryImage(id: StepImage): id is IllustrationId {
  return !id.endsWith('.webp');
}

export const imageLimit = 5 * 1024 * 1024;
export const imageTypes = ['image/png', 'image/jpeg', 'image/webp'];
export const imageHint = 'Choose one PNG, JPEG or WebP image up to 5 MB.';
export function validImageFile(file: File) {
  return imageTypes.includes(file.type) && file.size > 0 && file.size <= imageLimit;
}
