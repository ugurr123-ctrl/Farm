// The account gate sets a scope before mounting App, and unmounts it on sign-out.
// Legacy records are never implicitly attached to a new account.
let accountId: string | null = null;
export function setAccountScope(id: string | null) { accountId = id; }
export const scopedPrefix = (id: string) => `famivelle:account:${id}:`;
function scopedKey(key: string) { return accountId ? scopedPrefix(accountId) + key : key; }
export const appStorage = {
  getItem: (key: string) => localStorage.getItem(scopedKey(key)),
  setItem: (key: string, value: string) => localStorage.setItem(scopedKey(key), value),
  removeItem: (key: string) => localStorage.removeItem(scopedKey(key)),
};
export function eraseAccountStorage(id: string, storage: Storage = localStorage) {
  const keys = Array.from({length: storage.length}, (_, i) => storage.key(i));
  for (const key of keys) if (key?.startsWith(scopedPrefix(id))) storage.removeItem(key);
}
