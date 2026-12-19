export function parsePositiveSafeInteger(value: string | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (!/^[1-9]\d*$/u.test(value)) {
    return null;
  }

  const number = Number(value);

  return Number.isSafeInteger(number) ? number : null;
}
