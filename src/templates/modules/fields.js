export default {
  schemaVersion: 1,
  id: 'fields',
  version: '1.0.0',
  operators: [],
  categories: [
    {
      id: 'fields',
      label: 'Title, URL and body text',
      description: 'Match words in a specific part of the page.',
    },
  ],
  templates: [
    {
      id: 'fields-title',
      category: 'fields',
      title: 'Subject in the page title',
      purpose: 'Finds pages that are mainly about the subject.',
      appliesTo: ['entity', 'keyword'],
      parts: [
        {
          type: 'field',
          operator: 'intitle',
          value: '{value}',
        },
      ],
    },
    {
      id: 'fields-url',
      category: 'fields',
      title: 'Subject in the URL',
      purpose: 'Finds pages, profiles and repositories named after the keyword.',
      appliesTo: ['keyword'],
      parts: [
        {
          type: 'field',
          operator: 'inurl',
          value: '{value}',
        },
      ],
    },
    {
      id: 'fields-body',
      category: 'fields',
      title: 'Subject in the body text',
      purpose: 'Finds passing mentions that titles and URLs do not show.',
      appliesTo: ['entity', 'keyword'],
      parts: [
        {
          type: 'field',
          operator: 'intext',
          value: '{value}',
        },
      ],
    },
    {
      id: 'fields-documentation',
      category: 'fields',
      title: 'Documentation and support pages',
      purpose: 'Finds help centres, manuals and product documentation.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'inurl',
              value: 'docs',
            },
            {
              type: 'field',
              operator: 'inurl',
              value: 'support',
            },
            {
              type: 'field',
              operator: 'inurl',
              value: 'help',
            },
          ],
        },
      ],
    },
    {
      id: 'fields-api-reference',
      category: 'fields',
      title: 'API documentation',
      purpose: 'Finds public developer documentation.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'intitle',
              value: 'API reference',
            },
            {
              type: 'field',
              operator: 'intitle',
              value: 'API documentation',
            },
          ],
        },
      ],
    },
    {
      id: 'fields-policies',
      category: 'fields',
      title: 'Policies and terms',
      purpose: 'Finds privacy notices, terms and acceptable-use policies.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'intitle',
              value: 'policy',
            },
            {
              type: 'field',
              operator: 'intitle',
              value: 'terms',
            },
          ],
        },
      ],
    },
    {
      id: 'fields-disclosure',
      category: 'fields',
      title: 'Vulnerability disclosure contact',
      purpose: 'Finds the published channel for reporting a security issue.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'inurl',
              value: 'security.txt',
            },
            {
              type: 'field',
              operator: 'intitle',
              value: 'vulnerability disclosure',
            },
          ],
        },
      ],
    },
  ],
};
