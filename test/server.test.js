import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createServer } from '../server.js';

let server;
let port;

before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  port = server.address().port;
});

after(() => new Promise((resolve) => server.close(resolve)));

// Raw request so malformed paths are sent exactly as written (fetch would normalise them).
function get(path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path, method: 'GET' }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('serves the app shell at /', async () => {
  const r = await get('/');
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /text\/html/);
  assert.match(r.body, /<div id="app">/);
});

test('health check responds', async () => {
  const r = await get('/healthz');
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { status: 'ok' });
});

test('serves JS modules with the right type and nosniff', async () => {
  const r = await get('/workouts.js');
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /text\/javascript/);
  assert.equal(r.headers['x-content-type-options'], 'nosniff');
});

test('malformed URL returns 400 and the server keeps running (regression: used to crash)', async () => {
  const bad = await get('/%E0%A4%A');
  assert.equal(bad.status, 400);
  const after = await get('/healthz');
  assert.equal(after.status, 200);
});

test('path traversal never serves files outside public/', async () => {
  for (const p of ['/../server.js', '/%2e%2e/server.js', '/..%2fserver.js', '/%2e%2e%2fpackage.json']) {
    const r = await get(p);
    assert.ok(!r.body.includes('createServer'), `${p} leaked server.js`);
    assert.ok(!r.body.includes('"scripts"'), `${p} leaked package.json`);
  }
});

test('missing file with an extension is a 404, not the app shell', async () => {
  const r = await get('/does-not-exist.js');
  assert.equal(r.status, 404);
});

test('app routes without an extension still get the app shell', async () => {
  const r = await get('/family');
  assert.equal(r.status, 200);
  assert.match(r.body, /<div id="app">/);
});

test('local Firebase config: 404 with JSON when the file is absent (client then reports it)', async () => {
  const r = await get('/firebase-applet-config.json');
  if (r.status === 200) {
    assert.doesNotThrow(() => JSON.parse(r.body));
  } else {
    assert.equal(r.status, 404);
    assert.match(r.headers['content-type'], /application\/json/);
  }
});
