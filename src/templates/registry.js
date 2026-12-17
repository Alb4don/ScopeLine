import { isRestrictedPart } from './content-policy.js';
import { flattenParts } from './parts.js';
import { findUnknownPlaceholder } from './placeholders.js';
import { findSchemaErrors } from './schema-validator.js';
import { MODULE_SCHEMA } from './schema.js';

const indexById = (items) => new Map(items.map((item) => [item.id, item]));

const requireThat = (condition, message) => {
  if (!condition) throw new Error(message);
};

const requireUniqueIds = (items, existingIds, label) => {
  const ids = items.map((item) => item.id);
  requireThat(new Set(ids).size === ids.length, `Duplicate ${label} in module`);
  requireThat(!ids.some((id) => existingIds.has(id)), `${label} already registered`);
};

const requireValidPart = (part, operators) => {
  if (part.operator !== undefined) {
    const matches = operators.get(part.operator)?.form === part.type;
    requireThat(matches, `Operator ${part.operator} cannot be used as ${part.type}`);
  }
  if (part.value === undefined) return;
  requireThat(!findUnknownPlaceholder(part.value), 'Unknown placeholder in template');
  requireThat(!isRestrictedPart(part), 'Template targets restricted content');
};

const requireValidTemplate = (template, categories, operators) => {
  requireThat(categories.has(template.category), `Unknown category ${template.category}`);
  for (const part of flattenParts(template.parts)) requireValidPart(part, operators);
};

export const createRegistry = () => {
  const modules = new Set();
  const operators = new Map();
  const categories = new Map();
  const templates = [];

  const register = (module) => {
    const [firstError] = findSchemaErrors(MODULE_SCHEMA, module);
    requireThat(!firstError, firstError);
    requireThat(!modules.has(module.id), `Module ${module.id} already registered`);
    requireUniqueIds(module.operators, operators, 'operator');
    requireUniqueIds(module.categories, categories, 'category');
    requireUniqueIds(module.templates, indexById(templates), 'template');

    const nextOperators = new Map([...operators, ...indexById(module.operators)]);
    const nextCategories = new Map([...categories, ...indexById(module.categories)]);
    for (const template of module.templates) {
      requireValidTemplate(template, nextCategories, nextOperators);
    }

    modules.add(module.id);
    for (const operator of module.operators) operators.set(operator.id, operator);
    for (const category of module.categories) categories.set(category.id, category);
    templates.push(...module.templates);
  };

  return { register, operators, categories, templates };
};
