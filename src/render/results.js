import { getDestinationLabel } from '../security/search-url.js';
import { createElement, createExternalLink } from './element.js';

const renderToken = ({ role, text }) =>
  role === 'space' ? text : createElement('span', { 'data-role': role }, text);

const mergeAdjacentOperators = (tokens) =>
  tokens.reduce((merged, token) => {
    const previous = merged.at(-1);
    if (previous?.role !== 'operator' || token.role !== 'operator') return [...merged, token];
    return [...merged.slice(0, -1), { role: 'operator', text: previous.text + token.text }];
  }, []);

const renderActions = (query) => {
  const destination = getDestinationLabel(query.destination);
  return createElement('div', { class: 'query-actions' }, [
    createElement(
      'button',
      {
        type: 'button',
        class: 'action',
        'data-copy': query.id,
        'aria-label': `Copy query: ${query.title}`,
      },
      'Copy',
    ),
    createExternalLink(
      query.url,
      `Open in ${destination}`,
      `Open in ${destination}, new tab: ${query.title}`,
    ),
  ]);
};

const renderOperators = (query, registry) =>
  createElement('p', { class: 'query-operators' }, [
    'Uses ',
    createElement(
      'span',
      { translate: 'no' },
      query.operators.map((id) => registry.operators.get(id).label).join(', '),
    ),
  ]);

const renderQuery = (query, registry) =>
  createElement('li', { class: 'query' }, [
    createElement('div', { class: 'query-body' }, [
      createElement('h3', { class: 'query-title' }, query.title),
      createElement(
        'code',
        { class: 'query-text', id: `query-${query.id}`, translate: 'no' },
        mergeAdjacentOperators(query.tokens).map(renderToken),
      ),
      createElement('p', { class: 'query-purpose' }, query.purpose),
      renderOperators(query, registry),
    ]),
    renderActions(query),
  ]);

const renderCategory = (category, children) => {
  const headingId = `category-${category.id}`;
  return createElement('section', { class: 'category', 'aria-labelledby': headingId }, [
    createElement('h2', { class: 'category-title', id: headingId }, category.label),
    createElement('p', { class: 'category-description' }, category.description),
    ...children,
  ]);
};

const groupByCategory = (queries, registry) =>
  [...registry.categories.values()]
    .map((category) => ({
      category,
      queries: queries.filter((query) => query.categoryId === category.id),
    }))
    .filter((group) => group.queries.length > 0);

export const renderResults = (container, queries, registry) => {
  const groups = groupByCategory(queries, registry);
  container.replaceChildren(
    ...groups.map((group) =>
      renderCategory(group.category, [
        createElement(
          'ul',
          { class: 'query-list' },
          group.queries.map((query) => renderQuery(query, registry)),
        ),
      ]),
    ),
  );
};

export const renderOverview = (container, registry) => {
  container.replaceChildren(
    ...[...registry.categories.values()].map((category) => renderCategory(category, [])),
  );
};

export const renderNoMatches = (container) => {
  container.replaceChildren(
    createElement(
      'p',
      { class: 'no-matches' },
      'No queries match these filters. Clear a filter to see more.',
    ),
  );
};
