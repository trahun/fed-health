import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth, RequireRole, useCurrentUser } from '@/features/auth';
import { LoginPage, ProfilePage } from '@/features/auth/pages';
import { DashboardPage } from '@/features/dashboard/pages';
import { ExperimentDetailPage, ExperimentsPage } from '@/features/experiments/pages';
import { NodesPage } from '@/features/nodes/pages';
import { NotificationsPage } from '@/features/notifications/pages';
import { PredictionPage } from '@/features/prediction/pages';
import { SettingsPage } from '@/features/settings/pages';
import { Spinner } from '@/shared/ui/primitives';
import { AppShell } from './AppShell';
import { canManageExperiments, canManageNodes, STAFF_ROLES } from './permissions';

// Thin adapters: the app layer decides permissions, features only receive a boolean.
function ExperimentsRoute() {
  const user = useCurrentUser();
  return <ExperimentsPage canManage={!!user && canManageExperiments(user.role)} />;
}

function NodesRoute() {
  const user = useCurrentUser();
  return <NodesPage canManage={!!user && canManageNodes(user.role)} />;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<RequireAuth><AppShell /></RequireAuth>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="experiments" element={<RequireRole allow={STAFF_ROLES}><ExperimentsRoute /></RequireRole>} />
          <Route path="experiments/:id" element={<RequireRole allow={STAFF_ROLES}><ExperimentDetailPage /></RequireRole>} />
          <Route path="nodes" element={<RequireRole allow={STAFF_ROLES}><NodesRoute /></RequireRole>} />
          <Route path="prediction" element={<PredictionPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
