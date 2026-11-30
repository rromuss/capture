'use strict';

const { execFile } = require('node:child_process');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { promisify } = require('node:util');
const { setTimeout: delay } = require('node:timers/promises');
const { CAPTURE_URL } = require('./local-server');

const exec = promisify(execFile);
const script = readFileSync(path.join(__dirname, 'chrome.applescript'), 'utf8');

async function runChrome(action, tabId) {
  const { stdout } = await exec('/usr/bin/osascript', ['-e', script, action, CAPTURE_URL, tabId || 'none'], {
    timeout: action === 'open' || action === 'extensions' ? 120000 : 5000,
    maxBuffer: 16384,
  });
  return stdout.trim();
}

async function openCaptureTab(previousId) {
  const tabId = await runChrome('open', previousId);
  if (!tabId || tabId === 'gone') throw new Error('Chrome tab unavailable');
  return tabId;
}

async function openChromeExtensions(recorderTabId) {
  const tabId = await runChrome('extensions', recorderTabId);
  if (!tabId || tabId === 'gone') throw new Error('Chrome extensions tab unavailable');
}

async function closeCaptureTab(tabId) {
  if (!tabId) return true;
  let result;
  try {
    result = await runChrome('close', tabId);
  } catch (error) {
    if (!error.killed && !String(error.stderr || '').includes('(-1712)')) throw error;
  }
  if (result === 'gone') return true;
  const deadline = Date.now() + 12000;
  do {
    try {
      if (await runChrome('present', tabId) === 'gone') return true;
    } catch (error) {
      if (!error.killed && !String(error.stderr || '').includes('(-1712)')) throw error;
    }
    await delay(350);
  } while (Date.now() < deadline);
  return false;
}

module.exports = { openCaptureTab, closeCaptureTab, openChromeExtensions };
