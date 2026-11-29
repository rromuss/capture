'use strict';

const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const { version: appVersion } = require('../../package.json');

const HOST = '127.0.0.1';
const PORT = 8000;
const CAPTURE_URL = 'http://' + HOST + ':' + PORT + '/app/';
const ASSET_DIRS = new Set(['app', 'src', 'styles', 'vendor', 'media']);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.ico': 'image/x-icon',
  '.map': 'application/json', '.txt': 'text/plain; charset=utf-8',
};

function contentType(filePath) {
  return MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function assetPath(root, target) {
  const decoded = decodeURIComponent(target.split('?', 1)[0]);
  if (!decoded.startsWith('/') || /[\\\0]/.test(decoded)) return null;
  const parts = decoded.slice(1).split('/');
  if (parts.at(-1) === '') parts[parts.length - 1] = 'index.html';
  if (!ASSET_DIRS.has(parts[0]) || parts.some((part) => !part || part.startsWith('.'))) return null;
  return path.join(root, ...parts);
}

async function serve(root, authority, request, response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  if (request.headers.host !== authority) {
    response.writeHead(403).end();
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  if (request.url === '/' || request.url === '/app') {
    response.writeHead(302, { Location: '/app/' }).end();
    return;
  }

  let file;
  try {
    file = assetPath(root, request.url);
  } catch {
    response.writeHead(400).end();
    return;
  }
  try {
    const stats = file && await fs.stat(file);
    if (!stats?.isFile()) {
      response.writeHead(404).end();
      return;
    }
    if (file === path.join(root, 'app', 'index.html')) {
      const html = await fs.readFile(file, 'utf8');
      const page = html.replace('<meta name="capture-version" content="">',
        '<meta name="capture-version" content="' + appVersion + '">');
      response.writeHead(200, { 'Content-Type': contentType(file), 'Content-Length': Buffer.byteLength(page) });
      response.end(request.method === 'GET' ? page : undefined);
      return;
    }
    response.writeHead(200, { 'Content-Type': contentType(file), 'Content-Length': stats.size });
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    const stream = createReadStream(file);
    stream.on('error', () => response.destroy());
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch {
    if (response.headersSent) response.destroy();
    else response.writeHead(404).end();
  }
}

function startLocalServer(root, port = PORT) {
  return new Promise((resolve, reject) => {
    let authority;
    const server = http.createServer((request, response) => {
      void serve(root, authority, request, response);
    });
    server.once('error', reject);
    server.listen(port, HOST, () => {
      authority = HOST + ':' + server.address().port;
      server.removeListener('error', reject);
      resolve(server);
    });
  });
}

function stopLocalServer(server) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => server.closeAllConnections(), 3000);
    server.close(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

module.exports = { CAPTURE_URL, contentType, startLocalServer, stopLocalServer };
