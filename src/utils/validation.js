export const isBlank = (value) => !String(value ?? '').trim();

export const isValidEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? '').trim());

export const hasErrors = (errors) =>
  Object.values(errors || {}).some((message) => Boolean(message));

const DATE_INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const parseDateInput = (value) => {
  const text = String(value ?? '').trim();
  const match = DATE_INPUT_PATTERN.exec(text);

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1900 || year > 2100) return null;

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

export const parseDateTimeLocal = (value) => {
  const text = String(value ?? '').trim();

  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text)) return null;

  const year = Number(text.slice(0, 4));
  if (year < 1900 || year > 2100) return null;

  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
};
