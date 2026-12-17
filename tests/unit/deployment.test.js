import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { META_POLICY, SECURITY_HEADERS } from '../../config/security-policy.js';

const read = (path) => readFileSync(path, 'utf8');

describe('deployment headers', () => {
  it.each(Object.entries(SECURITY_HEADERS))('keeps %s in step across servers', (name, value) => {
    expect(read('deploy/security-headers.conf')).toContain(`add_header ${name} "${value}" always;`);
    expect(read('deploy/apache.conf')).toContain(`Header always set ${name} "${value}"`);
  });

  it('never marks a missing asset as cacheable', () => {
    expect(read('deploy/nginx.conf')).not.toContain('immutable" always');
    expect(read('deploy/apache.conf')).toMatch(/immutable" "expr=%\{REQUEST_STATUS\} in/);
  });

  it('permits no inline code, evaluation or network access', () => {
    expect(META_POLICY).not.toContain('unsafe');
    expect(META_POLICY).toContain("default-src 'none'");
    expect(META_POLICY).toContain("connect-src 'none'");
  });
});
