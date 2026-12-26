import { expect, it } from 'vitest';
import { localMockDirectory } from '../../scripts/local-mock.mjs';
import { illustrationIds } from '../../src/lib/directory/illustrations';
import {
  categoryIds,
  localized,
  publicationIssues,
  workingDirectoryIssues,
} from '../../src/lib/directory/schema';

it('pairs every local quick call with illustrated guides and only uses demo phone numbers', () => {
  const draft = localMockDirectory();
  expect(workingDirectoryIssues(draft)).toEqual([]);
  expect(draft.contacts).toHaveLength(12);
  expect(draft.contacts.flatMap((c) => c.numbers).every((n) => n.dial === '09123456789')).toBe(
    true,
  );
  expect(draft.quickCalls?.map((q) => q.category)).toEqual(categoryIds);
  for (const category of categoryIds) {
    expect(draft.guidance.filter((g) => g.category === category)).toHaveLength(
      category === 'disaster' ? 4 : 1,
    );
  }
  expect(draft.guidance.flatMap((g) => g.steps.map((s) => s.illustrationId)).sort()).toEqual(
    [...illustrationIds].sort(),
  );
});

it('keeps local guides unapproved and labels English fallback text', () => {
  const draft = localMockDirectory();
  expect(publicationIssues(draft)).toContain('Guidance requires approval and both languages.');
  for (const guide of draft.guidance) {
    expect(guide.approved).toBe(false);
    expect(guide.reviewer).toContain('pending');
    for (const step of guide.steps) {
      expect(localized(step, 'hil')).toBe(step.en + ' (English)');
      expect(step.title?.hil).toBe(step.title?.en + ' (English)');
    }
  }
});
