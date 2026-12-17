import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startApp } from '../../src/app.js';
import { createEventLog } from '../../src/security/event-log.js';
import { createDefaultRegistry } from '../../src/templates/index.js';

const PAGE = new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html');

const byId = (id) => document.getElementById(id);
const titles = () => [...document.querySelectorAll('.query-title')].map((node) => node.textContent);

const enter = (value) => {
  byId('subject').value = value;
  byId('subject').dispatchEvent(new Event('input', { bubbles: true }));
};

const settle = (value, wait = 200) => {
  enter(value);
  vi.advanceTimersByTime(wait);
};

const toggle = (id) => byId('filter-options').querySelector(`input[value="${id}"]`).click();

let eventLog;

const start = () => {
  document.body.replaceChildren(...PAGE.body.cloneNode(true).childNodes);
  eventLog = createEventLog({ now: () => new Date(), sink: () => {} });
  startApp({
    registry: createDefaultRegistry(),
    eventLog,
    getStorage: () => localStorage,
    now: () => new Date(),
  });
};

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-17T12:00:00Z') });
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  localStorage.clear();
  start();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('application', () => {
  it('waits for the debounce interval before rendering', () => {
    enter('example.com');
    vi.advanceTimersByTime(199);
    expect(titles()).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(titles()).toContain('Indexed pages');
  });

  it('renders once for a burst of keystrokes', () => {
    for (const value of ['e', 'ex', 'exa', 'exam']) {
      enter(value);
      vi.advanceTimersByTime(100);
    }
    expect(titles()).toHaveLength(0);
    vi.advanceTimersByTime(100);
    expect(byId('query-filetype-pdf').textContent).toBe('"exam" filetype:pdf');
  });

  it('ignores input while an input method editor is composing', () => {
    byId('subject').value = 'にほん';
    byId('subject').dispatchEvent(new InputEvent('input', { isComposing: true }));
    vi.advanceTimersByTime(500);
    expect(titles()).toHaveLength(0);
    byId('subject').dispatchEvent(new CompositionEvent('compositionend'));
    vi.advanceTimersByTime(200);
    expect(titles().length).toBeGreaterThan(0);
  });

  it('opens links in a new tab without opener or referrer', () => {
    settle('example.com');
    for (const link of byId('results').querySelectorAll('a')) {
      expect(link.target).toBe('_blank');
      expect(link.rel).toBe('noopener noreferrer');
      expect(link.protocol).toBe('https:');
    }
  });

  it('replaces results with a message when input is rejected', () => {
    settle('example.com');
    settle('site:example.com');
    expect(titles()).toHaveLength(0);
    expect(byId('input-message').textContent).toContain('Leave out operators');
    expect(byId('subject').getAttribute('aria-invalid')).toBe('true');
  });

  it('throttles and tightens checks after repeated payloads, then recovers', () => {
    settle('<script>');
    settle('javascript:alert(1)');
    expect(byId('input-message').textContent).toContain('stricter for 30 seconds');
    expect(eventLog.entries().map((entry) => entry.type)).toContain('input-restricted');
    settle('AT&T', 999);
    expect(byId('input-message').textContent).toContain('looks like code');
    vi.advanceTimersByTime(1);
    expect(byId('input-message').textContent).toContain('Use only letters');
    vi.advanceTimersByTime(30000);
    expect(byId('input-message').textContent).toBe('');
    expect(titles().length).toBeGreaterThan(0);
  });

  it('never logs what was typed', () => {
    settle('<script>confidential-value</script>');
    settle('example.com');
    expect(JSON.stringify(eventLog.entries())).not.toMatch(/confidential|script|example/);
  });

  it('applies filters, stores them and restores them', () => {
    settle('example.com');
    const total = titles().length;
    toggle('filetype');
    expect(titles()).toHaveLength(6);
    expect(byId('summary').textContent).toBe(`6 of ${total} queries`);
    start();
    settle('example.com');
    expect(titles()).toHaveLength(6);
    byId('clear-filters').click();
    expect(titles()).toHaveLength(total);
  });

  it('explains when filters hide everything', () => {
    settle('example.com');
    toggle('repositories');
    toggle('before');
    expect(byId('results').textContent).toContain('No queries match');
  });

  it('copies the exact query', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    settle('example.com');
    byId('results').querySelector('[data-copy="filetype-word"]').click();
    await vi.advanceTimersByTimeAsync(0);
    expect(writeText).toHaveBeenCalledWith('site:example.com (filetype:doc OR filetype:docx)');
    expect(byId('copy-status').textContent).toBe('Query copied.');
  });

  it('selects the query when the clipboard is unavailable', async () => {
    vi.stubGlobal('navigator', {});
    settle('example.com');
    byId('results').querySelector('[data-copy="filetype-pdf"]').click();
    await vi.advanceTimersByTimeAsync(0);
    expect(document.getSelection().toString()).toBe('site:example.com filetype:pdf');
    expect(byId('copy-status').textContent).toContain('Ctrl+C');
  });

  it('updates the method panel for the current subject', () => {
    settle('example.com');
    expect(byId('methodology-steps').textContent).toContain('own example.com');
  });
});
