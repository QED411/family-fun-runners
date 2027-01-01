import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONFIG_URLS, firestoreDatabaseIdFor, isUsableConfig, loadFirebaseConfig } from '../public/firebase-config.js';

const good = { apiKey: 'k', authDomain: 'x.firebaseapp.com', projectId: 'x', appId: '1:2:web:3' };

function fakeFetch(routes) {
  const calls = [];
  const fn = async (url) => {
    calls.push(url);
    const r = routes[url];
    if (r instanceof Error) throw r;
    if (!r) return { ok: false, json: async () => ({}) };
    return { ok: true, json: async () => r };
  };
  fn.calls = calls;
  return fn;
}

test('uses Firebase Hosting’s built-in config first', async () => {
  const f = fakeFetch({ '/__/firebase/init.json': good, '/firebase-applet-config.json': { ...good, projectId: 'local' } });
  const cfg = await loadFirebaseConfig(f);
  assert.equal(cfg.projectId, 'x');
  assert.deepEqual(f.calls, ['/__/firebase/init.json']);
});

test('falls back to the local config file for `npm start`', async () => {
  const f = fakeFetch({ '/firebase-applet-config.json': { ...good, projectId: 'local' } });
  const cfg = await loadFirebaseConfig(f);
  assert.equal(cfg.projectId, 'local');
  assert.deepEqual(f.calls, CONFIG_URLS);
});

test('skips sources that fail or return an incomplete config', async () => {
  const f = fakeFetch({ '/__/firebase/init.json': new Error('offline'), '/firebase-applet-config.json': { apiKey: 'only' } });
  await assert.rejects(loadFirebaseConfig(f), /Could not load Firebase configuration/);
});

test('isUsableConfig requires the keys Firebase needs', () => {
  assert.equal(isUsableConfig(good), true);
  assert.equal(isUsableConfig({ ...good, appId: '' }), false);
  assert.equal(isUsableConfig(null), false);
});

test('Firestore database: named if configured, otherwise the default', () => {
  assert.equal(firestoreDatabaseIdFor({ firestoreDatabaseId: 'thaker-run-club-db' }), 'thaker-run-club-db');
  assert.equal(firestoreDatabaseIdFor(good), '(default)');
  assert.equal(firestoreDatabaseIdFor({ firestoreDatabaseId: '  ' }), '(default)');
});

test('firebase.json hosts public/ as a single-page app and deploys the security rules', () => {
  const cfg = JSON.parse(fs.readFileSync(new URL('../firebase.json', import.meta.url)));
  assert.equal(cfg.hosting.public, 'public');
  assert.deepEqual(cfg.hosting.rewrites, [{ source: '**', destination: '/index.html' }]);
  assert.equal(cfg.firestore.rules, 'firestore.rules');
  assert.ok(fs.existsSync(new URL('../firestore.rules', import.meta.url)));
  assert.ok(fs.existsSync(new URL('../public/index.html', import.meta.url)));
});

test('no Firebase config or API key is committed in public/', () => {
  for (const f of fs.readdirSync(new URL('../public/', import.meta.url))) {
    const text = fs.readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /AIza[0-9A-Za-z_-]{30,}/, `${f} contains a Google API key`);
  }
});
