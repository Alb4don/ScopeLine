import archive from './modules/archive.js';
import documents from './modules/documents.js';
import fields from './modules/fields.js';
import filetype from './modules/filetype.js';
import operators from './modules/operators.js';
import repositories from './modules/repositories.js';
import scope from './modules/scope.js';
import { createRegistry } from './registry.js';

const MODULES = [operators, scope, filetype, fields, archive, documents, repositories];

export const createDefaultRegistry = () => {
  const registry = createRegistry();
  for (const module of MODULES) registry.register(module);
  return registry;
};
