const t = (key) => chrome.i18n.getMessage(key);

document.documentElement.lang = chrome.i18n.getUILanguage();
for (const element of document.querySelectorAll('[data-message]')) {
  element.textContent = t(element.dataset.message);
}

const form = document.getElementById('capture-form');
const titleText = document.getElementById('tab-title');
const copyTitle = document.getElementById('copy-title');
const nameInput = document.getElementById('track-name');
const linkTracksInput = document.getElementById('link-tracks');
const cancel = document.getElementById('cancel');
const add = document.getElementById('add');
const feedback = document.getElementById('feedback');
const RETRY_KEY = 'capture-tab-retry';

copyTitle.title = t('copyTitle');
copyTitle.setAttribute('aria-label', t('copyTitle'));

let tabId;
let tabTitle = '';
let submitting = false;

function feedbackMessage(key, isError = false) {
  feedback.textContent = t(key);
  feedback.classList.toggle('error', isError);
}

function updateControls() {
  add.disabled = submitting || tabId == null || !nameInput.value.trim();
  cancel.disabled = submitting;
  copyTitle.disabled = submitting || !tabTitle;
  nameInput.readOnly = submitting;
  linkTracksInput.disabled = submitting;
}

function retryDraft() {
  try {
    const retry = JSON.parse(localStorage.getItem(RETRY_KEY));
    return retry && retry.tabId === tabId && typeof retry.name === 'string' ? retry : null;
  } catch {
    return null;
  }
}

function clearRetry() {
  try {
    if (retryDraft()) localStorage.removeItem(RETRY_KEY);
  } catch { /* the popup can still close */ }
}

function close() {
  clearRetry();
  window.close();
}

async function readTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    tabId = tab?.id;
    tabTitle = tab?.title || '';
    if (tabId == null) feedbackMessage('cannotCapture', true);
    else {
      const retry = retryDraft();
      if (retry && !nameInput.value) {
        nameInput.value = retry.name.slice(0, nameInput.maxLength);
        linkTracksInput.checked = retry.linkTracks !== false;
      }
    }
  } catch {
    feedbackMessage('cannotCapture', true);
  }
  titleText.textContent = tabTitle || t('noTitle');
  updateControls();
}

copyTitle.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(tabTitle);
    if (!submitting) feedbackMessage('copied');
  } catch {
    if (!submitting) feedbackMessage('copyFailed', true);
  }
});

nameInput.addEventListener('input', updateControls);
cancel.addEventListener('click', close);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !submitting) close();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (submitting || tabId == null || !name) return;

  submitting = true;
  updateControls();
  feedbackMessage('adding');
  const linkTracks = linkTracksInput.checked;
  const result = await chrome.runtime.sendMessage({ type: 'capture-tab-add', tabId, name, linkTracks }).catch(() => null);
  if (result?.ok) {
    close();
    return;
  }

  submitting = false;
  try {
    localStorage.setItem(RETRY_KEY, JSON.stringify({ tabId, name: nameInput.value, linkTracks }));
  } catch { /* the name is still in the open form */ }
  updateControls();
  feedbackMessage(result?.error || 'failed', true);
  nameInput.focus();
});

nameInput.focus();
readTab();
