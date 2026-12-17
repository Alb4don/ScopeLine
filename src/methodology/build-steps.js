import { METHODOLOGY_STEPS } from './steps.js';

const GENERAL_TEXT = {
  scope: 'Decide what you are looking for, and confirm that you are allowed to look for it.',
  refine: 'Start broad, then add one operator at a time.',
  triage: 'Check that each result is about your subject before you rely on it.',
  document: 'Record the query, date, URL and relevance of everything you keep.',
};

const formatDate = (date) => date.toISOString().slice(0, 10);

const fillText = (text, subject, now) =>
  text.replaceAll('{date}', formatDate(now)).replaceAll('{value}', () => subject.value);

export const buildSteps = (subject, now) =>
  METHODOLOGY_STEPS.map(({ id, title, text }) => ({
    id,
    title,
    text: subject ? fillText(text[subject.kind], subject, now) : GENERAL_TEXT[id],
  }));
