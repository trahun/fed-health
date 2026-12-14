import type { Session } from '@/features/auth';
import { defaultSettings, type SettingsState } from '@/features/settings';

const SESSION_KEY = 'fedhealth.session';
const SETTINGS_KEY = 'fedhealth.settings';

function read<T>(storage: 'sessionStorage' | 'localStorage', key: string): T | null {
  try {
    const raw = globalThis[storage]?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null; // storage unavailable (private mode, SSR, tests) or corrupted
  }
}

function write(storage: 'sessionStorage' | 'localStorage', key: string, value: unknown | null) {
  try {
    if (value === null) globalThis[storage]?.removeItem(key);
    else globalThis[storage]?.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota / availability errors */
  }
}

export const loadSession = () => read<Session>('sessionStorage', SESSION_KEY);
export const saveSession = (session: Session) => write('sessionStorage', SESSION_KEY, session);
export const clearSession = () => write('sessionStorage', SESSION_KEY, null);

export const loadSettings = (): SettingsState | null => {
  const stored = read<Partial<SettingsState>>('localStorage', SETTINGS_KEY);
  return stored ? { ...defaultSettings, ...stored, notify: { ...defaultSettings.notify, ...stored.notify } } : null;
};
export const saveSettings = (settings: SettingsState) => write('localStorage', SETTINGS_KEY, settings);
