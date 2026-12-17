const RESTRICTED_TERMS =
  /pass(?:word|wd|phrase)|credential|secret|api[\s._-]?key|private[\s._-]?key|access[\s._-]?key|auth[\s._-]?token|id_(?:rsa|dsa|ecdsa|ed25519)|htpasswd|social security|credit card|bank account|passport|date of birth|home address|phone number|medical record|\b(?:ssn|cpf|rg|cvv)\b/iu;

const RESTRICTED_FILE_TYPES = new Set([
  'bak',
  'cfg',
  'conf',
  'db',
  'env',
  'ini',
  'kdbx',
  'key',
  'log',
  'ovpn',
  'p12',
  'pem',
  'pfx',
  'ppk',
  'rdp',
  'sql',
  'sqlite',
]);

const isRestrictedFileType = (part) =>
  part.operator === 'filetype' && RESTRICTED_FILE_TYPES.has(part.value.toLowerCase());

export const isRestrictedPart = (part) =>
  part.value !== undefined && (RESTRICTED_TERMS.test(part.value) || isRestrictedFileType(part));
