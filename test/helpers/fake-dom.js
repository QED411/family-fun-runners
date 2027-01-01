// Just enough browser for public/app.js to boot and render in Node.
export function installFakeDom({ url = 'http://localhost/' } = {}) {
  const listeners = {};
  const elements = new Map();
  const appEl = { innerHTML: '' };
  const storage = new Map();
  const fakeWindow = {
    location: new URL(url),
    addEventListener() {},
    open() {},
    scrollTo() {},
    history: { replaceState() {} },
  };
  fakeWindow.self = fakeWindow;
  fakeWindow.top = fakeWindow;
  const define = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  define('window', fakeWindow);
  define('document', {
    documentElement: { setAttribute() {} },
    body: {},
    getElementById: (id) => (id === 'app' ? appEl : elements.get(id) || null),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (type, fn) => {
      listeners[type] = fn;
    },
    createElement: () => ({ click() {}, setAttribute() {}, style: {} }),
  });
  define('navigator', { geolocation: null, clipboard: null, share: null });
  define('localStorage', {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k),
  });
  define('fetch', async () => ({ ok: false, json: async () => ({}) }));
  // Timers must not keep the test process alive.
  const realSetInterval = globalThis.setInterval;
  define('setInterval', (fn, ms) => {
    const t = realSetInterval(fn, ms);
    t.unref?.();
    return t;
  });
  const realSetTimeout = globalThis.setTimeout;
  define('setTimeout', (fn, ms) => {
    const t = realSetTimeout(fn, ms);
    t.unref?.();
    return t;
  });

  async function click(dataset) {
    const btn = { dataset, disabled: false, closest: () => null };
    await listeners.click({ target: { closest: () => btn }, preventDefault() {} });
    await new Promise((r) => realSetTimeout(r, 0));
  }
  async function change(id, value) {
    await listeners.change({ target: { id, value, dataset: {} } });
  }
  return { appEl, listeners, click, change, storage };
}
