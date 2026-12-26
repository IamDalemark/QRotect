// Keep this normalization in sync with check_phone_display in the database.
export function compactPhone(value: string) {
  return value.replace(/[ ().-]/g, '').replace(/^\+63([1-9]\d{8,9})$/, '0$1');
}

export function matchingPhone(display: string, dial: string) {
  return (
    /^\+?\d{3,15}$/.test(dial) &&
    !/^\+?0+$/.test(dial) &&
    compactPhone(display) === compactPhone(dial)
  );
}
