const EDGE_QUOTES = /^["“”]+|["“”]+$/gu;

export const normalizeText = (raw) =>
  raw
    .normalize('NFKC')
    .trim()
    .replace(EDGE_QUOTES, '')
    .replace(/\p{White_Space}+/gu, ' ')
    .trim();

export const countCharacters = (text) => [...text].length;
