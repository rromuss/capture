import { message } from './i18n.js';
import { addChromeTab } from './sources.js';
import { notify } from './state.js';

const CHANNEL = 'capture-chrome-tabs-v1';

export function initChromeTabs() {
  if (location.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(location.hostname)) return;
  const post = (payload) => window.postMessage({ channel: CHANNEL, ...payload }, location.origin);
  const refreshRequests = new Map();
  const tabAccess = (id) => ({
    release: () => post({ type: 'release', id }),
    refresh: () => new Promise((resolve, reject) => {
      const requestId = crypto.randomUUID();
      const finish = (streamId) => {
        clearTimeout(timer);
        refreshRequests.delete(requestId);
        if (streamId) resolve(streamId);
        else reject(new Error('Tab access expired'));
      };
      const timer = setTimeout(finish, 5000);
      refreshRequests.set(requestId, finish);
      post({ type: 'refresh', id, requestId });
    }),
  });

  window.addEventListener('message', async (event) => {
    const data = event.data;
    if (event.source !== window || event.origin !== location.origin || data?.channel !== CHANNEL) return;
    if (data.type === 'refreshed') {
      refreshRequests.get(data.requestId)?.(data.streamId);
      return;
    }
    if (data.type === 'probe') {
      post({ type: 'ready' });
      return;
    }
    if (data.type !== 'add' || typeof data.streamId !== 'string' || !data.streamId || typeof data.id !== 'string') return;

    try {
      await addChromeTab(data.streamId, typeof data.title === 'string' ? data.title.trim() : '', data.linkTracks === true,
        data.canRefresh ? tabAccess(data.id) : null);
      post({ type: 'result', id: data.id, ok: true });
    } catch {
      notify(message('capture.chromeTabFailed'), 'warn');
      post({ type: 'result', id: data.id, ok: false });
    }
  });
  post({ type: 'ready' });
}
