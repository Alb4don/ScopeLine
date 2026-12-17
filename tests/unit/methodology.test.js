import { describe, expect, it } from 'vitest';
import { buildSteps } from '../../src/methodology/build-steps.js';

const NOW = new Date('2026-12-17T12:00:00Z');

describe('methodology steps', () => {
  it('covers scope, refinement, triage and documentation in order', () => {
    expect(buildSteps(null, NOW).map((step) => step.id)).toEqual([
      'scope',
      'refine',
      'triage',
      'document',
    ]);
  });

  it.each(['domain', 'entity', 'keyword'])('names the subject in every step for a %s', (kind) => {
    for (const step of buildSteps({ kind, value: 'acme.test' }, NOW)) {
      expect(step.text).toContain('acme.test');
      expect(step.text).not.toMatch(/[{}]/);
    }
  });

  it('inserts replacement patterns literally', () => {
    const [first] = buildSteps({ kind: 'keyword', value: '$&' }, NOW);
    expect(first.text).toContain('“$&”');
  });
});
