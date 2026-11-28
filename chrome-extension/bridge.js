// Only runs on the local recorder, in the extension's isolated world.
const CHANNEL = 'capture-chrome-tabs-v1';
let port;

function connect() {
  if (port || !chrome.runtime?.id) return;
  try {
    port = chrome.runtime.connect({ name: 'capture-recorder' });
    port.onMessage.addListener((request) => {
      if (request?.type === 'add') window.postMessage({ channel: CHANNEL, ...request }, location.origin);
    });
    port.onDisconnect.addListener(() => {
      port = undefined;
      setTimeout(connect, 250);
    });
  } catch {
    // The recorder must be reloaded after removing or reloading the extension.
  }
}

window.addEventListener('message', (event) => {
  if (event.source !== window || event.origin !== location.origin || event.data?.channel !== CHANNEL) return;
  if (event.data.type === 'ready') connect();
  else if (event.data.type === 'result') port?.postMessage({ type: 'result', id: event.data.id, ok: event.data.ok });
});

window.postMessage({ channel: CHANNEL, type: 'probe' }, location.origin);
