import { afterEach, expect, it, vi } from 'vitest';
import { philippineDate } from '../../src/lib/directory/date';
afterEach(() => vi.useRealTimers());
import { fixtureSnapshot } from '../../src/lib/directory/fixtures';
import { itemErrors } from '../../src/lib/admin/item-validation';
it('returns field errors and practical phone examples without internal paths in messages', () => {
  const c = structuredClone(fixtureSnapshot.contacts[0]);
  c.numbers[0].dial = '0912 345 6789 ext123';
  const errors = itemErrors('contact', c);
  expect(errors['numbers.0.dial']).toContain('09123456789');
  expect(errors.source).toBeUndefined();
  expect(errors.verifiedAt).toBeUndefined();
  expect(errors.approved).toBeTruthy();
  expect(Object.values(errors).join(' ')).not.toContain('numbers.0');
});
it('validates every item language and reviewer without throwing on malformed input', () => {
  expect(
    itemErrors('guidance', { title: { en: 'Test', hil: '' }, steps: [{ en: 'Step', hil: '' }] }),
  ).toMatchObject({
    'title.hil': expect.any(String),
    'steps.0.hil': expect.any(String),
    reviewer: expect.any(String),
    approved: expect.any(String),
  });
  expect(() =>
    itemErrors('contact', {
      active: true,
      numbers: [{ label: { hil: 123 } }],
      description: { hil: 42 },
    }),
  ).not.toThrow();
});
it('accepts a reviewed contact and rejects future dates', () => {
  const c = structuredClone(fixtureSnapshot.contacts[0]);
  c.source = 'https://example.test/contact';
  c.verifiedAt = '2026-01-01';
  c.approved = true;
  expect(itemErrors('contact', c)).toEqual({});
  c.verifiedAt = '2999-01-01';
  expect(itemErrors('contact', c).verifiedAt).toContain('future');
});
it('permits removals and clearing assignments without inventing content', () => {
  for (const kind of ['contact', 'guidance', 'map', 'quick-call'] as const)
    expect(itemErrors(kind, null)).toEqual({});
});

it('uses the Philippine calendar across UTC midnight for contact, guidance and map review', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-10-29T16:01:00Z'));
  expect(philippineDate()).toBe('2026-10-30');
  expect(philippineDate(new Date('2026-10-29T15:59:59Z'))).toBe('2026-10-29');
  const c = structuredClone(fixtureSnapshot.contacts[0]);
  c.verifiedAt = '2026-10-30';
  expect(itemErrors('contact', c).verifiedAt).toBeUndefined();
  for (const kind of ['guidance', 'map'] as const) {
    expect(itemErrors(kind, { reviewedAt: '2026-10-30' }).reviewedAt).toBeUndefined();
    expect(itemErrors(kind, { reviewedAt: '2026-10-31' }).reviewedAt).toContain('future');
  }
  c.verifiedAt = '2026-10-31';
  expect(itemErrors('contact', c).verifiedAt).toContain('future');
});

it('allows either or both contact verification fields to be blank without skipping approval', () => {
  for (const [source, verifiedAt] of [
    ['', ''],
    ['https://example.test', ''],
    ['', '2026-01-01'],
  ]) {
    const c = {
      ...structuredClone(fixtureSnapshot.contacts[0]),
      approved: true,
      source,
      verifiedAt,
    };
    expect(itemErrors('contact', c)).toEqual({});
    expect(itemErrors('contact', { ...c, active: false, approved: false }).approved).toBeTruthy();
  }
});
it('still validates supplied URLs and dates', () => {
  const c = { ...structuredClone(fixtureSnapshot.contacts[0]), approved: true };
  expect(itemErrors('contact', { ...c, source: 'javascript:alert(1)' }).source).toBeTruthy();
  expect(itemErrors('contact', { ...c, verifiedAt: '2026-02-30' }).verifiedAt).toBeTruthy();
});

it('rejects a different destination even on approved contacts', () => {
  const c = structuredClone(fixtureSnapshot.contacts[0]);
  c.approved = true;
  c.numbers[0].dial = '09123456788';
  expect(itemErrors('contact', c)['numbers.0.dial']).toContain('same number');
});
