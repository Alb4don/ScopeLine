import { createElement } from './element.js';

const renderOption = (group, { id, label }) => {
  const input = createElement('input', { type: 'checkbox', value: id, 'data-group': group });
  const count = createElement('span', { class: 'filter-count', 'data-role': 'count' });
  const name = createElement('span', { class: 'filter-name' }, label);
  return createElement('label', { class: 'filter-option' }, [input, name, count]);
};

const renderGroup = (group, legend, items) =>
  createElement('fieldset', { class: 'filter-group' }, [
    createElement('legend', { class: 'filter-legend' }, legend),
    ...[...items.values()].map((item) => renderOption(group, item)),
  ]);

const findInputs = (container, group) => [
  ...container.querySelectorAll(`input[data-group="${group}"]`),
];

const countMatches = (queries, group, id) =>
  queries.filter((query) =>
    group === 'categories' ? query.categoryId === id : query.operators.includes(id),
  ).length;

export const renderFilters = (container, registry) => {
  container.replaceChildren(
    renderGroup('categories', 'Category', registry.categories),
    renderGroup('operators', 'Operator (any selected)', registry.operators),
  );
};

export const readFilters = (container) => {
  const readGroup = (group) =>
    findInputs(container, group)
      .filter((input) => input.checked)
      .map((input) => input.value);
  return { categories: readGroup('categories'), operators: readGroup('operators') };
};

export const writeFilters = (container, filters) => {
  for (const [group, selected] of Object.entries(filters)) {
    for (const input of findInputs(container, group))
      input.checked = selected.includes(input.value);
  }
};

export const updateFilterCounts = (container, queries) => {
  for (const input of container.querySelectorAll('input')) {
    const count = countMatches(queries, input.dataset.group, input.value);
    input.parentElement.querySelector('[data-role="count"]').textContent =
      queries.length === 0 ? '' : String(count);
  }
};
