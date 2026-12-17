export default {
  schemaVersion: 1,
  id: 'google-operators',
  version: '1.0.0',
  operators: [
    { id: 'site', label: 'site:', form: 'field', symbol: 'site:' },
    { id: 'filetype', label: 'filetype:', form: 'field', symbol: 'filetype:' },
    { id: 'intitle', label: 'intitle:', form: 'field', symbol: 'intitle:' },
    { id: 'inurl', label: 'inurl:', form: 'field', symbol: 'inurl:' },
    { id: 'intext', label: 'intext:', form: 'field', symbol: 'intext:' },
    { id: 'before', label: 'before:', form: 'field', symbol: 'before:' },
    { id: 'after', label: 'after:', form: 'field', symbol: 'after:' },
    { id: 'exact', label: '"exact phrase"', form: 'wrap', symbol: '"' },
    { id: 'or', label: 'OR', form: 'join', symbol: 'OR' },
    { id: 'exclude', label: '-exclude', form: 'prefix', symbol: '-' },
  ],
  categories: [],
  templates: [],
};
