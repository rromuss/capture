'use strict';

const {
  app, BrowserWindow, clipboard, dialog, ipcMain, Menu, nativeImage, net, screen, shell, Tray,
} = require('electron');
const path = require('node:path');
const { CAPTURE_URL, startLocalServer, stopLocalServer } = require('./local-server');
const { openCaptureTab, closeCaptureTab, openChromeExtensions } = require('./chrome');
const { prepareExtension } = require('./extension-files');
const { checkForUpdates, macArchitecture } = require('./updates');

const WIDTH = 300;
const HEIGHT = 166;
const MESSAGE_HEIGHT = 45;
const RELEASE_HEIGHT = 340;
const CHANNEL = 'capture:launcher:';

const COPY = {
  ru: {
    running: 'Локальный сервер запущен',
    starting: 'Запускается локальный сервер…',
    failed: 'Локальный сервер не запущен',
    occupied: 'Порт 8000 занят. Освободи его и повтори запуск.',
    startFailed: 'Не удалось запустить сервер. Попробуй ещё раз.',
    pending: 'Ожидание закрытия вкладки в Chrome…',
    stillOpen: 'Вкладка ещё открыта. Заверши запись или экспорт и повтори попытку.',
    open: 'Открыть',
    openCapture: 'Открыть Capture',
    finish: 'Завершить',
    retry: 'Повторить',
    quit: 'Выйти из Capture',
    edit: 'Правка',
    extension: 'Расширение Chrome',
    extensionSteps: [
      'Открой страницу расширений Chrome.',
      'Включи «Режим разработчика».',
      'Нажми «Загрузить распакованное расширение».',
      'Скопируй путь ниже. В окне выбора нажми ⌘⇧G, вставь путь и выбери папку.',
    ],
    extensionPath: 'Путь к папке расширения',
    openExtensions: 'Открыть расширения',
    openFolder: 'Открыть папку',
    folderError: 'Не удалось открыть папку расширения.',
    extensionPageError: 'Не удалось открыть страницу. Введи chrome://extensions/ в адресной строке Chrome.',
    extensionCopyError: 'Не удалось подготовить папку расширения.',
    extensionCopyHelp: 'Проверь доступ к папке и повтори попытку.',
    extensionConflict: 'В этой папке есть сторонние или изменённые файлы. Перемести папку и повтори попытку.',
    close: 'Закрыть',
    cancel: 'Отмена',
    copyAddress: 'Скопировать адрес',
    cannotOpen: 'Не удалось открыть Capture в Google Chrome.',
    chromeHelp: 'Проверь, что установлен Google Chrome, и повтори открытие из меню Capture.',
    automationHelp: 'Разреши Capture управлять Google Chrome в разделе «Конфиденциальность и безопасность → Автоматизация» настроек macOS.',
    manualClose: 'Закрой вкладку Capture вручную.',
    manualDetail: 'Заверши запись и экспорт в Chrome, затем подтверди остановку сервера.',
    stopServer: 'Остановить сервер',
    updates: {
      check: 'Проверить обновления',
      checking: 'Проверяю обновления…',
      current: 'Установленная версия актуальна.',
      noRelease: 'Стабильных выпусков пока нет.',
      error: 'Не удалось проверить обновления. Попробуй ещё раз.',
      version: 'Версия',
      available: 'Доступна версия',
      platform: 'Для',
      notes: 'Изменения в выпуске',
      noNotes: 'Изменения в выпуске не описаны.',
      missingAsset: 'В релизе пока нет DMG для этого Mac.',
      downloadError: 'Не удалось открыть ссылку. Попробуй ещё раз.',
      back: 'Назад',
      download: 'Скачать DMG',
    },
  },
  en: {
    running: 'Local server is running',
    starting: 'Starting the local server…',
    failed: 'Local server is stopped',
    occupied: 'Port 8000 is in use. Free the port and retry.',
    startFailed: 'The server could not start. Try again.',
    pending: 'Waiting for the Chrome tab to close…',
    stillOpen: 'The tab is still open. Finish recording or exporting and try again.',
    open: 'Open',
    openCapture: 'Open Capture',
    finish: 'Finish',
    retry: 'Retry',
    quit: 'Quit Capture',
    edit: 'Edit',
    extension: 'Chrome Extension',
    extensionSteps: [
      'Open the Chrome extensions page.',
      'Turn on Developer mode.',
      'Click Load unpacked.',
      'Copy the path below. In the folder picker, press ⌘⇧G, paste it, and select the folder.',
    ],
    extensionPath: 'Extension folder path',
    openExtensions: 'Open Extensions',
    openFolder: 'Open Folder',
    folderError: 'Could not open the extension folder.',
    extensionPageError: 'Could not open the page. Enter chrome://extensions/ in the Chrome address bar.',
    extensionCopyError: 'Could not prepare the extension folder.',
    extensionCopyHelp: 'Check access to the folder and try again.',
    extensionConflict: 'This folder has custom or modified files. Move the folder and try again.',
    close: 'Close',
    cancel: 'Cancel',
    copyAddress: 'Copy Address',
    cannotOpen: 'Could not open Capture in Google Chrome.',
    chromeHelp: 'Check that Google Chrome is installed and try again from the Capture menu.',
    automationHelp: 'Allow Capture to control Google Chrome in System Settings → Privacy & Security → Automation.',
    manualClose: 'Close the Capture tab manually.',
    manualDetail: 'Finish recording and exporting in Chrome, then confirm that the server can stop.',
    stopServer: 'Stop Server',
    updates: {
      check: 'Check for Updates',
      checking: 'Checking for updates…',
      current: 'Your installed version is up to date.',
      noRelease: 'There are no stable releases yet.',
      error: 'Could not check for updates. Try again.',
      version: 'Version',
      available: 'Available version',
      platform: 'For',
      notes: 'What’s new',
      noNotes: 'This release has no notes.',
      missingAsset: 'This release does not contain a DMG for this Mac yet.',
      downloadError: 'Could not open the download. Try again.',
      back: 'Back',
      download: 'Download DMG',
    },
  },
};

function wasDenied(error) {
  return String(error.stderr || '').includes('(-1743)');
}

function startLauncher(root) {
  if (!app.requestSingleInstanceLock()) {
    app.quit();
    return;
  }

  const chromeFolder = path.join(process.resourcesPath, 'chrome-extension');
  let lang;
  let tray;
  let popup;
  let extensionSetup;
  let preparingExtension = false;
  let server;
  let tabId;
  let chromeFailed = false;
  let operation = null;
  let phase = 'starting';
  let detail = '';
  let readyToQuit = false;
  let update = { status: 'idle' };
  let downloadBusy = false;
  let downloadFailed = false;

  function state() {
    const copy = COPY[lang].updates;
    return {
      lang,
      phase,
      busy: operation !== null,
      status: COPY[lang][phase],
      detail: operation === 'finishing' ? COPY[lang].pending : detail,
      open: COPY[lang].open,
      finish: COPY[lang].finish,
      retry: COPY[lang].retry,
      version: copy.version + ' ' + app.getVersion(),
      update: {
        checking: update.status === 'checking',
        label: copy.check,
        message: copy[update.status] || '',
        release: update.version ? {
          title: copy.available + ' ' + update.version,
          platform: copy.platform + ' ' + (update.architecture === 'arm64' ? 'Apple Silicon' : 'Intel'),
          notesLabel: copy.notes,
          notes: update.notes || copy.noNotes,
          download: copy.download,
          back: copy.back,
          canDownload: Boolean(update.downloadUrl),
          busy: downloadBusy,
          message: downloadFailed ? copy.downloadError : update.status === 'missingAsset' ? copy.missingAsset : '',
        } : null,
      },
    };
  }

  function render() {
    if (!popup || popup.isDestroyed()) return;
    const snapshot = state();
    const height = snapshot.update.release ? RELEASE_HEIGHT : HEIGHT +
      (snapshot.detail ? MESSAGE_HEIGHT : 0) + (snapshot.update.message ? MESSAGE_HEIGHT : 0);
    if (popup.getSize()[1] !== height) {
      popup.setSize(WIDTH, height);
      if (popup.isVisible()) positionPopup();
    }
    popup.webContents.send(CHANNEL + 'state', snapshot);
  }

  async function checkUpdates() {
    if (update.status === 'checking') return;
    update = { status: 'checking' };
    downloadFailed = false;
    render();
    const architecture = macArchitecture(process.arch, app.runningUnderARM64Translation);
    try {
      const result = await checkForUpdates(app.getVersion(), architecture, (url, options) => net.fetch(url, options));
      update = { ...result, architecture };
    } catch {
      update = { status: 'error' };
    }
    render();
  }

  async function downloadUpdate() {
    if (!update.downloadUrl || downloadBusy) return;
    downloadBusy = true;
    downloadFailed = false;
    render();
    const release = update;
    try {
      await shell.openExternal(release.downloadUrl);
    } catch {
      if (update === release) downloadFailed = true;
    } finally {
      downloadBusy = false;
      render();
    }
  }

  async function open() {
    if (!server || operation) return;
    const copy = COPY[lang];
    operation = 'opening';
    detail = '';
    popup.hide();
    render();
    try {
      tabId = await openCaptureTab(tabId);
      chromeFailed = false;
    } catch (error) {
      chromeFailed = true;
      detail = copy.cannotOpen;
      const response = await dialog.showMessageBox({
        type: 'warning', title: 'Capture', message: copy.cannotOpen,
        detail: wasDenied(error) ? copy.automationHelp : copy.chromeHelp,
        buttons: [copy.copyAddress, copy.close], cancelId: 1,
      });
      if (response.response === 0) clipboard.writeText(CAPTURE_URL);
    } finally {
      operation = null;
      render();
    }
  }

  async function start() {
    if (server || operation) return;
    operation = 'starting';
    phase = 'starting';
    detail = '';
    render();
    try {
      server = await startLocalServer(root);
      phase = 'running';
    } catch (error) {
      phase = 'failed';
      detail = error.code === 'EADDRINUSE' ? COPY[lang].occupied : COPY[lang].startFailed;
    } finally {
      operation = null;
      render();
    }
    if (server) await open();
  }

  async function confirmManualClose() {
    const copy = COPY[lang];
    const response = await dialog.showMessageBox({
      type: 'warning', title: 'Capture', message: copy.manualClose, detail: copy.manualDetail,
      buttons: [copy.cancel, copy.stopServer], defaultId: 0, cancelId: 0,
    });
    return response.response === 1;
  }

  async function finish() {
    if (operation) return;
    operation = 'finishing';
    detail = '';
    render();
    try {
      if (server) {
        popup.hide();
        let closed;
        try {
          closed = chromeFailed && !tabId ? await confirmManualClose() : await closeCaptureTab(tabId);
        } catch {
          closed = await confirmManualClose();
        }
        if (!closed) {
          detail = COPY[lang].stillOpen;
          return;
        }
        await stopLocalServer(server);
        server = undefined;
      }
      readyToQuit = true;
      app.quit();
    } finally {
      operation = null;
      render();
    }
  }

  function displayPath(folder) {
    const homeDirectory = app.getPath('home');
    return folder.startsWith(homeDirectory + path.sep) ? '~' + folder.slice(homeDirectory.length) : folder;
  }

  async function showExtensionSetup(folder) {
    const win = new BrowserWindow({
      width: 520, height: 328, useContentSize: true, show: false,
      resizable: false, minimizable: false, maximizable: false, fullscreenable: false,
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
    });
    extensionSetup = { win, folder };
    win.on('closed', () => { extensionSetup = undefined; });
    win.webContents.on('will-navigate', (event) => event.preventDefault());
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('before-input-event', (event, input) => {
      if (input.type === 'keyDown' && input.key === 'Escape') {
        event.preventDefault();
        win.close();
      }
    });
    try {
      await win.loadFile(path.join(__dirname, 'extension-setup.html'));
      if (!win.isDestroyed()) win.show();
    } catch (error) {
      if (!win.isDestroyed()) win.destroy();
      throw error;
    }
  }

  ipcMain.handle(CHANNEL + 'extension:get', (event) => {
    if (event.sender !== extensionSetup?.win.webContents) return;
    const copy = COPY[lang];
    return {
      lang, title: copy.extension, steps: copy.extensionSteps,
      folder: displayPath(extensionSetup.folder), folderLabel: copy.extensionPath,
      close: copy.close, extensions: copy.openExtensions, openFolder: copy.openFolder,
      extensionsError: copy.extensionPageError, folderError: copy.folderError,
    };
  });

  ipcMain.handle(CHANNEL + 'extension:action', async (event, action) => {
    const setup = extensionSetup;
    if (event.sender !== setup?.win.webContents) return;
    const copy = COPY[lang];
    if (action === 'close') setup.win.close();
    if (action === 'extensions') {
      try {
        await openChromeExtensions(tabId);
      } catch {
        return copy.extensionPageError;
      }
    }
    if (action === 'folder') {
      try {
        if (await shell.openPath(setup.folder)) return copy.folderError;
      } catch {
        return copy.folderError;
      }
    }
  });

  async function setupExtension() {
    if (extensionSetup) {
      extensionSetup.win.focus();
      return;
    }
    if (preparingExtension) return;
    preparingExtension = true;
    const copy = COPY[lang];
    const destination = path.join(app.getPath('appData'), 'Capture', 'chrome-extension');
    let retry = false;
    try {
      const folder = await prepareExtension(chromeFolder, destination);
      await showExtensionSetup(folder);
    } catch (error) {
      const hasConflict = error.code === 'EXTENSION_FOLDER_CONFLICT';
      const response = await dialog.showMessageBox({
        type: 'warning', title: 'Capture', message: copy.extensionCopyError,
        detail: (hasConflict ? copy.extensionConflict : copy.extensionCopyHelp) + '\n\n' +
          displayPath(hasConflict ? error.path : destination),
        buttons: [copy.retry, copy.close], cancelId: 1,
      });
      retry = response.response === 0;
    } finally {
      preparingExtension = false;
    }
    if (retry) void setupExtension();
  }

  function positionPopup() {
    const icon = tray.getBounds();
    const area = screen.getDisplayMatching(icon).workArea;
    const [width, height] = popup.getSize();
    const left = Math.round(icon.x + (icon.width - width) / 2);
    const top = Math.round(icon.y + icon.height + 4);
    popup.setPosition(
      Math.max(area.x, Math.min(left, area.x + area.width - width)),
      Math.max(area.y, Math.min(top, area.y + area.height - height)),
    );
  }

  function showPopup() {
    positionPopup();
    popup.show();
  }

  function createPopup() {
    const win = new BrowserWindow({
      width: WIDTH, height: HEIGHT, show: false, frame: false, resizable: false,
      movable: false, skipTaskbar: true, acceptFirstMouse: true,
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
    });
    win.on('blur', () => win.hide());
    win.webContents.on('will-navigate', (event) => event.preventDefault());
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('before-input-event', (event, input) => {
      if (input.type === 'keyDown' && input.key === 'Escape') win.hide();
    });
    ipcMain.handle(CHANNEL + 'get', (event) => {
      if (event.sender === win.webContents) return state();
    });
    ipcMain.handle(CHANNEL + 'action', async (event, action) => {
      if (event.sender !== win.webContents) return;
      if (action === 'open') await open();
      if (action === 'retry') await start();
      if (action === 'finish') await finish();
      if (action === 'check-updates') await checkUpdates();
      if (action === 'download-update') await downloadUpdate();
      if (action === 'back' && update.version) {
        update = { status: 'idle' };
        downloadFailed = false;
        render();
      }
    });
    win.loadFile(path.join(__dirname, 'popover.html'));
    return win;
  }

  app.on('before-quit', (event) => {
    if (readyToQuit) return;
    event.preventDefault();
    void finish();
  });
  app.on('second-instance', () => {
    if (server) void open();
  });

  app.whenReady().then(() => {
    lang = app.getLocale().toLowerCase().startsWith('ru') ? 'ru' : 'en';
    const copy = COPY[lang];
    popup = createPopup();
    tray = new Tray(nativeImage.createFromPath(path.join(process.resourcesPath, 'capture-icon.png')).resize({ width: 18, height: 18 }));
    tray.setToolTip('Capture');
    tray.on('click', () => {
      if (popup.isVisible()) popup.hide();
      else showPopup();
    });
    const openOrStart = () => { if (server) void open(); else void start(); };
    app.dock.setMenu(Menu.buildFromTemplate([
      { label: copy.openCapture, click: openOrStart },
      { label: copy.extension, click: () => void setupExtension() },
    ]));
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: 'Capture', submenu: [
        { label: copy.openCapture, click: openOrStart },
        { label: copy.extension, click: () => void setupExtension() },
        { type: 'separator' },
        { label: copy.quit, role: 'quit' },
      ] },
      { label: copy.edit, role: 'editMenu' },
    ]));
    void start();
  });
}

module.exports = { startLauncher };
