import './styles/tokens.css';
import './styles/app.css';
import { startApp } from './app.js';
import { GENERIC_ERROR } from './messages.js';
import { createEventLog } from './security/event-log.js';
import { createDefaultRegistry } from './templates/index.js';

const now = () => new Date();
const eventLog = createEventLog({ now, sink: (line) => console.info(line) });

const showGenericError = (error, area) => {
  eventLog.record('unexpected-error', { area, errorName: error?.name ?? 'unknown' });
  document.getElementById('input-message').textContent = GENERIC_ERROR;
};

globalThis.addEventListener('error', (event) => {
  event.preventDefault();
  showGenericError(event.error, 'runtime');
});

globalThis.addEventListener('unhandledrejection', (event) => {
  event.preventDefault();
  showGenericError(event.reason, 'promise');
});

try {
  startApp({
    registry: createDefaultRegistry(),
    eventLog,
    getStorage: () => globalThis.localStorage,
    now,
  });
} catch (error) {
  showGenericError(error, 'startup');
}
