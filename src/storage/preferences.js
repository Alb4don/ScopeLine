const STORAGE_KEY = 'scopeline.preferences.v1';
const MAX_STORED_LENGTH = 4096;
const EMPTY = Object.freeze({ categories: [], operators: [] });

const keepKnown = (values, known) =>
  Array.isArray(values) ? [...new Set(values)].filter((value) => known.has(value)) : [];

const parse = (text) => {
  if (text === null || text.length > MAX_STORED_LENGTH) return EMPTY;
  return JSON.parse(text) ?? EMPTY;
};

export const createPreferences = ({ getStorage, registry, onFailure }) => {
  const sanitize = ({ categories, operators }) => ({
    categories: keepKnown(categories, registry.categories),
    operators: keepKnown(operators, registry.operators),
  });

  const load = () => {
    try {
      return sanitize(parse(getStorage().getItem(STORAGE_KEY)));
    } catch (error) {
      onFailure(error);
      return sanitize(EMPTY);
    }
  };

  const save = (preferences) => {
    try {
      getStorage().setItem(STORAGE_KEY, JSON.stringify(sanitize(preferences)));
    } catch (error) {
      onFailure(error);
    }
  };

  return { load, save };
};
