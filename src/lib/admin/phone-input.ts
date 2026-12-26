import { matchingPhone } from '@/lib/directory/phone';

// Format for display without changing the country code used for the phone handoff.
export function formatPhoneInput(input: string) {
  const text = input.trim();
  if (text.length > 50) return null;
  const digits = text.replace(/^(\+\d{1,3} ?)?\((\d{1,4})\)/, '$1$2');
  if (!/^\+?\d+(?:[ .-]\d+)*$/.test(digits)) return null;
  const dial = digits.replace(/[ .-]/g, '');
  if (!matchingPhone(text, dial)) return null;

  const international = dial.startsWith('+63');
  const local = international ? '0' + dial.slice(3) : dial;
  let display = text;
  if (/^09\d{9}$/.test(local)) {
    const prefix = international ? '+63 ' + local.slice(1, 4) : local.slice(0, 4);
    display = [prefix, local.slice(4, 7), local.slice(7)].join(' ');
  } else if (/^0[2-8]\d{8}$/.test(local)) {
    const end = local.startsWith('02') ? 2 : 3;
    const area = international ? '+63 ' + local.slice(1, end) : '(' + local.slice(0, end) + ')';
    display = [area, local.slice(end, -4), local.slice(-4)].join(' ');
  } else if (international || /^0[2-9]/.test(local)) {
    // Do not publish a partial Philippine number as a short code.
    return null;
  } else if (/^\d{7,8}$/.test(dial)) {
    display = dial.slice(0, -4) + ' ' + dial.slice(-4);
  }
  return { display, dial };
}

// Only edited lines use the single input. Leave stored pairs (including legacy formatting)
// intact for unrelated edits. Reject ambiguous payloads through the strict contact schema.
export function prepareContactInput(value: unknown) {
  if (!value || typeof value !== 'object' || !('numbers' in value) || !Array.isArray(value.numbers))
    return value;
  return {
    ...value,
    numbers: value.numbers.map((line: unknown) => {
      if (
        !line ||
        typeof line !== 'object' ||
        !('phone' in line) ||
        'display' in line ||
        'dial' in line
      )
        return line;
      const { phone, ...rest } = line;
      const fields = typeof phone === 'string' ? formatPhoneInput(phone) : null;
      return { ...rest, ...fields };
    }),
  };
}
