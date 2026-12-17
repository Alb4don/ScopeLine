export default {
  schemaVersion: 1,
  id: 'documents',
  version: '1.0.0',
  operators: [],
  categories: [
    {
      id: 'documents',
      label: 'Exposed documents',
      description: 'Check for documents that may have been published by mistake.',
    },
  ],
  templates: [
    {
      id: 'documents-internal',
      category: 'documents',
      title: 'Internal-use markings',
      purpose: 'Finds documents on the domain that carry an internal-use notice.',
      appliesTo: ['domain'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'phrase',
          value: 'internal use only',
        },
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'filetype',
              value: 'pdf',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'docx',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'pptx',
            },
          ],
        },
      ],
    },
    {
      id: 'documents-distribution',
      category: 'documents',
      title: 'Distribution-restricted markings',
      purpose: 'Finds documents on the domain marked as not for distribution.',
      appliesTo: ['domain'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'phrase',
          value: 'not for distribution',
        },
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'filetype',
              value: 'pdf',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'docx',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'pptx',
            },
          ],
        },
      ],
    },
    {
      id: 'documents-drafts',
      category: 'documents',
      title: 'Drafts',
      purpose: 'Finds documents with "draft" in the title.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'field',
          operator: 'intitle',
          value: 'draft',
        },
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'filetype',
              value: 'pdf',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'docx',
            },
          ],
        },
      ],
    },
    {
      id: 'documents-listing',
      category: 'documents',
      title: 'Open directory listings',
      purpose: 'Finds folders on the domain that the server lists instead of hiding.',
      appliesTo: ['domain'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'field',
          operator: 'intitle',
          value: 'index of',
        },
      ],
    },
    {
      id: 'documents-minutes',
      category: 'documents',
      title: 'Meeting minutes',
      purpose: 'Finds published minutes and agendas.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'phrase',
          value: 'meeting minutes',
        },
        {
          type: 'field',
          operator: 'filetype',
          value: 'pdf',
        },
      ],
    },
    {
      id: 'documents-sharing',
      category: 'documents',
      title: 'Document sharing sites',
      purpose: 'Finds copies uploaded to public document hosts.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'any',
          parts: [
            {
              type: 'field',
              operator: 'site',
              value: 'scribd.com',
            },
            {
              type: 'field',
              operator: 'site',
              value: 'slideshare.net',
            },
            {
              type: 'field',
              operator: 'site',
              value: 'issuu.com',
            },
          ],
        },
        {
          type: 'phrase',
          value: '{value}',
        },
      ],
    },
  ],
};
