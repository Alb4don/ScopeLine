import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPreferences } from '../../src/storage/preferences.js';
import { createDefaultRegistry } from '../../src/templates/index.js';

const KEY = 'scopeline.preferences.v1';
const registry = createDefaultRegistry();
const create = (getStorage = () => localStorage) => {
  const onFailure = vi.fn();
  return { preferences: createPreferences({ getStorage, registry, onFailure }), onFailure };
};

beforeEach(() => localStorage.clear());

describe('preferences', () => {
  it('restores what was saved', () => {
    const { preferences } = create();
    const saved = { categories: ['filetype'], operators: ['site', 'or'] };
    preferences.save(saved);
    expect(preferences.load()).toEqual(saved);
  });

  it('stores filter ids only', () => {
    const { preferences } = create();
    preferences.save({ categories: ['filetype', 'x'], operators: [], subject: 'example.com' });
    expect(JSON.parse(localStorage.getItem(KEY))).toEqual({
      categories: ['filetype'],
      operators: [],
    });
  });

  it.each([
    'not json',
    'null',
    '[]',
    '7',
    '{"categories":"filetype"}',
    '{"operators":["__proto__",{}]}',
    'x'.repeat(5000),
  ])('falls back to no filters for stored value %#', (stored) => {
    localStorage.setItem(KEY, stored);
    expect(create().preferences.load()).toEqual({ categories: [], operators: [] });
  });

  it('keeps working when storage is blocked', () => {
    const { preferences, onFailure } = create(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(preferences.load()).toEqual({ categories: [], operators: [] });
    expect(() => preferences.save({ categories: [], operators: [] })).not.toThrow();
    expect(onFailure).toHaveBeenCalledTimes(2);
  });
});
