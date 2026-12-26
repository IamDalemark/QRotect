import directory from '../../directory.json';
import { expect, it } from 'vitest';
import { localMockDirectory } from '../../scripts/local-mock.mjs';
import { illustrationIds } from '../../src/lib/directory/illustrations';
import {
  categoryIds,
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
      category === 'disaster' || category === 'fire' ? 2 : 1,
    );
  }
  expect(draft.guidance.flatMap((g) => g.steps.map((s) => s.illustrationId)).sort()).toEqual(
    [...illustrationIds].sort(),
  );
});

it('preserves every original bilingual instruction and source while artwork awaits review', () => {
  const draft = localMockDirectory();
  expect(publicationIssues(draft)).toContain('Guidance requires approval and both languages.');
  expect(draft.guidance).toHaveLength(8);
  expect(illustrationIds).toHaveLength(27);
  for (const [index, guide] of draft.guidance.entries()) {
    const original = directory.guidance[index];
    expect(guide).toMatchObject({
      ...original,
      approved: false,
      reviewer: 'Local mock — review pending',
      reviewedAt: expect.any(String),
    });
    expect(guide.steps.map(({ en, hil }) => ({ en, hil }))).toEqual(original.steps);
    expect(guide.steps.every((step) => !step.title)).toBe(true);
  }
});
