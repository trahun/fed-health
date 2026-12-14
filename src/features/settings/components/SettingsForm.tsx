import type { SettingsState, ThemeMode } from '../model/settingsSlice';

interface Props {
  settings: SettingsState;
  onTheme: (mode: ThemeMode) => void;
  onNotify: (source: 'experiments' | 'nodes', enabled: boolean) => void;
  onSimulateFailures: (enabled: boolean) => void;
}

export function SettingsForm({ settings, onTheme, onNotify, onSimulateFailures }: Props) {
  return (
    <div className="form">
      <fieldset>
        <legend>Appearance</legend>
        {(['system', 'light', 'dark'] as const).map((mode) => (
          <label key={mode} className="check">
            <input type="radio" name="theme" checked={settings.theme === mode} onChange={() => onTheme(mode)} />
            {mode === 'system' ? 'Match my device' : mode === 'light' ? 'Light' : 'Dark'}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Notify me when</legend>
        <label className="check"><input type="checkbox" checked={settings.notify.experiments} onChange={(e) => onNotify('experiments', e.target.checked)} />An experiment finishes</label>
        <label className="check"><input type="checkbox" checked={settings.notify.nodes} onChange={(e) => onNotify('nodes', e.target.checked)} />A hospital joins or leaves the federation</label>
      </fieldset>
      <fieldset>
        <legend>Developer</legend>
        <label className="check"><input type="checkbox" checked={settings.simulateFailures} onChange={(e) => onSimulateFailures(e.target.checked)} />Make the mock API fail about one request in three</label>
        <p className="muted">Use it to see loading, error and retry states.</p>
      </fieldset>
    </div>
  );
}
