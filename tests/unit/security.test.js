import { describe, expect, it, vi } from 'vitest';
import { buildSearchUrl } from '../../src/security/search-url.js';
import { createAbuseMonitor } from '../../src/security/abuse-monitor.js';
import { createEventLog } from '../../src/security/event-log.js';

describe('search URLs', () => {
  it('encodes the query as a single parameter', () => {
    const url = new URL(buildSearchUrl('google', 'site:example.com "a&b=c#d"'));
    expect(url.origin).toBe('https://www.google.com');
    expect(url.pathname).toBe('/search');
    expect([...url.searchParams.keys()]).toEqual(['q']);
    expect(url.searchParams.get('q')).toBe('site:example.com "a&b=c#d"');
    expect(url.hash).toBe('');
  });

  it('builds a Wayback Machine capture list URL', () => {
    expect(buildSearchUrl('wayback', 'example.com/*')).toBe(
      'https://web.archive.org/web/*/example.com/*',
    );
  });

  it('refuses an unknown destination', () => {
    expect(() => buildSearchUrl('other', 'x')).toThrow();
    expect(() => buildSearchUrl('constructor', 'x')).toThrow();
  });
});

describe('abuse monitor', () => {
  const setup = () => {
    const onEvent = vi.fn();
    return { monitor: createAbuseMonitor({ onEvent }), onEvent };
  };
  const bad = (reason, severity) => ({ status: 'invalid', reason, severity });
  const good = { status: 'valid' };

  it('restricts input after two payloads', () => {
    const { monitor } = setup();
    monitor.observe(bad('payload', 'payload'), 10, 0);
    expect(monitor.isRestricted(0)).toBe(false);
    monitor.observe(bad('payload', 'payload'), 10, 500);
    expect(monitor.isRestricted(500)).toBe(true);
  });

  it('lifts the restriction after 30 seconds', () => {
    const { monitor } = setup();
    monitor.observe(bad('payload', 'payload'), 10, 0);
    monitor.observe(bad('payload', 'payload'), 10, 500);
    expect(monitor.remaining(500)).toBe(30000);
    expect(monitor.isRestricted(30499)).toBe(true);
    expect(monitor.isRestricted(30500)).toBe(false);
  });

  it('counts one continuous typing mistake once', () => {
    const { monitor, onEvent } = setup();
    for (let at = 0; at < 20; at += 1) {
      monitor.observe(bad('operator-syntax', 'malformed'), 10, at * 200);
    }
    expect(monitor.isRestricted(4000)).toBe(false);
    expect(onEvent).toHaveBeenCalledTimes(1);
  });

  it('restricts input after six separate malformed entries', () => {
    const { monitor } = setup();
    for (let at = 0; at < 6; at += 1) {
      monitor.observe(bad('unsupported-characters', 'malformed'), 10, at * 100);
      monitor.observe(good, 5, at * 100 + 50);
    }
    expect(monitor.isRestricted(600)).toBe(true);
  });

  it('forgets entries older than the window', () => {
    const { monitor } = setup();
    monitor.observe(bad('payload', 'payload'), 10, 0);
    monitor.observe(bad('payload', 'payload'), 10, 31000);
    expect(monitor.isRestricted(31000)).toBe(false);
  });
});

describe('event log', () => {
  it('keeps only allowlisted fields', () => {
    const sink = vi.fn();
    const log = createEventLog({ now: () => new Date(0), sink });
    log.record('input-rejected', { reason: 'payload', lengthBucket: '1-48', raw: '<script>' });
    const [entry] = log.entries();
    expect(entry).toEqual({
      at: '1970-01-01T00:00:00.000Z',
      type: 'input-rejected',
      reason: 'payload',
      lengthBucket: '1-48',
    });
    expect(JSON.stringify(sink.mock.calls)).not.toContain('script');
  });

  it('replaces free text in allowed fields', () => {
    const log = createEventLog({ now: () => new Date(0), sink: () => {} });
    log.record('input-rejected', { reason: 'C:\\Users\\someone typed <b>' });
    expect(log.entries()[0].reason).toBe('redacted');
  });

  it('dispatches each entry and caps the buffer', () => {
    const log = createEventLog({ now: () => new Date(0), sink: () => {} });
    const listener = vi.fn();
    log.events.addEventListener('security-event', listener);
    for (let index = 0; index < 60; index += 1) log.record('input-rejected', {});
    expect(listener).toHaveBeenCalledTimes(60);
    expect(log.entries()).toHaveLength(50);
  });
});
