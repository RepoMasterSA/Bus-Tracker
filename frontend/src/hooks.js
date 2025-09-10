export function getQueryParam(name, defaultValue) {
  try {
    const url = new URL(window.location.href);
    const v = url.searchParams.get(name);
    return v === null ? defaultValue : v;
  } catch {
    return defaultValue;
  }
}

export function storageGet(key, defaultValue) {
  try {
    const v = localStorage.getItem(key);
    if (v === null || v === undefined) return defaultValue;
    return v;
  } catch {
    return defaultValue;
  }
}

export function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore storage errors (private mode, etc.)
  }
}


