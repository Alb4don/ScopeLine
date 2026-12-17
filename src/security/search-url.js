const buildGoogleUrl = (query) => {
  const url = new URL('https://www.google.com/search');
  url.searchParams.set('q', query);
  return url;
};

const buildWaybackUrl = (query) => {
  const path = query.split('/').map(encodeURIComponent).join('/');
  return new URL(`/web/*/${path}`, 'https://web.archive.org');
};

const DESTINATIONS = new Map([
  ['google', { label: 'Google', build: buildGoogleUrl }],
  ['wayback', { label: 'Wayback Machine', build: buildWaybackUrl }],
]);

const getDestination = (id) => {
  const destination = DESTINATIONS.get(id);
  if (!destination) throw new Error('Unknown search destination');
  return destination;
};

export const buildSearchUrl = (id, query) => getDestination(id).build(query).href;

export const getDestinationLabel = (id) => getDestination(id).label;
