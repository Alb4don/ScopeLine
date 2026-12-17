import { beforeAll, describe, expect, it } from 'vitest';
import { generateQueries } from '../../src/templates/engine.js';
import { filterQueries } from '../../src/templates/filter.js';
import { createDefaultRegistry } from '../../src/templates/index.js';

const NOW = new Date('2026-12-17T12:00:00Z');
const DOMAIN = { kind: 'domain', value: 'example.com' };
const ENTITY = { kind: 'entity', value: 'Acme Corporation' };
const KEYWORD = { kind: 'keyword', value: 'acme' };

let registry;
const generate = (subject) => generateQueries(registry, subject, NOW);
const find = (subject, id) => generate(subject).find((query) => query.id === id);

beforeAll(() => {
  registry = createDefaultRegistry();
});

describe('query generation', () => {
  it.each([
    [DOMAIN, 'scope-subdomains', 'site:example.com -site:www.example.com'],
    [DOMAIN, 'scope-external-mentions', '"example.com" -site:example.com'],
    [DOMAIN, 'scope-recent', 'site:example.com after:2025-12-17'],
    [DOMAIN, 'filetype-word', 'site:example.com (filetype:doc OR filetype:docx)'],
    [ENTITY, 'filetype-pdf', '"Acme Corporation" filetype:pdf'],
    [ENTITY, 'fields-title', 'intitle:"Acme Corporation"'],
    [KEYWORD, 'fields-url', 'inurl:acme'],
    [DOMAIN, 'documents-listing', 'site:example.com intitle:"index of"'],
    [DOMAIN, 'repositories-github', 'site:github.com "example.com"'],
  ])('builds the expected string for %j %s', (subject, id, expected) => {
    expect(find(subject, id).query).toBe(expected);
  });

  it('leaves out templates that do not apply to the subject kind', () => {
    expect(find(KEYWORD, 'scope-subdomains')).toBeUndefined();
    expect(find(ENTITY, 'fields-url')).toBeUndefined();
  });

  it('derives the operator list from the query itself', () => {
    expect(find(DOMAIN, 'filetype-word').operators).toEqual(['site', 'filetype', 'or']);
    expect(find(ENTITY, 'filetype-pdf').operators).toEqual(['exact', 'filetype']);
    expect(find(DOMAIN, 'documents-listing').operators).toEqual(['site', 'intitle', 'exact']);
  });

  it('marks subject text separately from operators and literals', () => {
    expect(find(DOMAIN, 'filetype-pdf').tokens).toEqual([
      { role: 'operator', text: 'site:' },
      { role: 'subject', text: 'example.com' },
      { role: 'space', text: ' ' },
      { role: 'operator', text: 'filetype:' },
      { role: 'literal', text: 'pdf' },
    ]);
  });

  it('covers every category for a domain', () => {
    const covered = new Set(generate(DOMAIN).map((query) => query.categoryId));
    expect([...covered].sort()).toEqual([...registry.categories.keys()].sort());
  });

  it.each([DOMAIN, ENTITY, KEYWORD])('gives every query a title, purpose and URL for %j', (s) => {
    const queries = generate(s);
    expect(queries.length).toBeGreaterThan(15);
    for (const query of queries) {
      expect(query.title).not.toBe('');
      expect(query.purpose).not.toMatch(/[{}]/);
      expect(query.query).not.toMatch(/[{}]/);
      expect(new URL(query.url).protocol).toBe('https:');
    }
    expect(new Set(queries.map((query) => query.query)).size).toBe(queries.length);
  });

  it('never emits the retired cache operator', () => {
    for (const subject of [DOMAIN, ENTITY, KEYWORD]) {
      expect(generate(subject).some((query) => query.query.includes('cache:'))).toBe(false);
    }
  });

  it('keeps leap-day offsets on a real calendar date', () => {
    const leap = new Date('2028-02-29T00:00:00Z');
    const recent = generateQueries(registry, DOMAIN, leap).find((q) => q.id === 'scope-recent');
    expect(recent.query).toBe('site:example.com after:2027-02-28');
  });
});

describe('filtering', () => {
  it('returns everything when no filter is selected', () => {
    const queries = generate(DOMAIN);
    expect(filterQueries(queries, { categories: [], operators: [] })).toEqual(queries);
  });

  it('matches any selected operator inside the selected categories', () => {
    const result = filterQueries(generate(DOMAIN), {
      categories: ['filetype'],
      operators: ['or', 'intitle'],
    });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((query) => query.categoryId === 'filetype')).toBe(true);
    expect(result.every((query) => query.operators.includes('or'))).toBe(true);
  });
});
