import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, 'public');
const firebaseConfigPath = path.join(__dirname, 'firebase-applet-config.json');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.ics': 'text/calendar; charset=utf-8',
};

export function handleRequest(req, res) {
  let reqPath;
  try {
    const urlObj = new URL(req.url || '/', 'http://localhost');
    reqPath = decodeURIComponent(urlObj.pathname);
  } catch {
    // Malformed URL (e.g. a broken %-escape). Previously this threw and crashed the server.
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }
  if (reqPath.includes('\0')) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  if (reqPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (reqPath === '/firebase-applet-config.json') {
    fs.readFile(firebaseConfigPath, (err, data) => {
      if (err) {
        // No local config file: the client then reports that Firebase isn't configured.
        res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Config unavailable' }));
        return;
      }
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache',
      });
      res.end(data);
    });
    return;
  }

  if (reqPath === '/favicon.ico') {
    fs.readFile(path.join(publicDir, 'icon.svg'), (err, data) => {
      if (err) {
        res.writeHead(204);
        res.end();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' });
      res.end(data);
    });
    return;
  }

  const normalized = path.normalize(reqPath === '/' ? '/index.html' : reqPath);
  const safePath = path.join(publicDir, normalized);
  if (safePath !== publicDir && !safePath.startsWith(publicDir + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(safePath, (statErr, stats) => {
    const found = !statErr && stats.isFile();
    // A missing file with an extension (e.g. /app.jss) is a real 404, not the app shell.
    // Extension-less paths still fall back to index.html so app routes keep working.
    if (!found && path.extname(normalized)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const fileToServe = found ? safePath : path.join(publicDir, 'index.html');
    const ext = path.extname(fileToServe).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(fileToServe, (readErr, data) => {
      if (readErr) {
        console.error('Failed to read static file:', fileToServe, readErr.message);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error');
        return;
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(data);
    });
  });
}

export function createServer() {
  return http.createServer(handleRequest);
}

// Local development server. Production is Firebase Hosting (see firebase.json),
// which serves public/ and the Firebase config at /__/firebase/init.json.
// Only listen when run directly (`node server.js`), so tests can import the handler.
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  createServer().listen(PORT, HOST, () => {
    console.log(`Family Fun Runners listening at http://localhost:${PORT}`);
  });
}
