import sharp from 'sharp';
import { expect, it } from 'vitest';
import { optimizeStepImage, validateMap } from '../../src/lib/admin/step-image';
import { imageLimit, stepImage, validImageFile } from '../../src/lib/directory/step-images';

it.each(['png', 'jpeg', 'webp'] as const)(
  'resizes %s without cropping or retaining metadata',
  async (format) => {
    const bytes = await sharp({
      create: { width: 1600, height: 800, channels: 3, background: '#890b1a' },
    })
      .withMetadata()
      .toFormat(format)
      .toBuffer();
    const output = await optimizeStepImage(
      new File([new Uint8Array(bytes)], 'photo', { type: 'image/' + format }),
    );
    expect(output).not.toBeNull();
    const info = await sharp(output!).metadata();
    expect(info).toMatchObject({ width: 1200, height: 600, format: 'webp' });
    expect(info.exif).toBeUndefined();
  },
);

it('rejects empty, oversized, forged and mislabeled uploads', async () => {
  const file = (bytes: Uint8Array<ArrayBuffer>) =>
    new File([bytes], 'step.png', { type: 'image/png' });
  expect(validImageFile(file(new Uint8Array(imageLimit)))).toBe(true);
  expect(validImageFile(file(new Uint8Array(imageLimit + 1)))).toBe(false);
  expect(validImageFile(file(new Uint8Array()))).toBe(false);
  for (const data of [
    Buffer.from('<svg/>'),
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    await sharp('public/illustrations/fire/alarm-v1.webp').toBuffer(),
  ]) {
    expect(await optimizeStepImage(file(new Uint8Array(data)))).toBeNull();
  }
});

it('accepts only library IDs or a single generated WebP filename', () => {
  const name = crypto.randomUUID() + '.webp';
  expect(stepImage.parse(name)).toBe(name);
  expect(stepImage.parse('fire-alarm-v1')).toBe('fire-alarm-v1');
  for (const invalid of [
    '../' + name,
    'https://example.com/' + name,
    'test.webp',
    name + '.png',
    name + '?x=1',
  ])
    expect(stepImage.safeParse(invalid).success).toBe(false);
});

it('rejects a map with a readable header but damaged pixels', async () => {
  const bad = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD1sAAAAASUVORK5CYII=',
    'base64',
  );
  expect((await sharp(bad).metadata()).format).toBe('png');
  expect(
    await validateMap(new File([new Uint8Array(bad)], 'map.png', { type: 'image/png' })),
  ).toBeNull();
});
