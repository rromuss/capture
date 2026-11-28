import { message } from './i18n.js';
import { addChromeTab } from './sources.js';
import { notify } from './state.js';

const CHANNEL = 'capture-chrome-tabs-v1';

export function initChromeTabs() {
  if (location.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(location.hostname)) return;
  const post = (payload) => window.postMessage({ channel: CHANNEL, ...payload }, location.origin);

  window.addEventListener('message', async (event) => {
    const data = event.data;
    if (event.source !== window || event.origin !== location.origin || data?.channel !== CHANNEL) return;
    if (data.type === 'probe') {
      post({ type: 'ready' });
      return;
    }
    if (data.type !== 'add' || typeof data.streamId !== 'string' || !data.streamId || typeof data.id !== 'string') return;

    try {
      await addChromeTab(data.streamId, typeof data.title === 'string' ? data.title.trim() : '', data.linkTracks === true);
      post({ type: 'result', id: data.id, ok: true });
    } catch {
      notify(message('capture.chromeTabFailed'), 'warn');
      post({ type: 'result', id: data.id, ok: false });
    }
  });
  post({ type: 'ready' });
}
