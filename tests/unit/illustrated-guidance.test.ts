import {
  guideTemplate,
  topics,
  topicsFor,
  guideCategories,
} from '../../src/lib/directory/guide-templates';
import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { itemErrors } from '../../src/lib/admin/item-validation';
import { earthquakeTemplate } from '../../src/lib/directory/earthquake';
import { illustrations, illustrationIds } from '../../src/lib/directory/illustrations';
import { categoryIds, guideStepSchema } from '../../src/lib/directory/schema';

it('keeps the earthquake template unpublished and requires real review and translations', () => {
  const guide = earthquakeTemplate(crypto.randomUUID());
  expect(guide.approved).toBe(false);
  expect(guide.steps.map((s) => s.illustrationId)).toEqual([
    'earthquake-drop-v1',
    'earthquake-cover-v1',
    'earthquake-hold-on-v1',
  ]);
  expect(itemErrors('guidance', guide)).toMatchObject({
    'steps.0.title.hil': expect.any(String),
    'steps.2.hil': expect.any(String),
    approved: expect.any(String),
    reviewer: expect.any(String),
    reviewedAt: expect.any(String),
  });
});

it('accepts legacy steps and optional complete titles, rejects arbitrary image URLs and partial titles', () => {
  const step = { en: 'Test step', hil: 'Test translation' };
  expect(guideStepSchema.parse(step)).toEqual(step);
  expect(
    guideStepSchema.safeParse({ ...step, title: step, illustrationId: illustrationIds[0] }).success,
  ).toBe(true);
  expect(guideStepSchema.safeParse({ ...step, title: { en: 'Test', hil: ' ' } }).success).toBe(
    false,
  );
  expect(
    guideStepSchema.safeParse({ ...step, illustrationId: 'https://example.test/image.webp' })
      .success,
  ).toBe(false);
});

it('ships the registered artwork as lightweight local WebP files', () => {
  for (const { src } of Object.values(illustrations)) {
    const bytes = readFileSync('public' + src);
    expect(bytes.toString('ascii', 8, 12)).toBe('WEBP');
    expect(bytes.length).toBeLessThan(100000);
  }
});

it.each(topics)('provides matching images and requires review for %s', (topic) => {
  const id = crypto.randomUUID();
  const guide = guideTemplate(topic, id);
  expect(guide.id).toBe(id);
  expect(guide.approved).toBe(false);
  expect(guide.source).toMatch(/^https:\/\//);
  expect(guide.steps).toHaveLength(3);
  expect(guide.steps.map((s) => s.illustrationId)).toEqual(
    illustrationIds.filter((key) => key.startsWith(topic + '-')),
  );
  const errors = itemErrors('guidance', guide);
  for (const [i, step] of guide.steps.entries()) {
    expect(step.en).toBeTruthy();
    expect(step.title?.en).toBeTruthy();
    expect(errors[`steps.${i}.hil`]).toBeTruthy();
    expect(errors[`steps.${i}.title.hil`]).toBeTruthy();
  }
  expect(errors.approved).toBeTruthy();
  guide.steps[0].en = 'Local edit';
  expect(guideTemplate(topic, id).steps[0].en).not.toBe('Local edit');
});

it('groups every guide under one of the six existing contact categories', () => {
  expect(Object.keys(guideCategories)).toEqual([...categoryIds]);
  expect(topicsFor('disaster')).toEqual(['earthquake', 'flood', 'typhoon', 'electrical']);
  for (const category of categoryIds) {
    const group = topicsFor(category);
    expect(group.length).toBeGreaterThan(0);
    for (const topic of group)
      expect(guideTemplate(topic, crypto.randomUUID()).category).toBe(category);
  }
});
