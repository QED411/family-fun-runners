// Finds the Firebase web config for whichever place the app is served from.
// 1. Firebase Hosting serves the project's config automatically at /__/firebase/init.json,
//    so no config (or API key) has to live in the repository.
// 2. Local development (`npm start`) falls back to /firebase-applet-config.json, a file
//    you create yourself next to server.js (it is git-ignored).

export const CONFIG_URLS = ['/__/firebase/init.json', '/firebase-applet-config.json'];

const REQUIRED_KEYS = ['apiKey', 'authDomain', 'projectId', 'appId'];

export function isUsableConfig(cfg) {
  return Boolean(cfg) && typeof cfg === 'object' && REQUIRED_KEYS.every((k) => typeof cfg[k] === 'string' && cfg[k].length > 0);
}

export async function loadFirebaseConfig(fetchFn = fetch, urls = CONFIG_URLS) {
  for (const url of urls) {
    try {
      const resp = await fetchFn(url, { cache: 'no-store' });
      if (!resp.ok) continue;
      const cfg = await resp.json();
      if (isUsableConfig(cfg)) return cfg;
    } catch {
      // try the next source
    }
  }
  throw new Error('Could not load Firebase configuration.');
}

// Firestore database to use: a named one if the config says so, otherwise the project's default.
export function firestoreDatabaseIdFor(cfg) {
  const id = cfg?.firestoreDatabaseId;
  return typeof id === 'string' && id.trim() ? id.trim() : '(default)';
}
