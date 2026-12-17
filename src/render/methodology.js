import { createElement } from './element.js';

export const renderMethodology = (list, steps) => {
  list.replaceChildren(
    ...steps.map((step) =>
      createElement('li', { class: 'step' }, [
        createElement('h3', { class: 'step-title' }, step.title),
        createElement('p', { class: 'step-text' }, step.text),
      ]),
    ),
  );
};
