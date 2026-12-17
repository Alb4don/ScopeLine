const PLACEHOLDER = /(\{[^}]*\})/u;

const shiftYears = (date, years) => {
  const year = date.getUTCFullYear() - years;
  const month = date.getUTCMonth();
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const day = Math.min(date.getUTCDate(), lastDay);
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
};

const RESOLVERS = new Map([
  ['{value}', ({ subject }) => ({ role: 'subject', text: subject.value })],
  ['{oneYearAgo}', ({ now }) => ({ role: 'literal', text: shiftYears(now, 1) })],
  ['{threeYearsAgo}', ({ now }) => ({ role: 'literal', text: shiftYears(now, 3) })],
]);

const splitText = (text) => text.split(PLACEHOLDER).filter((piece) => piece !== '');

export const findUnknownPlaceholder = (text) =>
  splitText(text).find((piece) => /[{}]/u.test(piece) && !RESOLVERS.has(piece));

export const resolveText = (text, context) =>
  splitText(text).map((piece) =>
    RESOLVERS.has(piece) ? RESOLVERS.get(piece)(context) : { role: 'literal', text: piece },
  );
