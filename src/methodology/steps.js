export const METHODOLOGY_STEPS = [
  {
    id: 'scope',
    title: 'Define the scope',
    text: {
      domain:
        'Confirm that you own {value} or have written permission to assess it. List the subdomains and time period that are in scope.',
      entity:
        'Decide what “{value}” refers to, and write down namesakes to rule out. If it is a person, stop unless you have a lawful reason.',
      keyword:
        'A single keyword is broad. Decide which meaning of “{value}” matters and which sites or sectors are relevant.',
    },
  },
  {
    id: 'refine',
    title: 'Refine the query',
    text: {
      domain:
        'Run the indexed pages query for {value} first. Then add one operator at a time, so you can tell which one changed the results.',
      entity:
        'Start with the exact phrase “{value}”. If results are noisy, add a file type or a site before you add more words.',
      keyword:
        'Start with “{value}” in page titles. If results are thin, move to body text. If they are noisy, add a second word.',
    },
  },
  {
    id: 'triage',
    title: 'Triage the results',
    text: {
      domain:
        'Sort results into expected, outdated and unintended. Check that each host belongs to {value}. Do not sign in, download in bulk or test anything you find.',
      entity:
        'Check that each result is about “{value}” and not a namesake. Prefer first-party sources and note the publication date.',
      keyword:
        'Discard results that use “{value}” in another sense. Group the rest by source so that copies count once.',
    },
  },
  {
    id: 'document',
    title: 'Document what you found',
    text: {
      domain:
        'For {value}, record the exact query, the date ({date}), the URL and why it matters. Report unintended exposure to the owner privately.',
      entity:
        'Record the exact query, the date ({date}), the URL and how you confirmed that it refers to “{value}”.',
      keyword:
        'Record the exact query, the date ({date}) and the URL. Results for “{value}” change, so save a copy where the law and site terms allow it.',
    },
  },
];
