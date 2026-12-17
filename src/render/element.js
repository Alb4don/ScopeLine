const ALLOWED_ATTRIBUTES = new Set([
  'aria-label',
  'aria-labelledby',
  'class',
  'data-copy',
  'data-group',
  'data-role',
  'id',
  'rel',
  'target',
  'translate',
  'type',
  'value',
]);

const ALLOWED_ORIGINS = new Set(['https://www.google.com', 'https://web.archive.org']);

export const createElement = (tag, attributes = {}, children = []) => {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (!ALLOWED_ATTRIBUTES.has(name)) throw new Error('Attribute not allowed');
    element.setAttribute(name, value);
  }
  element.append(...[children].flat());
  return element;
};

export const createExternalLink = (url, label, accessibleName) => {
  if (!ALLOWED_ORIGINS.has(new URL(url).origin)) throw new Error('Link origin not allowed');
  const link = createElement(
    'a',
    {
      class: 'action',
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': accessibleName,
    },
    label,
  );
  link.href = url;
  return link;
};
