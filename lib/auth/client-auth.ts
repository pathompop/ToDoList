export const AUTH_STATE_EVENT = "auth-state-changed";

// Broadcast local auth changes so same-tab components can react immediately.
export function emitAuthStateChanged() {
  window.dispatchEvent(new Event(AUTH_STATE_EVENT));
}

// Subscribe to both cross-tab changes (`storage`) and same-tab custom events.
export function subscribeAuthState(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_STATE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_STATE_EVENT, callback);
  };
}

// Snapshot reader for `useSyncExternalStore`.
export function getIsLoggedInSnapshot() {
  return localStorage.getItem("isLoggedIn") === "true";
}

export type AuthUser = {
  id: number;
  name: string;
  email: string;
};

let cachedUserRaw: string | null = null;
let cachedUserValue: AuthUser | null = null;

// Cached snapshot avoids creating a new object every read and prevents render loops.
export function getUserSnapshot(): AuthUser | null {
  const raw = localStorage.getItem("authUser");
  if (raw === cachedUserRaw) {
    return cachedUserValue;
  }

  cachedUserRaw = raw;

  if (!raw) {
    cachedUserValue = null;
    return cachedUserValue;
  }

  try {
    cachedUserValue = JSON.parse(raw) as AuthUser;
  } catch {
    cachedUserValue = null;
  }

  return cachedUserValue;
}
