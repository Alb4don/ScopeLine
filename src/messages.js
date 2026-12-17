const REJECTION_MESSAGES = new Map([
  ['hidden-characters', 'The text contains hidden characters. Type it instead of pasting it.'],
  ['payload', 'This looks like code, not a search term. Enter a keyword, domain or name.'],
  ['oversized', 'This is too long. Enter a keyword, domain or name.'],
  ['too-long', 'This is too long. Shorten it to {limit} characters or fewer.'],
  ['operator-syntax', 'Leave out operators such as site:. Enter only the subject.'],
  ['email', 'Email addresses are personal data and out of scope. Enter a domain instead.'],
  ['unsupported-characters', 'Use only letters, numbers, spaces and {punctuation}.'],
  ['no-letters', 'Enter at least one letter or number.'],
]);

const DEFAULT_REJECTION = 'This cannot be used. Enter a keyword, domain or name.';

const plural = (count, singular, many) => `${count} ${count === 1 ? singular : many}`;

export const GENERIC_ERROR = 'Something went wrong. Reload the page and try again.';
export const COPY_SUCCESS = 'Query copied.';
export const COPY_FALLBACK =
  'Copying is blocked here. The query is selected, so press Ctrl+C or ⌘C.';

export const describeRejection = (reason, { limit, restricted }) =>
  (REJECTION_MESSAGES.get(reason) ?? DEFAULT_REJECTION)
    .replace('{limit}', String(limit))
    .replace('{punctuation}', restricted ? '. -' : ". - _ ' & + , /");

export const describeRestriction = (seconds) =>
  `Several entries looked unsafe, so checks are stricter for ${plural(seconds, 'second', 'seconds')}.`;

export const describeResults = (shown, total) =>
  shown === total
    ? plural(total, 'query', 'queries')
    : `${shown} of ${plural(total, 'query', 'queries')}`;
