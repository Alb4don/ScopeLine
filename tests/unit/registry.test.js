import { describe, expect, it } from 'vitest';
import { generateQueries } from '../../src/templates/engine.js';
import { createDefaultRegistry } from '../../src/templates/index.js';

const NOW = new Date('2026-12-17T12:00:00Z');

const sampleModule = (overrides = {}) => ({
  schemaVersion: 1,
  id: 'sample',
  version: '1.0.0',
  operators: [],
  categories: [{ id: 'sample', label: 'Sample', description: 'Sample category.' }],
  templates: [
    {
      id: 'sample-one',
      category: 'sample',
      title: 'Sample',
      purpose: 'Finds samples.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [{ type: 'subject' }],
    },
  ],
  ...overrides,
});

const withTemplate = (changes) => {
  const base = sampleModule();
  return { ...base, templates: [{ ...base.templates[0], ...changes }] };
};

describe('module registration', () => {
  it('adds a new category and operator without touching core code', () => {
    const registry = createDefaultRegistry();
    registry.register(
      sampleModule({
        operators: [
          { id: 'allintitle', label: 'allintitle:', form: 'field', symbol: 'allintitle:' },
        ],
        templates: [
          {
            id: 'sample-one',
            category: 'sample',
            title: 'Sample',
            purpose: 'Finds samples.',
            appliesTo: ['keyword'],
            parts: [{ type: 'field', operator: 'allintitle', value: '{value}' }],
          },
        ],
      }),
    );
    const queries = generateQueries(registry, { kind: 'keyword', value: 'acme' }, NOW);
    expect(queries.find((query) => query.id === 'sample-one').query).toBe('allintitle:acme');
  });

  it.each([
    ['an unknown schema version', sampleModule({ schemaVersion: 2 })],
    ['a malformed version', sampleModule({ version: 'one' })],
    ['an unexpected property', sampleModule({ extra: true })],
    ['a missing property', { schemaVersion: 1 }],
    [
      'an unknown operator',
      withTemplate({ parts: [{ type: 'field', operator: 'x', value: 'y' }] }),
    ],
    [
      'an operator of the wrong form',
      withTemplate({ parts: [{ type: 'field', operator: 'or', value: 'y' }] }),
    ],
    ['an unknown category', withTemplate({ category: 'missing' })],
    ['an unknown placeholder', withTemplate({ parts: [{ type: 'phrase', value: '{other}' }] })],
    ['an unknown subject kind', withTemplate({ appliesTo: ['person'] })],
    ['an empty part list', withTemplate({ parts: [] })],
    ['a duplicate template id', withTemplate({ id: 'scope-indexed' })],
    ['a quote inside a literal', withTemplate({ parts: [{ type: 'phrase', value: 'a"b' }] })],
  ])('rejects %s', (_, module) => {
    expect(() => createDefaultRegistry().register(module)).toThrow();
  });

  it.each([
    'password',
    'api_key',
    'BEGIN RSA PRIVATE KEY',
    'id_rsa',
    'social security number',
    'cpf',
  ])('rejects templates that target %s', (value) => {
    const module = withTemplate({ parts: [{ type: 'phrase', value }] });
    expect(() => createDefaultRegistry().register(module)).toThrow(/restricted/);
  });

  it.each(['env', 'pem', 'sql', 'log'])('rejects the restricted file type %s', (value) => {
    const module = withTemplate({ parts: [{ type: 'field', operator: 'filetype', value }] });
    expect(() => createDefaultRegistry().register(module)).toThrow(/restricted/);
  });

  it('leaves the registry unchanged when a module is rejected', () => {
    const registry = createDefaultRegistry();
    const before = [registry.categories.size, registry.operators.size, registry.templates.length];
    expect(() => registry.register(withTemplate({ category: 'missing' }))).toThrow();
    expect([registry.categories.size, registry.operators.size, registry.templates.length]).toEqual(
      before,
    );
  });
});
