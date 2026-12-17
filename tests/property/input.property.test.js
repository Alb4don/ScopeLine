import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { NORMAL_PROFILE, STRICT_PROFILE } from '../../src/input/profiles.js';
import { validateInput } from '../../src/input/validate.js';
import { buildSearchUrl } from '../../src/security/search-url.js';
import { generateQueries } from '../../src/templates/engine.js';
import { createDefaultRegistry } from '../../src/templates/index.js';

const NOW = new Date('2026-12-17T12:00:00Z');
const RUNS = { numRuns: 1000 };
const registry = createDefaultRegistry();

const anyText = fc.string({ unit: 'binary', maxLength: 600 });
const hostileFragment = fc.constantFrom(
  '<script>',
  '</',
  'javascript:',
  'data:',
  '"',
  "'",
  '`',
  '${',
  ' OR ',
  'site:',
  '://',
  '\\',
  '%00',
  '\u202E',
  '\uD800',
  '&q=',
  '#',
  '@',
);
const hostileText = fc
  .array(fc.oneof(hostileFragment, fc.string({ unit: 'grapheme', maxLength: 8 })), {
    maxLength: 10,
  })
  .map((parts) => parts.join(''));
const plausibleText = fc.string({
  unit: fc.constantFrom(...'abcxyzABC019éñ中 .-_&+,/’'.split('')),
  minLength: 1,
  maxLength: 60,
});
const input = fc.oneof(anyText, hostileText, plausibleText);
const profile = fc.constantFrom(NORMAL_PROFILE, STRICT_PROFILE);

describe('input validator', () => {
  it('always returns a known status and never throws', () => {
    fc.assert(
      fc.property(fc.oneof(input, fc.anything()), profile, (raw, active) => {
        expect(['valid', 'invalid', 'empty']).toContain(validateInput(raw, active).status);
      }),
      RUNS,
    );
  });

  it('never accepts characters that could break out of a query', () => {
    fc.assert(
      fc.property(input, profile, (raw, active) => {
        const result = validateInput(raw, active);
        if (result.status !== 'valid') return;
        expect(result.subject.value).not.toMatch(/["<>:`\\(){}\p{Cc}\p{Cf}\p{Cs}]/u);
        expect(result.subject.value).toBe(result.subject.value.trim());
      }),
      RUNS,
    );
  });

  it('gives the same answer when an accepted value is entered again', () => {
    fc.assert(
      fc.property(plausibleText, (raw) => {
        const first = validateInput(raw, NORMAL_PROFILE);
        if (first.status !== 'valid') return;
        expect(validateInput(first.subject.value, NORMAL_PROFILE)).toEqual(first);
      }),
      RUNS,
    );
  });

  it('accepts ordinary domain names', () => {
    const label = fc.stringMatching(/^[a-z][a-z0-9]{0,15}$/);
    fc.assert(
      fc.property(label, fc.constantFrom('com', 'org', 'com.br', 'io'), (name, suffix) => {
        fc.pre(name !== 'www');
        expect(validateInput(`${name}.${suffix}`, NORMAL_PROFILE).subject).toEqual({
          kind: 'domain',
          value: `${name}.${suffix}`,
        });
      }),
      RUNS,
    );
  });
});

describe('URL builder', () => {
  it('keeps any text inside the q parameter of a Google search', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (query) => {
        const url = new URL(buildSearchUrl('google', query));
        expect(url.origin + url.pathname).toBe('https://www.google.com/search');
        expect([...url.searchParams]).toEqual([['q', query.toWellFormed()]]);
        expect(url.hash).toBe('');
      }),
      RUNS,
    );
  });

  it('keeps every generated query on an allowed origin with balanced quotes', () => {
    fc.assert(
      fc.property(input, (raw) => {
        const result = validateInput(raw, NORMAL_PROFILE);
        if (result.status !== 'valid') return;
        for (const query of generateQueries(registry, result.subject, NOW)) {
          const { origin } = new URL(query.url);
          expect(['https://www.google.com', 'https://web.archive.org']).toContain(origin);
          expect(query.query.split('"').length % 2).toBe(1);
          expect(query.tokens.map((token) => token.text).join('')).toBe(query.query);
        }
      }),
      { numRuns: 500 },
    );
  });
});
