import { describe, expect, it } from 'vitest';
import { validateInput } from '../../src/input/validate.js';
import { NORMAL_PROFILE, STRICT_PROFILE } from '../../src/input/profiles.js';

const check = (raw) => validateInput(raw, NORMAL_PROFILE);

describe('accepted input', () => {
  it.each([
    ['acme', 'keyword', 'acme'],
    ['Acme Corporation', 'entity', 'Acme Corporation'],
    ['  Acme   Corporation ', 'entity', 'Acme Corporation'],
    ['"Acme Corporation"', 'entity', 'Acme Corporation'],
    ['Universidade Estadual de Maringá', 'entity', 'Universidade Estadual de Maringá'],
    ['AT&T', 'keyword', 'AT&T'],
    ['C++', 'keyword', 'C++'],
    ['TCP/IP', 'keyword', 'TCP/IP'],
    ['node.js', 'keyword', 'node.js'],
    ['Ａｃｍｅ', 'keyword', 'Acme'],
    ['example.com', 'domain', 'example.com'],
    ['Example.COM', 'domain', 'example.com'],
    ['www.example.com', 'domain', 'example.com'],
    ['https://www.example.com/path?q=1', 'domain', 'example.com'],
    ['example.com:8443/path', 'domain', 'example.com'],
    ['münchen.de', 'domain', 'xn--mnchen-3ya.de'],
  ])('reads %j as a %s', (raw, kind, value) => {
    expect(check(raw)).toEqual({ status: 'valid', subject: { kind, value } });
  });

  it.each(['', '   ', '""'])('treats %j as empty', (raw) => {
    expect(check(raw)).toEqual({ status: 'empty' });
  });
});

describe('rejected input', () => {
  it.each([
    ['a\u0000b', 'hidden-characters', 'malformed'],
    ['a\u202Eb', 'hidden-characters', 'malformed'],
    ['a\uD800b', 'hidden-characters', 'malformed'],
    ['<script>alert(1)</script>', 'payload', 'payload'],
    ['＜script＞', 'payload', 'payload'],
    ['<img src=x onerror=alert(1)>', 'payload', 'payload'],
    ['javascript:alert(1)', 'payload', 'payload'],
    ['data:text/html,x', 'payload', 'payload'],
    ['../../etc/hosts', 'payload', 'payload'],
    ['x'.repeat(513), 'oversized', 'payload'],
    ['x'.repeat(121), 'too-long', 'malformed'],
    ['site:example.com', 'operator-syntax', 'malformed'],
    ['person@example.com', 'email', 'malformed'],
    ['a;b', 'unsupported-characters', 'malformed'],
    ['acme" OR "x', 'unsupported-characters', 'malformed'],
    ['---', 'no-letters', 'malformed'],
  ])('rejects %j', (raw, reason, severity) => {
    expect(check(raw)).toEqual({ status: 'invalid', reason, severity });
  });

  it('rejects values that are not strings', () => {
    expect(check(null).status).toBe('invalid');
    expect(check({}).status).toBe('invalid');
  });
});

describe('strict profile', () => {
  it('shortens the length cap and narrows the character set', () => {
    expect(validateInput('x'.repeat(49), STRICT_PROFILE).reason).toBe('too-long');
    expect(validateInput('AT&T', STRICT_PROFILE).reason).toBe('unsupported-characters');
    expect(validateInput('example.com', STRICT_PROFILE).status).toBe('valid');
    expect(validateInput('Maringá', STRICT_PROFILE).status).toBe('valid');
  });
});
