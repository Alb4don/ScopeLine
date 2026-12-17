export const RAW_LENGTH_LIMIT = 512;

export const NORMAL_PROFILE = Object.freeze({
  maxLength: 120,
  allowed: /^[\p{L}\p{M}\p{N} ._\-'’&+,/]+$/u,
});

export const STRICT_PROFILE = Object.freeze({
  maxLength: 48,
  allowed: /^[\p{L}\p{M}\p{N} .-]+$/u,
});
