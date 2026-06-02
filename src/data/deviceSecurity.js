const PIN_HASH_KEY = 'safechild_pin_hash';

const fallbackHash = (value) => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `fallback-${(hash >>> 0).toString(16)}`;
};

const hashPin = async (pin) => {
  if (!window.crypto?.subtle) return fallbackHash(pin);
  const bytes = new TextEncoder().encode(pin);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

export const hasDevicePin = () => Boolean(localStorage.getItem(PIN_HASH_KEY));

export const saveDevicePin = async (pin) => {
  localStorage.setItem(PIN_HASH_KEY, await hashPin(pin));
};

export const verifyDevicePin = async (pin) => (
  localStorage.getItem(PIN_HASH_KEY) === await hashPin(pin)
);

export const removeDevicePin = () => {
  localStorage.removeItem(PIN_HASH_KEY);
};
