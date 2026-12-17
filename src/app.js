import { copyQuery } from './clipboard.js';
import { createDebouncer } from './debounce.js';
import { NORMAL_PROFILE, STRICT_PROFILE } from './input/profiles.js';
import { validateInput } from './input/validate.js';
import {
  COPY_FALLBACK,
  COPY_SUCCESS,
  describeRejection,
  describeRestriction,
  describeResults,
} from './messages.js';
import { buildSteps } from './methodology/build-steps.js';
import { readFilters, renderFilters, updateFilterCounts, writeFilters } from './render/filters.js';
import { renderMethodology } from './render/methodology.js';
import { renderNoMatches, renderOverview, renderResults } from './render/results.js';
import { createAbuseMonitor } from './security/abuse-monitor.js';
import { createPreferences } from './storage/preferences.js';
import { generateQueries } from './templates/engine.js';
import { filterQueries } from './templates/filter.js';

const DEBOUNCE_MS = 200;
const RESTRICTED_DEBOUNCE_MS = 1000;
const COPIED_LABEL_MS = 2000;

const findElements = () => ({
  form: document.getElementById('search-form'),
  input: document.getElementById('subject'),
  message: document.getElementById('input-message'),
  summary: document.getElementById('summary'),
  results: document.getElementById('results'),
  filters: document.getElementById('filters'),
  filterOptions: document.getElementById('filter-options'),
  clearFilters: document.getElementById('clear-filters'),
  methodology: document.getElementById('methodology-steps'),
  copyStatus: document.getElementById('copy-status'),
});

const setText = (element, text) => {
  if (element.textContent !== text) element.textContent = text;
};

export const startApp = ({ registry, eventLog, getStorage, now }) => {
  const elements = findElements();
  const monitor = createAbuseMonitor({ onEvent: eventLog.record });
  const preferences = createPreferences({
    getStorage,
    registry,
    onFailure: () => eventLog.record('storage-unavailable', { area: 'preferences' }),
  });
  let queries = [];
  let hasSubject = false;
  let restrictionTimer = null;

  const isRestricted = () => monitor.isRestricted(now().getTime());
  const currentProfile = () => (isRestricted() ? STRICT_PROFILE : NORMAL_PROFILE);

  const showMessage = (text, isInvalid) => {
    setText(elements.message, text);
    elements.input.setAttribute('aria-invalid', String(isInvalid));
  };

  const showQueries = () => {
    const visible = filterQueries(queries, readFilters(elements.filterOptions));
    updateFilterCounts(elements.filterOptions, queries);
    setText(elements.summary, hasSubject ? describeResults(visible.length, queries.length) : '');
    if (!hasSubject) renderOverview(elements.results, registry);
    else if (visible.length === 0) renderNoMatches(elements.results);
    else renderResults(elements.results, visible, registry);
  };

  const showSubject = (subject) => {
    hasSubject = Boolean(subject);
    queries = subject ? generateQueries(registry, subject, now()) : [];
    renderMethodology(elements.methodology, buildSteps(subject, now()));
    showQueries();
  };

  const scheduleRestrictionEnd = () => {
    clearTimeout(restrictionTimer);
    restrictionTimer = setTimeout(update, monitor.remaining(now().getTime()));
  };

  const describeFault = (result, profile) => {
    const rejection = describeRejection(result.reason, {
      limit: profile.maxLength,
      restricted: isRestricted(),
    });
    if (!isRestricted()) return rejection;
    const seconds = Math.ceil(monitor.remaining(now().getTime()) / 1000);
    return `${rejection} ${describeRestriction(seconds)}`;
  };

  const update = () => {
    const raw = elements.input.value;
    const wasRestricted = isRestricted();
    const profile = currentProfile();
    const result = validateInput(raw, profile);
    monitor.observe(result, raw.length, now().getTime());
    if (isRestricted() && !wasRestricted) scheduleRestrictionEnd();
    const isInvalid = result.status === 'invalid';
    showMessage(isInvalid ? describeFault(result, profile) : '', isInvalid);
    showSubject(result.status === 'valid' ? result.subject : null);
  };

  const debouncer = createDebouncer(update);

  const handleInput = (event) => {
    if (event.isComposing) return;
    debouncer.schedule(isRestricted() ? RESTRICTED_DEBOUNCE_MS : DEBOUNCE_MS);
  };

  const handleSubmit = (event) => event.preventDefault();

  const handleFilterChange = () => {
    preferences.save(readFilters(elements.filterOptions));
    showQueries();
  };

  const handleClearFilters = () => {
    writeFilters(elements.filterOptions, { categories: [], operators: [] });
    handleFilterChange();
  };

  const handleCopy = async (event) => {
    const button = event.target.closest('[data-copy]');
    const query = queries.find(({ id }) => id === button?.dataset.copy);
    if (!query) return;
    const source = document.getElementById(`query-${query.id}`);
    const copied = await copyQuery(query.query, source);
    elements.copyStatus.textContent = '';
    elements.copyStatus.textContent = copied ? COPY_SUCCESS : COPY_FALLBACK;
    button.textContent = copied ? 'Copied' : 'Selected';
    setTimeout(() => {
      button.textContent = 'Copy';
      elements.copyStatus.textContent = '';
    }, COPIED_LABEL_MS);
  };

  renderFilters(elements.filterOptions, registry);
  writeFilters(elements.filterOptions, preferences.load());
  elements.filters.open = globalThis.matchMedia('(min-width: 64rem)').matches;
  elements.form.addEventListener('submit', handleSubmit);
  elements.input.addEventListener('input', handleInput);
  elements.input.addEventListener('compositionend', handleInput);
  elements.filterOptions.addEventListener('change', handleFilterChange);
  elements.clearFilters.addEventListener('click', handleClearFilters);
  elements.results.addEventListener('click', handleCopy);
  update();
};
