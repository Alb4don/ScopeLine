export default {
  schemaVersion: 1,
  id: 'scope',
  version: '1.0.0',
  operators: [],
  categories: [
    {
      id: 'scope',
      label: 'Site and domain scope',
      description: 'Set the boundary of the search before narrowing it.',
    },
  ],
  templates: [
    {
      id: 'scope-indexed',
      category: 'scope',
      title: 'Indexed pages',
      purpose: 'Shows what Google has indexed for the subject. Use it as a baseline.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
      ],
    },
    {
      id: 'scope-subdomains',
      category: 'scope',
      title: 'Subdomains other than www',
      purpose: 'Surfaces hosts that sit outside the main website.',
      appliesTo: ['domain'],
      parts: [
        {
          type: 'field',
          operator: 'site',
          value: '{value}',
        },
        {
          type: 'exclude',
          part: {
            type: 'field',
            operator: 'site',
            value: 'www.{value}',
          },
        },
      ],
    },
    {
      id: 'scope-external-mentions',
      category: 'scope',
      title: 'Mentions on other sites',
      purpose: 'Finds third-party pages that name the domain.',
      appliesTo: ['domain'],
      parts: [
        {
          type: 'phrase',
          value: '{value}',
        },
        {
          type: 'exclude',
          part: {
            type: 'field',
            operator: 'site',
            value: '{value}',
          },
        },
      ],
    },
    {
      id: 'scope-recent',
      category: 'scope',
      title: 'Dated within the last year',
      purpose: 'Limits results to pages Google dates to the past twelve months.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'field',
          operator: 'after',
          value: '{oneYearAgo}',
        },
      ],
    },
    {
      id: 'scope-public-sector',
      category: 'scope',
      title: 'Government and academic sites',
      purpose: 'Limits mentions to .gov and .edu hosts.',
      appliesTo: ['entity', 'keyword'],
      parts: [
        {
          type: 'phrase',
          value: '{value}',
        },
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'site',
              value: 'gov',
            },
            {
              type: 'field',
              operator: 'site',
              value: 'edu',
            },
          ],
        },
      ],
    },
  ],
};
