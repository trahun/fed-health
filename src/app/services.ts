import type { AuthServices } from '@/features/auth/api/auth.api';
import type { DashboardServices } from '@/features/dashboard/api/dashboard.api';
import type { ExperimentsServices } from '@/features/experiments/api/experiments.api';
import type { NodesServices } from '@/features/nodes/api/nodes.api';
import type { NotificationsServices } from '@/features/notifications/api/notifications.api';
import type { PredictionServices } from '@/features/prediction/api/prediction.api';

/** Development switches that only exist in the mock backend. */
export interface DevtoolsApi {
  setFailureRate(rate: number): void;
}

/**
 * Composition root of the data-access layer: the union of every feature's service contract.
 * Swapping the mock backend for a real REST client means providing another object of this type.
 */
export type AppServices = AuthServices &
  DashboardServices &
  ExperimentsServices &
  NodesServices &
  NotificationsServices &
  PredictionServices & { devtools: DevtoolsApi };
