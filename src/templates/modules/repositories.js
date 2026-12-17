export default {
  schemaVersion: 1,
  id: 'repositories',
  version: '1.0.0',
  operators: [],
  categories: [
    {
      id: 'repositories',
      label: 'Public code repositories',
      description: 'Find public code and packages that mention the subject.',
    },
  ],
  templates: [
    {
      id: 'repositories-github',
      category: 'repositories',
      title: 'GitHub',
      purpose: 'Finds indexed GitHub pages that mention the subject.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'field',
          operator: 'site',
          value: 'github.com',
        },
        {
          type: 'phrase',
          value: '{value}',
        },
      ],
    },
    {
      id: 'repositories-gitlab',
      category: 'repositories',
      title: 'GitLab and Bitbucket',
      purpose: 'Finds indexed pages on the other large public code hosts.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'site',
              value: 'gitlab.com',
            },
            {
              type: 'field',
              operator: 'site',
              value: 'bitbucket.org',
            },
          ],
        },
        {
          type: 'phrase',
          value: '{value}',
        },
      ],
    },
    {
      id: 'repositories-gists',
      category: 'repositories',
      title: 'GitHub gists',
      purpose: 'Finds standalone snippets, which repository searches can miss.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'field',
          operator: 'site',
          value: 'gist.github.com',
        },
        {
          type: 'phrase',
          value: '{value}',
        },
      ],
    },
    {
      id: 'repositories-issues',
      category: 'repositories',
      title: 'GitHub issues',
      purpose: 'Finds issue threads that mention the subject.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'field',
          operator: 'site',
          value: 'github.com',
        },
        {
          type: 'field',
          operator: 'inurl',
          value: 'issues',
        },
        {
          type: 'phrase',
          value: '{value}',
        },
      ],
    },
    {
      id: 'repositories-packages',
      category: 'repositories',
      title: 'Package registries',
      purpose: 'Finds published npm and PyPI packages that mention the subject.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'site',
              value: 'npmjs.com',
            },
            {
              type: 'field',
              operator: 'site',
              value: 'pypi.org',
            },
          ],
        },
        {
          type: 'phrase',
          value: '{value}',
        },
      ],
    },
    {
      id: 'repositories-questions',
      category: 'repositories',
      title: 'Stack Overflow',
      purpose: 'Finds questions and answers that mention the subject.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'field',
          operator: 'site',
          value: 'stackoverflow.com',
        },
        {
          type: 'phrase',
          value: '{value}',
        },
      ],
    },
  ],
};
