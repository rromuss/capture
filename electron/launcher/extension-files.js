'use strict';

const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

const RECEIPT = '.capture-copy.sha256';

function conflict(folder) {
  return Object.assign(new Error('Existing extension folder belongs to the user or has changed'), {
    code: 'EXTENSION_FOLDER_CONFLICT', path: folder,
  });
}

async function statIfPresent(file) {
  try {
    return await fs.lstat(file);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

async function contentsDigest(folder) {
  const hash = createHash('sha256');
  async function visit(parent, prefix) {
    for (const name of (await fs.readdir(parent)).sort()) {
      if (name === '.DS_Store' || (!prefix && name === RECEIPT)) continue;
      const file = path.join(parent, name);
      const relative = prefix + name;
      const stat = await fs.lstat(file);
      if (stat.isDirectory()) {
        hash.update(JSON.stringify([relative, 'directory']));
        await visit(file, relative + '/');
      } else if (stat.isFile()) {
        hash.update(JSON.stringify([relative, createHash('sha256').update(await fs.readFile(file)).digest('hex')]));
      } else {
        throw conflict(folder);
      }
    }
  }
  await visit(folder, '');
  return hash.digest('hex');
}

async function managedDigest(folder) {
  const stat = await statIfPresent(folder);
  if (!stat) return null;
  if (!stat.isDirectory()) throw conflict(folder);
  const receipt = path.join(folder, RECEIPT);
  if (!(await statIfPresent(receipt))?.isFile()) throw conflict(folder);
  const expected = (await fs.readFile(receipt, 'utf8')).trim();
  if (await contentsDigest(folder) !== expected) throw conflict(folder);
  return expected;
}

async function removeTemporaryCopy(folder) {
  // A leftover backup is checked when setup is opened again.
  await fs.rm(folder, { recursive: true, force: true }).catch(() => {});
}

async function prepareExtension(bundled, destination) {
  if (!(await fs.lstat(path.join(bundled, 'manifest.json'))).isFile()) {
    throw new Error('Missing extension manifest');
  }
  const bundledDigest = await contentsDigest(bundled);
  const parent = path.dirname(destination);
  await fs.mkdir(parent, { recursive: true });
  const backup = path.join(parent, '.chrome-extension-previous');
  let currentDigest = await managedDigest(destination);
  const backupDigest = await managedDigest(backup);
  if (backupDigest) {
    if (currentDigest) {
      await fs.rm(backup, { recursive: true });
    } else {
      await fs.rename(backup, destination);
      currentDigest = backupDigest;
    }
  }
  if (currentDigest === bundledDigest) return destination;

  const staging = await fs.mkdtemp(path.join(parent, '.chrome-extension-'));
  const prepared = path.join(staging, 'chrome-extension');
  try {
    await fs.cp(bundled, prepared, {
      recursive: true, force: false, errorOnExist: true,
      filter: (file) => path.basename(file) !== '.DS_Store' && file !== path.join(bundled, RECEIPT),
    });
    if (await contentsDigest(prepared) !== bundledDigest) throw new Error('Extension copy is incomplete');
    await fs.writeFile(path.join(prepared, RECEIPT), bundledDigest, { flag: 'wx' });

    if (await managedDigest(destination) !== currentDigest) throw conflict(destination);
    if (currentDigest) await fs.rename(destination, backup);
    try {
      if (await statIfPresent(destination)) throw conflict(destination);
      await fs.rename(prepared, destination);
    } catch (error) {
      if (currentDigest && !(await statIfPresent(destination))) {
        await fs.rename(backup, destination).catch(() => {});
      }
      throw error;
    }
    if (currentDigest) await removeTemporaryCopy(backup);
    return destination;
  } finally {
    await removeTemporaryCopy(staging);
  }
}

module.exports = { prepareExtension };
