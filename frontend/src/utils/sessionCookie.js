/**
 * Browser session-cookie storage helpers for transient UI form drafts.
 * Omitting Expires and Max-Age guarantees the browser discards the cookie
 * once the browser session ends, preventing stale multi-day persistence.
 */

const MAX_COOKIE_VALUE_BYTES = 3800;

export function getSessionCookie(name) {
  if (typeof document === 'undefined' || !name) return null;
  try {
    const prefix = `${encodeURIComponent(name)}=`;
    const cookies = document.cookie ? document.cookie.split('; ') : [];
    for (const entry of cookies) {
      if (entry.startsWith(prefix)) {
        const raw = entry.slice(prefix.length);
        return JSON.parse(decodeURIComponent(raw));
      }
    }
  } catch (e) {
    // Ignore malformed cookie JSON
  }
  return null;
}

export function setSessionCookie(name, value) {
  if (typeof document === 'undefined' || !name) return false;
  try {
    const encodedValue = encodeURIComponent(JSON.stringify(value));
    if (encodedValue.length > MAX_COOKIE_VALUE_BYTES) {
      return false;
    }
    const isSecure = typeof window !== 'undefined' && window.location?.protocol === 'https:';
    const secureAttr = isSecure ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(name)}=${encodedValue}; path=/; SameSite=Lax${secureAttr}`;
    return true;
  } catch (e) {
    return false;
  }
}

export function deleteSessionCookie(name) {
  if (typeof document === 'undefined' || !name) return;
  try {
    const isSecure = typeof window !== 'undefined' && window.location?.protocol === 'https:';
    const secureAttr = isSecure ? '; Secure' : '';
    document.cookie = `${encodeURIComponent(name)}=; path=/; Max-Age=0; SameSite=Lax${secureAttr}`;
  } catch (e) {
    // Ignore cookie deletion errors
  }
}
