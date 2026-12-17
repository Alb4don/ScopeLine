import { buildSearchUrl } from '../security/search-url.js';
import { resolveText } from './placeholders.js';

const SPACE = { role: 'space', text: ' ' };
const UNQUOTED = /^[\p{L}\p{M}\p{N}._/-]+$/u;

const joinText = (tokens) => tokens.map((token) => token.text).join('');

const intersperse = (groups, separator) =>
  groups.flatMap((group, index) => (index === 0 ? group : [...separator, ...group]));

const operatorToken = (operator) => ({
  role: 'operator',
  text: operator.symbol,
  operatorId: operator.id,
});

const createPartRenderer = (registry, context) => {
  const operator = (id) => operatorToken(registry.operators.get(id));
  const quote = (tokens) => [operator('exact'), ...tokens, operator('exact')];
  const quoteIfNeeded = (tokens) => (UNQUOTED.test(joinText(tokens)) ? tokens : quote(tokens));

  const renderers = {
    subject: () =>
      context.subject.kind === 'domain'
        ? renderPart({ type: 'field', operator: 'site', value: '{value}' })
        : renderPart({ type: 'phrase', value: '{value}' }),
    phrase: (part) => quote(resolveText(part.value, context)),
    field: (part) => [operator(part.operator), ...quoteIfNeeded(resolveText(part.value, context))],
    suffix: (part) => [...resolveText(part.value, context), operator(part.operator)],
    exclude: (part) => [operator('exclude'), ...renderPart(part.part)],
    any: (part) => [
      { role: 'group', text: '(' },
      ...intersperse(part.parts.map(renderPart), [SPACE, operator('or'), SPACE]),
      { role: 'group', text: ')' },
    ],
  };

  const renderPart = (part) => renderers[part.type](part);
  return renderPart;
};

const listOperators = (tokens) => [
  ...new Set(tokens.map((token) => token.operatorId).filter(Boolean)),
];

const toPublicToken = ({ role, text }) => ({ role, text });

const buildQuery = (registry, template, context) => {
  const renderPart = createPartRenderer(registry, context);
  const tokens = intersperse(template.parts.map(renderPart), [SPACE]);
  const query = joinText(tokens);
  const destination = template.destination ?? 'google';
  return {
    id: template.id,
    categoryId: template.category,
    title: template.title,
    purpose: template.purpose,
    operators: listOperators(tokens),
    tokens: tokens.map(toPublicToken),
    query,
    destination,
    url: buildSearchUrl(destination, query),
  };
};

export const generateQueries = (registry, subject, now) =>
  registry.templates
    .filter((template) => template.appliesTo.includes(subject.kind))
    .map((template) => buildQuery(registry, template, { subject, now }));
