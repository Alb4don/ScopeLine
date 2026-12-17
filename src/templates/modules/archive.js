export default {
  schemaVersion: 1,
  id: 'archive',
  version: '1.0.0',
  operators: [
    {
      id: 'url-prefix',
      label: '/* (Wayback)',
      form: 'suffix',
      symbol: '/*',
    },
  ],
  categories: [
    {
      id: 'archive',
      label: 'Cache and archive',
      description:
        'Find older copies. Google retired its cache: operator in 2024, so these use public archives.',
    },
  ],
  templates: [
    {
      id: 'archive-wayback-captures',
      category: 'archive',
      title: 'Wayback Machine capture list',
      purpose:
        'Opens the Internet Archive index of captured URLs under the domain. This is not a Google query.',
      appliesTo: ['domain'],
      parts: [
        {
          type: 'suffix',
          operator: 'url-prefix',
          value: '{value}',
        },
      ],
      destination: 'wayback',
    },
    {
      id: 'archive-internet-archive',
      category: 'archive',
      title: 'Internet Archive items',
      purpose: 'Finds archived items and collections that mention the subject.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'field',
          operator: 'site',
          value: 'archive.org',
        },
        {
          type: 'phrase',
          value: '{value}',
        },
      ],
    },
    {
      id: 'archive-today',
      category: 'archive',
      title: 'Archive.today snapshots',
      purpose: 'Finds snapshots on the archive.today mirrors that Google has indexed.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'site',
              value: 'archive.ph',
            },
            {
              type: 'field',
              operator: 'site',
              value: 'archive.is',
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
      id: 'archive-older-pages',
      category: 'archive',
      title: 'Dated more than three years ago',
      purpose: 'Finds older pages that may describe retired products or structure.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'field',
          operator: 'before',
          value: '{threeYearsAgo}',
        },
      ],
    },
    {
      id: 'archive-sections',
      category: 'archive',
      title: 'Archive sections',
      purpose: 'Finds pages labelled as archives, such as past news and releases.',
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
              value: 'archive',
            },
            {
              type: 'field',
              operator: 'inurl',
              value: 'archive',
            },
          ],
        },
      ],
    },
  ],
};
