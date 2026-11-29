'use strict';

const statusLabel = document.getElementById('status');
const detail = document.getElementById('detail');
const open = document.getElementById('open');
const finish = document.getElementById('finish');
const version = document.getElementById('version');
const checkUpdates = document.getElementById('check-updates');
const updateMessage = document.getElementById('update-message');
const recorder = document.getElementById('recorder');
const releaseView = document.getElementById('release');
const releaseNotes = document.getElementById('release-notes');
const releaseMessage = document.getElementById('release-message');
const download = document.getElementById('download');
const back = document.getElementById('back');

function renderUpdates(state) {
  const { release } = state;
  const hadRelease = !releaseView.hidden;
  releaseView.hidden = !release;
  recorder.hidden = Boolean(release);
  checkUpdates.textContent = state.label;
  checkUpdates.disabled = state.checking;
  updateMessage.textContent = state.message;
  updateMessage.hidden = !state.message;
  if (release) {
    document.getElementById('release-title').textContent = release.title;
    document.getElementById('release-platform').textContent = release.platform;
    releaseNotes.textContent = release.notes;
    releaseNotes.setAttribute('aria-label', release.notesLabel);
    releaseMessage.textContent = release.message;
    releaseMessage.hidden = !release.message;
    download.textContent = release.download;
    download.disabled = !release.canDownload || release.busy;
    back.textContent = release.back;
    if (!hadRelease) {
      releaseNotes.scrollTop = 0;
      back.focus();
    }
  } else if (hadRelease) {
    checkUpdates.focus();
  }
}

function render(state) {
  document.documentElement.lang = state.lang;
  document.body.dataset.phase = state.phase;
  statusLabel.textContent = state.status;
  version.textContent = state.version;
  detail.textContent = state.detail;
  detail.hidden = !state.detail;

  const retry = state.phase === 'failed';
  open.textContent = retry ? state.retry : state.open;
  open.onclick = retry ? captureLauncher.retry : captureLauncher.open;
  open.disabled = state.busy || state.phase === 'starting';
  finish.textContent = state.finish;
  finish.disabled = state.busy;
  renderUpdates(state.update);
}

finish.onclick = captureLauncher.finish;
checkUpdates.onclick = captureLauncher.checkUpdates;
download.onclick = captureLauncher.downloadUpdate;
back.onclick = captureLauncher.back;
captureLauncher.onState(render);
captureLauncher.getState().then(render);
