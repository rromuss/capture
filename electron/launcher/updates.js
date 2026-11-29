'use strict';

const REPOSITORY = 'rromuss/capture';
const RELEASE_API = 'https://api.github.com/repos/' + REPOSITORY + '/releases/latest';
const RELEASE_DOWNLOAD = 'https://github.com/' + REPOSITORY + '/releases/download/';
const ASSETS = { arm64: 'Capture-mac-arm64.dmg', x64: 'Capture-mac-x64.dmg' };
const VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function parseVersion(version) {
  const match = typeof version === 'string' && VERSION.exec(version);
  if (!match) throw new Error('Invalid Capture version');
  const components = match.slice(1).map(Number);
  if (!components.every(Number.isSafeInteger)) throw new Error('Invalid Capture version');
  return components;
}

function compareVersions(left, right) {
  for (let i = 0; i < left.length; i += 1) {
    if (left[i] !== right[i]) return left[i] - right[i];
  }
  return 0;
}

function macArchitecture(processArchitecture, runningUnderTranslation) {
  return processArchitecture === 'arm64' || runningUnderTranslation ? 'arm64' : 'x64';
}

async function checkForUpdates(installedVersion, architecture, fetchRelease = fetch) {
  const installed = parseVersion(installedVersion);
  const response = await fetchRelease(RELEASE_API, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Capture/' + installedVersion,
    },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 404) return { status: 'noRelease' };
  if (!response.ok) throw new Error('Release check failed');

  const release = await response.json();
  if (typeof release?.tag_name !== 'string' || !release.tag_name.startsWith('v') ||
      release.prerelease !== false || release.draft !== false) {
    throw new Error('Invalid Capture release');
  }
  const version = release.tag_name.slice(1);
  if (compareVersions(parseVersion(version), installed) <= 0) {
    return { status: 'current' };
  }

  const assetName = ASSETS[architecture];
  const downloadUrl = RELEASE_DOWNLOAD + release.tag_name + '/' + assetName;
  const asset = Array.isArray(release.assets) && release.assets.find(item =>
    item?.name === assetName && item.state === 'uploaded' && item.browser_download_url === downloadUrl
  );
  return {
    status: asset ? 'available' : 'missingAsset',
    version,
    notes: typeof release.body === 'string' ? release.body.trim() : '',
    downloadUrl: asset ? downloadUrl : null,
  };
}

module.exports = { checkForUpdates, macArchitecture };
