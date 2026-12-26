import { expect, it } from 'vitest';
import { formatPhilippineDate, philippineDate, reviewDue } from '../../src/lib/directory/date';
it('formats the supplied timestamp as a readable Philippine date', () => {
  expect(formatPhilippineDate('2026-10-30T13:20:13.766446+00:00')).toBe('Oct 30, 2026');
});
it('uses the Philippine day across UTC midnight and preserves calendar-only dates', () => {
  expect(formatPhilippineDate('2026-10-29T15:59:59Z')).toBe('Oct 29, 2026');
  expect(formatPhilippineDate('2026-10-29T16:00:00Z')).toBe('Oct 30, 2026');
  expect(formatPhilippineDate('2026-10-30')).toBe('Oct 30, 2026');
  expect(formatPhilippineDate('')).toBe('—');
  expect(formatPhilippineDate('invalid')).toBe('—');
});
it('marks verification overdue after 30 complete Philippine calendar days', () => {
  const day = (time: string) => philippineDate(new Date(time));
  expect(reviewDue('2026-10-01', day('2026-10-31T15:59:59Z'))).toBe(false);
  expect(reviewDue('2026-10-01', day('2026-10-31T16:00:00Z'))).toBe(true);
  expect(reviewDue('', '2026-11-01')).toBe(false);
});
