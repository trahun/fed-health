import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface SettingsState {
  theme: ThemeMode;
  notify: { experiments: boolean; nodes: boolean };
  /** Developer switch: makes the mock API fail randomly so error handling can be demonstrated. */
  simulateFailures: boolean;
}

export const defaultSettings: SettingsState = { theme: 'system', notify: { experiments: true, nodes: true }, simulateFailures: false };

const slice = createSlice({
  name: 'settings',
  initialState: defaultSettings,
  reducers: {
    hydrated: (_state, action: PayloadAction<SettingsState>) => action.payload,
    themeChanged(state, action: PayloadAction<ThemeMode>) { state.theme = action.payload; },
    notifyChanged(state, action: PayloadAction<{ source: 'experiments' | 'nodes'; enabled: boolean }>) {
      state.notify[action.payload.source] = action.payload.enabled;
    },
    simulateFailuresChanged(state, action: PayloadAction<boolean>) { state.simulateFailures = action.payload; },
  },
});

export const settingsActions = slice.actions;
export const settingsReducer = slice.reducer;
export type SettingsRootState = { settings: SettingsState };
export const selectSettings = (s: SettingsRootState) => s.settings;
