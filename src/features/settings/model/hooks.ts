import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectSettings, type SettingsRootState } from './settingsSlice';

export const useSettings = () => useSelector((s: SettingsRootState) => selectSettings(s));

/** Applies the chosen theme to <html>; follows the OS preference when the mode is "system". */
export function useApplyTheme() {
  const { theme } = useSettings();
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);
}
