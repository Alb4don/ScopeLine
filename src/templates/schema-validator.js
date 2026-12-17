const isPlainObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const checkProperties = (properties, optional, value, path) => {
  const unexpected = Object.keys(value)
    .filter((key) => !Object.hasOwn(properties, key))
    .map((key) => `${path}.${key} is not allowed`);
  const nested = Object.entries(properties).flatMap(([key, schema]) => {
    if (Object.hasOwn(value, key)) return findSchemaErrors(schema, value[key], `${path}.${key}`);
    return optional.includes(key) ? [] : [`${path}.${key} is required`];
  });
  return [...unexpected, ...nested];
};

const checkers = {
  string: (schema, value, path) =>
    typeof value === 'string' && schema.pattern.test(value) ? [] : [`${path} is malformed`],
  enum: (schema, value, path) =>
    schema.values.includes(value) ? [] : [`${path} is not a supported value`],
  array: (schema, value, path) => {
    if (!Array.isArray(value)) return [`${path} must be a list`];
    if (value.length < schema.minItems) return [`${path} has too few items`];
    return value.flatMap((item, index) =>
      findSchemaErrors(schema.items, item, `${path}[${index}]`),
    );
  },
  object: (schema, value, path) =>
    isPlainObject(value)
      ? checkProperties(schema.properties, schema.optional ?? [], value, path)
      : [`${path} must be an object`],
  variant: (schema, value, path) => {
    if (!isPlainObject(value) || !Object.hasOwn(schema.variants, value[schema.key])) {
      return [`${path} has an unknown type`];
    }
    const { [schema.key]: _, ...rest } = value;
    return checkProperties(schema.variants[value[schema.key]], [], rest, path);
  },
};

export const findSchemaErrors = (schema, value, path = 'module') =>
  checkers[schema.type](schema, value, path);
