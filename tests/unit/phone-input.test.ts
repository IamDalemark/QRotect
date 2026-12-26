import { expect, it } from 'vitest';
import { formatPhoneInput } from '../../src/lib/admin/phone-input';
import { telephoneHref } from '../../src/lib/directory/calling';

it.each([
  ['09123456789', '0912 345 6789', '09123456789'],
  [' 0912-345-6789 ', '0912 345 6789', '09123456789'],
  ['+639123457777', '+63 912 345 7777', '+639123457777'],
  ['0333201234', '(033) 320 1234', '0333201234'],
  ['(033) 320-1234', '(033) 320 1234', '0333201234'],
  ['+63 (33) 320 1234', '+63 33 320 1234', '+63333201234'],
  ['0281234567', '(02) 8123 4567', '0281234567'],
  ['+63281234567', '+63 2 8123 4567', '+63281234567'],
  ['3201234', '320 1234', '3201234'],
  ['911', '911', '911'],
  ['+1 202 555 0100', '+1 202 555 0100', '+12025550100'],
])('formats %s and keeps its intended destination', (input, display, dial) => {
  const pair = formatPhoneInput(input);
  expect(pair).toEqual({ display, dial });
  expect(telephoneHref({ ...pair!, channel: 'voice' })).toBe('tel:' + dial);
  expect(telephoneHref({ ...pair!, channel: 'text' })).toBeNull();
});
it.each([
  '',
  '  ',
  '00',
  '000',
  '+000',
  '++639123456789',
  '911;123',
  '1234567890123456',
  '0912345678',
  '0333201234-36',
  '09123456789 ext 1',
  '+63',
  '+6309123456789',
  '(033 320 1234',
  '911 / 112',
  'tel:911',
  '9'.repeat(48) + 'x',
])('rejects malformed or incomplete input %s', (input) => {
  expect(formatPhoneInput(input)).toBeNull();
});
