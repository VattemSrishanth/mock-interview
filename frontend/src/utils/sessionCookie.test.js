import test from 'node:test';
import assert from 'node:assert/strict';
import { getSessionCookie, setSessionCookie, deleteSessionCookie } from './sessionCookie.js';

function withMockBrowser({ cookie = '', protocol = 'http:' } = {}, fn) {
  const prevDocument = globalThis.document;
  const prevWindow = globalThis.window;
  const writes = [];
  let cookieJar = cookie;

  globalThis.document = {
    get cookie() {
      return cookieJar;
    },
    set cookie(val) {
      writes.push(val);
      const [pair] = val.split(';');
      const eqIdx = pair.indexOf('=');
      if (eqIdx === -1) return;
      const key = pair.slice(0, eqIdx);
      const rest = pair.slice(eqIdx + 1);
      const map = new Map(
        (cookieJar ? cookieJar.split('; ') : [])
          .filter(Boolean)
          .map((item) => {
            const idx = item.indexOf('=');
            return [item.slice(0, idx), item.slice(idx + 1)];
          })
      );
      if (val.includes('Max-Age=0')) {
        map.delete(key);
      } else {
        map.set(key, rest);
      }
      cookieJar = Array.from(map.entries())
        .map(([k, v]) => `${k}=${v}`)
        .join('; ');
    },
  };
  globalThis.window = { location: { protocol } };

  try {
    return fn({ writes, readJar: () => cookieJar });
  } finally {
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;

    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
  }
}

test('getSessionCookie safely returns null when document is unavailable or name is falsy', () => {
  assert.equal(getSessionCookie('draft_key'), null);
  withMockBrowser({ cookie: 'draft=1' }, () => {
    assert.equal(getSessionCookie(''), null);
    assert.equal(getSessionCookie(null), null);
  });
});

test('setSessionCookie and getSessionCookie round-trip JSON values and honor https Secure flag', () => {
  withMockBrowser({ protocol: 'https:' }, ({ writes }) => {
    const ok = setSessionCookie('reg_draft', { name: 'Srishanth', role: 'AI/ML' });
    assert.equal(ok, true);
    assert.ok(writes[0].includes('SameSite=Lax; Secure'));
    assert.deepEqual(getSessionCookie('reg_draft'), { name: 'Srishanth', role: 'AI/ML' });
  });
});

test('setSessionCookie rejects oversized payloads above 3800 encoded bytes', () => {
  withMockBrowser({}, ({ writes }) => {
    const ok = setSessionCookie('big_draft', { text: 'a'.repeat(4000) });
    assert.equal(ok, false);
    assert.equal(writes.length, 0);
  });
});

test('getSessionCookie ignores malformed cookie JSON without throwing', () => {
  withMockBrowser({ cookie: 'broken=%7Bbad-json' }, () => {
    assert.equal(getSessionCookie('broken'), null);
  });
});

test('deleteSessionCookie expires the targeted cookie with Max-Age=0', () => {
  withMockBrowser({}, ({ writes }) => {
    setSessionCookie('temp_draft', { step: 2 });
    assert.deepEqual(getSessionCookie('temp_draft'), { step: 2 });
    deleteSessionCookie('temp_draft');
    assert.ok(writes[1].includes('Max-Age=0'));
    assert.equal(getSessionCookie('temp_draft'), null);
  });
});
