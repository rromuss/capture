// Durable recording storage in IndexedDB.
//
// MediaRecorder chunks are streamed here as they arrive so a long session
// survives in-memory/disk blob eviction (the usual cause of NotReadableError on
// export) and even a tab crash. No app-module imports → no circular deps.
//
// Schema (db "capture-db", v1):
//   chunks     : autoIncrement key; { sourceId, segment, data: Blob }
//                index "bySource" on sourceId  (insertion order = capture order)
//   recordings : keyPath sourceId; metadata for export + crash recovery
//
// NOTE ON KEYS: the `sourceId` slot holds a TAKE key ("vid-abc#3"), not a bare
// source id. Each Start allocates a new take, so a take's data is isolated from
// every earlier take of the same source. That is what lets Start begin capturing
// instantly (the old take is purged lazily in the background) and makes it
// impossible for a straggling write from the previous take to land inside the
// new one. Keys are opaque strings, so rows written by older versions (bare
// source ids) still read back fine — no migration needed.

const DB_NAME = 'capture-db';
const DB_VERSION = 2;

let dbPromise = null;

export function idbAvailable() {
  return typeof indexedDB !== 'undefined';
}

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!idbAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('chunks')) {
        const chunks = db.createObjectStore('chunks', { keyPath: 'id', autoIncrement: true });
        chunks.createIndex('bySource', 'sourceId', { unique: false });
      }
      if (!db.objectStoreNames.contains('recordings')) {
        db.createObjectStore('recordings', { keyPath: 'sourceId' });
      }
      if (!db.objectStoreNames.contains('kv')) {
        db.createObjectStore('kv'); // out-of-line keys (e.g. download dir handle)
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  }).catch((e) => {
    dbPromise = null; // allow retry
    throw e;
  });
  return dbPromise;
}

function tx(db, stores, mode) {
  return db.transaction(stores, mode);
}

function reqDone(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function txDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error('tx aborted'));
  });
}

/** Append one captured chunk. Rejects on quota/IDB failure (caller handles). */
export async function addChunk(sourceId, segment, blob) {
  const db = await openDB();
  const t = tx(db, 'chunks', 'readwrite');
  t.objectStore('chunks').add({ sourceId, segment, data: blob });
  await txDone(t);
}

/** Upsert a recording's metadata. */
export async function putMeta(meta) {
  const db = await openDB();
  const t = tx(db, 'recordings', 'readwrite');
  t.objectStore('recordings').put({ ...meta, updatedAt: Date.now() });
  await txDone(t);
}

export async function getMeta(sourceId) {
  const db = await openDB();
  return reqDone(tx(db, 'recordings', 'readonly').objectStore('recordings').get(sourceId));
}

export async function listRecordings() {
  const db = await openDB();
  return reqDone(tx(db, 'recordings', 'readonly').objectStore('recordings').getAll());
}

/**
 * Read all chunks for a source grouped into ordered segments. Each chunk is
 * accessed in its own try block; an unreadable chunk is skipped and counted, so
 * a single corrupted chunk never fails the whole read.
 * @returns {Promise<{ segments: {seg:number, blobs:Blob[]}[], skipped: number }>}
 *   one entry per segment, sorted by segment number, blobs in capture order
 */
export async function getSegmentsBlobs(sourceId) {
  const db = await openDB();
  const store = tx(db, 'chunks', 'readonly').objectStore('chunks');
  const index = store.index('bySource');
  const segMap = new Map(); // segment -> Blob[]
  let skipped = 0;

  await new Promise((resolve, reject) => {
    const cursorReq = index.openCursor(IDBKeyRange.only(sourceId));
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (!cursor) {
        resolve();
        return;
      }
      try {
        const { segment, data } = cursor.value;
        if (data) {
          if (!segMap.has(segment)) segMap.set(segment, []);
          segMap.get(segment).push(data);
        }
      } catch {
        skipped += 1;
      }
      cursor.continue();
    };
    cursorReq.onerror = () => reject(cursorReq.error);
  });

  const segments = [...segMap.keys()]
    .sort((a, b) => a - b)
    .map((seg) => ({ seg, blobs: segMap.get(seg) }));
  return { segments, skipped };
}

/**
 * Flag a take as abandoned so recovery ignores it and a later session knows to
 * finish purging it. Must land BEFORE the purge starts: if the tab dies
 * mid-purge, the surviving half must not look like recoverable footage.
 */
export async function markDiscarded(sourceId) {
  const db = await openDB();
  const t = tx(db, 'recordings', 'readwrite');
  const store = t.objectStore('recordings');
  const existing = await reqDone(store.get(sourceId));
  store.put({ ...(existing || { sourceId }), discarded: true, updatedAt: Date.now() });
  await txDone(t);
}

/** Delete one batch of a take's chunks. Returns how many rows it removed. */
async function purgeBatch(sourceId, batch) {
  const db = await openDB();
  const t = tx(db, 'chunks', 'readwrite');
  const index = t.objectStore('chunks').index('bySource');
  let removed = 0;
  await new Promise((resolve, reject) => {
    const cursorReq = index.openCursor(IDBKeyRange.only(sourceId));
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (!cursor || removed >= batch) {
        resolve();
        return;
      }
      cursor.delete();
      removed += 1;
      cursor.continue();
    };
    cursorReq.onerror = () => reject(cursorReq.error);
  });
  await txDone(t);
  return removed;
}

/**
 * Delete a take's chunks in committed batches, yielding to the event loop
 * between them. A multi-hour take is tens of thousands of rows holding gigabytes
 * of blobs; deleting them in one transaction blocks every other IDB user
 * (including the chunk writes of a recording that is already running) for as
 * long as it takes. Batching keeps each transaction short so capture never
 * stalls behind housekeeping.
 */
export async function purgeRecording(sourceId, { batch = 250 } = {}) {
  for (;;) {
    const removed = await purgeBatch(sourceId, batch);
    if (removed < batch) break;
    await new Promise((r) => setTimeout(r, 0));
  }
  const db = await openDB();
  const t = tx(db, 'recordings', 'readwrite');
  t.objectStore('recordings').delete(sourceId);
  await txDone(t);
}

/**
 * Finish purging takes abandoned by this or an earlier session (a Start whose
 * background purge never completed, e.g. because the tab was closed).
 */
export async function purgeOrphans() {
  const all = await listRecordings();
  for (const m of all) {
    if (!m || !m.discarded) continue;
    try {
      await purgeRecording(m.sourceId);
    } catch {
      /* try again next session */
    }
  }
}

/* Generic key-value (used for the chosen download directory handle). */
export async function kvGet(key) {
  const db = await openDB();
  return reqDone(tx(db, 'kv', 'readonly').objectStore('kv').get(key));
}
export async function kvPut(key, value) {
  const db = await openDB();
  const t = tx(db, 'kv', 'readwrite');
  t.objectStore('kv').put(value, key);
  await txDone(t);
}
export async function kvDelete(key) {
  const db = await openDB();
  const t = tx(db, 'kv', 'readwrite');
  t.objectStore('kv').delete(key);
  await txDone(t);
}

/** Best-effort storage usage; returns null if unsupported. */
export async function storageEstimate() {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const { usage, quota } = await navigator.storage.estimate();
      return { usage: usage || 0, quota: quota || 0 };
    }
  } catch {
    /* ignore */
  }
  return null;
}
