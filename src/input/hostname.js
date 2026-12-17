const HOST_PATTERN =
  /^(?:[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}-]{0,61}[\p{L}\p{M}\p{N}])?\.)+[\p{L}][\p{L}\p{M}\p{N}-]{0,61}[\p{L}\p{M}\p{N}]$/u;

const FILE_SUFFIXES = new Set([
  'cfg',
  'css',
  'csv',
  'docx',
  'exe',
  'html',
  'js',
  'json',
  'pdf',
  'php',
  'pptx',
  'ts',
  'txt',
  'xlsx',
  'xml',
  'yml',
]);

const MAX_HOST_LENGTH = 253;

const stripUrlParts = (text) =>
  text
    .replace(/^https?:\/\//iu, '')
    .replace(/[/?#].*$/u, '')
    .replace(/:\d{1,5}$/u, '');

const toAscii = (host) => {
  const url = URL.parse(`https://${host}`);
  return url ? url.hostname : null;
};

export const extractHostname = (text) => {
  const candidate = stripUrlParts(text).toLowerCase();
  if (!HOST_PATTERN.test(candidate)) return null;
  if (FILE_SUFFIXES.has(candidate.split('.').at(-1))) return null;
  const ascii = toAscii(candidate);
  if (!ascii || ascii.length > MAX_HOST_LENGTH) return null;
  const bare = ascii.replace(/^www\.(?=.+\.)/u, '');
  return /^[a-z0-9.-]+$/u.test(bare) ? bare : null;
};
