// Only runs on the local recorder, in the extension's isolated world.
const CHANNEL = 'capture-chrome-tabs-v1';
let port;
// Keep the user's tab grants in the isolated recorder document across service worker restarts.
const capturedTabs = new Map();

function connect() {
  if (port || !chrome.runtime?.id) return;
  try {
    port = chrome.runtime.connect({ name: 'capture-recorder' });
    port.onMessage.addListener((request) => {
      if (request?.type === 'add') {
        const { targetTabId, ...payload } = request;
        if (Number.isInteger(targetTabId)) capturedTabs.set(request.id, targetTabId);
        window.postMessage({ channel: CHANNEL, ...payload }, location.origin);
      } else if (request?.type === 'refreshed') window.postMessage({ channel: CHANNEL, ...request }, location.origin);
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
  else if (event.data.type === 'result') {
    if (!event.data.ok) capturedTabs.delete(event.data.id);
    port?.postMessage({ type: 'result', id: event.data.id, ok: event.data.ok });
  } else if (event.data.type === 'release') capturedTabs.delete(event.data.id);
  else if (event.data.type === 'refresh' && capturedTabs.has(event.data.id)) {
    connect();
    port?.postMessage({ type: 'refresh', targetTabId: capturedTabs.get(event.data.id), requestId: event.data.requestId });
  }
});

window.postMessage({ channel: CHANNEL, type: 'probe' }, location.origin);
