import { useAppDispatch } from '@/shared/hooks/useAppDispatch';
import { PageHeader, Panel } from '@/shared/ui/primitives';
import { SettingsForm } from '../components/SettingsForm';
import { useSettings } from '../model/hooks';
import { settingsActions } from '../model/settingsSlice';

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const settings = useSettings();
  return (
    <>
      <PageHeader title="Settings" subtitle="Preferences are stored in this browser." />
      <Panel className="panel--narrow">
        <SettingsForm
          settings={settings}
          onTheme={(mode) => dispatch(settingsActions.themeChanged(mode))}
          onNotify={(source, enabled) => dispatch(settingsActions.notifyChanged({ source, enabled }))}
          onSimulateFailures={(enabled) => dispatch(settingsActions.simulateFailuresChanged(enabled))}
        />
      </Panel>
    </>
  );
}
