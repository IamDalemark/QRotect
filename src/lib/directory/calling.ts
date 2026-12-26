import { matchingPhone } from './phone';

export function telephoneHref(number: {
  display: string;
  dial: string;
  channel: string;
}): string | null {
  if (number.channel !== 'voice' || !matchingPhone(number.display, number.dial)) return null;
  return `tel:${number.dial}`;
}
