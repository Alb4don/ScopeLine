const matchesAny = (selected, values) =>
  selected.length === 0 || values.some((value) => selected.includes(value));

export const filterQueries = (queries, { categories, operators }) =>
  queries.filter(
    (query) => matchesAny(categories, [query.categoryId]) && matchesAny(operators, query.operators),
  );
