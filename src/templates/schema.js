export const SCHEMA_VERSION = 1;
export const SUBJECT_KINDS = Object.freeze(['domain', 'entity', 'keyword']);

const IDENTIFIER = { type: 'string', pattern: /^[a-z][a-z0-9-]{1,47}$/u };
const TEXT = { type: 'string', pattern: /^[^<>]{1,240}$/u };
const LITERAL = { type: 'string', pattern: /^[\p{L}\p{N} ._\-/{}]{1,80}$/u };

const PART = {
  type: 'variant',
  key: 'type',
  variants: {
    subject: {},
    phrase: { value: LITERAL },
    field: { operator: IDENTIFIER, value: LITERAL },
    suffix: { operator: IDENTIFIER, value: LITERAL },
  },
};
PART.variants.exclude = { part: PART };
PART.variants.any = { parts: { type: 'array', items: PART, minItems: 2 } };

const object = (properties) => ({ type: 'object', properties });
const list = (items, minItems = 0) => ({ type: 'array', items, minItems });
const oneOf = (...values) => ({ type: 'enum', values });

const OPERATOR = object({
  id: IDENTIFIER,
  label: TEXT,
  form: oneOf('field', 'wrap', 'prefix', 'join', 'suffix'),
  symbol: { type: 'string', pattern: /^\S{1,24}$/u },
});

const CATEGORY = object({ id: IDENTIFIER, label: TEXT, description: TEXT });

const TEMPLATE = {
  ...object({
    id: IDENTIFIER,
    category: IDENTIFIER,
    title: TEXT,
    purpose: TEXT,
    appliesTo: list(oneOf(...SUBJECT_KINDS), 1),
    parts: list(PART, 1),
    destination: oneOf('google', 'wayback'),
  }),
  optional: ['destination'],
};

export const MODULE_SCHEMA = object({
  schemaVersion: oneOf(SCHEMA_VERSION),
  id: IDENTIFIER,
  version: { type: 'string', pattern: /^\d+\.\d+\.\d+$/u },
  operators: list(OPERATOR),
  categories: list(CATEGORY),
  templates: list(TEMPLATE),
});
