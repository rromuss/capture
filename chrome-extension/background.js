const PORT_NAME = 'capture-recorder';
const receivers = new Set();

function recorderPort(url) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(parsed.hostname)) return null;
  if (!['/app/', '/app/index.html'].includes(parsed.pathname)) return null;
  return ['8000', '8001'].includes(parsed.port) ? Number(parsed.port) : null;
}

chrome.runtime.onConnect.addListener((port) => {
  const { sender } = port;
  if (port.name !== PORT_NAME || sender?.frameId !== 0 || !sender.url || sender.tab?.id == null) return;
  const localPort = recorderPort(sender.url);
  if (!localPort) return;

  const pending = new Map();
  const receiver = {
    localPort,
    tabId: sender.tab.id,
    send(streamId, title, linkTracks, targetTabId) {
      return new Promise((resolve) => {
        const id = crypto.randomUUID();
        const finish = (ok) => {
          clearTimeout(timeout);
          pending.delete(id);
          resolve(ok);
        };
        const timeout = setTimeout(() => finish(false), 12000);
        pending.set(id, finish);
        try {
          port.postMessage({ type: 'add', id, streamId, title, linkTracks, canRefresh: true, targetTabId });
        } catch {
          finish(false);
        }
      });
    },
  };
  receivers.add(receiver);
  port.onMessage.addListener((reply) => {
    if (reply?.type === 'result') pending.get(reply.id)?.(reply.ok === true);
    if (reply?.type === 'refresh' && Number.isInteger(reply.targetTabId)) {
      const { targetTabId } = reply;
      // Chrome can take a moment to release the previous capture of this tab.
      (async () => {
        for (let i = 0; i < 25; i++) {
          const tabs = await chrome.tabCapture.getCapturedTabs();
          if (!tabs.some(tab => tab.tabId === targetTabId && ['active', 'pending'].includes(tab.status))) break;
          await new Promise(resolve => setTimeout(resolve, 80));
        }
        if (!receivers.has(receiver)) return;
        return chrome.tabCapture.getMediaStreamId({ targetTabId, consumerTabId: receiver.tabId });
      })().catch(() => undefined).then(streamId => {
        if (receivers.has(receiver)) port.postMessage({ type: 'refreshed', requestId: reply.requestId, streamId });
      });
    }
  });
  port.onDisconnect.addListener(() => {
    receivers.delete(receiver);
    for (const finish of pending.values()) finish(false);
  });
});

async function showStatus(tabId, text, title) {
  await Promise.allSettled([
    chrome.action.setBadgeText({ tabId, text }),
    chrome.action.setTitle({ tabId, title: chrome.i18n.getMessage(title) }),
  ]);
}

async function addTab(tabId, name, linkTracks) {
  const receiver = [...receivers].reverse().sort((a, b) => a.localPort - b.localPort)
    .find((candidate) => candidate.tabId !== tabId);
  if (!receiver) return { ok: false, error: 'openCapture' };

  let streamId;
  try {
    streamId = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId, consumerTabId: receiver.tabId });
  } catch {
    return { ok: false, error: 'cannotCapture' };
  }

  const ok = await receiver.send(streamId, name, linkTracks, tabId);
  if (!ok) return { ok: false, error: 'failed' };
  await showStatus(tabId, '✓', 'added');
  return { ok: true };
}

chrome.runtime.onMessage.addListener((request, sender, reply) => {
  if (sender.url !== chrome.runtime.getURL('popup.html') || request?.type !== 'capture-tab-add') return;

  const { tabId } = request;
  const name = typeof request.name === 'string' ? request.name.trim() : '';
  if (!Number.isInteger(tabId) || tabId < 0 || !name) {
    reply({ ok: false, error: 'cannotCapture' });
    return;
  }

  addTab(tabId, name, request.linkTracks === true).then(reply, () => reply({ ok: false, error: 'failed' }));
  return true;
});
