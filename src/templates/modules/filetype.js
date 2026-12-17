export default {
  schemaVersion: 1,
  id: 'filetype',
  version: '1.0.0',
  operators: [],
  categories: [
    {
      id: 'filetype',
      label: 'File types',
      description: 'Find published files by format.',
    },
  ],
  templates: [
    {
      id: 'filetype-pdf',
      category: 'filetype',
      title: 'PDF files',
      purpose: 'Finds reports, manuals and forms published as PDF.',
      appliesTo: ['domain', 'entity', 'keyword'],
      parts: [
        {
          type: 'subject',
        },
        {
          type: 'field',
          operator: 'filetype',
          value: 'pdf',
        },
      ],
    },
    {
      id: 'filetype-word',
      category: 'filetype',
      title: 'Word documents',
      purpose: 'Finds editable documents that were published alongside or instead of a PDF.',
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
              operator: 'filetype',
              value: 'doc',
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
      id: 'filetype-spreadsheets',
      category: 'filetype',
      title: 'Spreadsheets',
      purpose: 'Finds tabular files, including CSV exports.',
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
              operator: 'filetype',
              value: 'xls',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'xlsx',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'csv',
            },
          ],
        },
      ],
    },
    {
      id: 'filetype-slides',
      category: 'filetype',
      title: 'Presentations',
      purpose: 'Finds slide decks from talks, training and sales.',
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
              operator: 'filetype',
              value: 'ppt',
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
      id: 'filetype-opendocument',
      category: 'filetype',
      title: 'OpenDocument files',
      purpose: 'Finds files saved from LibreOffice and similar suites.',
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
              operator: 'filetype',
              value: 'odt',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'ods',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'odp',
            },
          ],
        },
      ],
    },
    {
      id: 'filetype-text',
      category: 'filetype',
      title: 'Plain text and XML',
      purpose: 'Finds feeds, sitemaps and unformatted text files.',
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
              operator: 'filetype',
              value: 'txt',
            },
            {
              type: 'field',
              operator: 'filetype',
              value: 'xml',
            },
          ],
        },
      ],
    },
  ],
};
