import { extractHostname } from './hostname.js';
import { countCharacters, normalizeText } from './normalize.js';
import { RAW_LENGTH_LIMIT } from './profiles.js';

const HIDDEN_CHARACTERS = /[\p{Cc}\p{Cf}\p{Cs}\p{Co}]/u;
const PAYLOAD_PATTERNS = [
  /<\s*[/!?]?\s*[a-z]/iu,
  /(?:^|[^\p{L}\p{N}])(?:javascript|vbscript|data|blob|file)\s*:\S/iu,
  /\bon[a-z]{3,}\s*=/iu,
  /\.\.[/\\]/u,
];
const OPERATOR_SYNTAX =
  /(?:^|\s)-?(?:site|filetype|ext|intitle|allintitle|inurl|allinurl|intext|allintext|before|after|cache|related|link|info):/iu;
const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/u;
const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;

const invalid = (reason, severity = 'malformed') => ({ status: 'invalid', reason, severity });
const valid = (kind, value) => ({ status: 'valid', subject: { kind, value } });

const matchesPayload = (text) => PAYLOAD_PATTERNS.some((pattern) => pattern.test(text));

const findStructuralFault = (raw) => {
  if (typeof raw !== 'string') return invalid('unsupported-characters');
  if (raw.length > RAW_LENGTH_LIMIT) return invalid('oversized', 'payload');
  if (HIDDEN_CHARACTERS.test(raw)) return invalid('hidden-characters');
  return null;
};

const findContentFault = (text, profile) => {
  if (countCharacters(text) > profile.maxLength) return invalid('too-long');
  if (OPERATOR_SYNTAX.test(text)) return invalid('operator-syntax');
  if (EMAIL.test(text)) return invalid('email');
  return null;
};

const findCharacterFault = (text, profile) => {
  if (!profile.allowed.test(text)) return invalid('unsupported-characters');
  if (!LETTER_OR_NUMBER.test(text)) return invalid('no-letters');
  return null;
};

const classifyPhrase = (text) => valid(text.includes(' ') ? 'entity' : 'keyword', text);

export const validateInput = (raw, profile) => {
  const structuralFault = findStructuralFault(raw);
  if (structuralFault) return structuralFault;
  const text = normalizeText(raw);
  if (text === '') return { status: 'empty' };
  if (matchesPayload(text)) return invalid('payload', 'payload');
  const contentFault = findContentFault(text, profile);
  if (contentFault) return contentFault;
  const hostname = extractHostname(text);
  if (hostname) return valid('domain', hostname);
  return findCharacterFault(text, profile) ?? classifyPhrase(text);
};
