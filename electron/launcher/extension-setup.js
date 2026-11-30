'use strict';

const launcher = window.captureLauncher;

async function render() {
  const setup = await launcher.getExtensionSetup();
  if (!setup) return;
  const byId = (id) => document.getElementById(id);
  document.documentElement.lang = setup.lang;
  byId('heading').textContent = setup.title;
  for (const step of setup.steps) {
    const item = document.createElement('li');
    item.textContent = step;
    byId('steps').appendChild(item);
  }
  const folderPath = byId('folder-path');
  folderPath.value = setup.folder;
  folderPath.setAttribute('aria-label', setup.folderLabel);

  const status = byId('status');
  const close = byId('close');
  close.textContent = setup.close;
  close.addEventListener('click', () => void launcher.closeExtensionSetup());

  for (const [id, label, action, errorMessage] of [
    ['open-extensions', setup.extensions, launcher.openExtensions, setup.extensionsError],
    ['open-folder', setup.openFolder, launcher.openExtensionFolder, setup.folderError],
  ]) {
    const button = byId(id);
    button.textContent = label;
    button.addEventListener('click', async () => {
      button.disabled = true;
      status.textContent = '';
      try {
        status.textContent = (await action()) || '';
      } catch {
        status.textContent = errorMessage;
      } finally {
        button.disabled = false;
      }
    });
  }
  document.body.hidden = false;
}

void render();
