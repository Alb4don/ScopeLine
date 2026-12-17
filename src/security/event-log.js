const CAPACITY = 50;
const SAFE_TEXT = /^[A-Za-z0-9-]{1,48}$/u;
const ALLOWED_FIELDS = ['reason', 'lengthBucket', 'durationMs', 'area', 'errorName'];

const redactValue = (value) => {
  if (Number.isFinite(value)) return value;
  return typeof value === 'string' && SAFE_TEXT.test(value) ? value : 'redacted';
};

const pickAllowedFields = (details) =>
  Object.fromEntries(
    ALLOWED_FIELDS.filter((field) => Object.hasOwn(details, field)).map((field) => [
      field,
      redactValue(details[field]),
    ]),
  );

export const createEventLog = ({ now, sink }) => {
  const events = new EventTarget();
  let buffer = [];

  const record = (type, details = {}) => {
    const entry = Object.freeze({
      at: now().toISOString(),
      type: redactValue(type),
      ...pickAllowedFields(details),
    });
    buffer = [...buffer, entry].slice(-CAPACITY);
    sink(JSON.stringify(entry));
    events.dispatchEvent(new CustomEvent('security-event', { detail: entry }));
  };

  return { record, events, entries: () => [...buffer] };
};
