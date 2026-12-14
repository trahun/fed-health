import type { AppServices } from '@/app/services';
import type { AuthApi } from '@/features/auth/api/auth.api';
import type { DashboardApi, ConvergencePoint } from '@/features/dashboard/api/dashboard.api';
import type { Experiment, ExperimentsApi } from '@/features/experiments/api/experiments.api';
import type { HospitalNode, NodesApi } from '@/features/nodes/api/nodes.api';
import type { NotificationsApi } from '@/features/notifications/api/notifications.api';
import type { PredictionApi } from '@/features/prediction/api/prediction.api';
import { ApiError } from '@/shared/lib/errors';
import { aggregationWeights } from '@/shared/lib/fedavg';
import { ALGORITHMS } from '@/shared/types/domain';
import { advanceExperiment } from './experimentRuntime';
import { FakeNetwork, type NetworkConditions } from './fakeNetwork';
import { scorePatient } from './predictionModel';
import { hashString } from './rng';
import { createSeedDb } from './seed';
import { DISEASE_OFFSET, simulateCentralized, simulateRound } from './simulator';

export interface MockOptions {
  now?: () => number;
  roundDurationMs?: number;
  network?: Partial<NetworkConditions>;
  random?: () => number;
}

const clone = <T>(value: T): T => structuredClone(value);

/** In-memory backend that implements every feature's API contract (see app/services.ts). */
export function createMockServices(options: MockOptions = {}): AppServices {
  const now = options.now ?? Date.now;
  const roundMs = options.roundDurationMs ?? 1200;
  const network = new FakeNetwork({ latencyMs: [200, 600], failureRate: 0, ...options.network }, options.random);
  const db = createSeedDb(now());
  let sequence = 100;

  const advanceAll = () => db.experiments.forEach((e) => advanceExperiment(e, now(), roundMs));
  const anyRunning = () => db.experiments.some((e) => e.status === 'running');
  const viewNode = (n: HospitalNode): HospitalNode => ({
    ...n,
    status: n.status === 'online' && n.participating && anyRunning() ? 'training' : n.status,
  });
  const readyNodes = () => db.nodes.filter((n) => n.participating && n.status !== 'offline');

  const auth: AuthApi = {
    login: (email, password) =>
      network.request(() => {
        const found = db.users.find((u) => u.user.email === email.trim().toLowerCase() && u.password === password);
        if (!found) throw new ApiError('Invalid email or password', 401);
        return { user: clone(found.user), token: `mock-token-${found.user.id}` };
      }),
    updateProfile: (userId, patch) =>
      network.request(() => {
        const found = db.users.find((u) => u.user.id === userId);
        if (!found) throw new ApiError('User not found', 404);
        if (patch.displayName !== undefined && patch.displayName.trim().length < 2) throw new ApiError('Display name is too short', 422);
        found.user = { ...found.user, ...patch };
        return clone(found.user);
      }),
  };

  const experiments: ExperimentsApi = {
    list: () => network.request(() => { advanceAll(); return clone(db.experiments); }),
    create: (input) =>
      network.request(() => {
        sequence += 1;
        const experiment: Experiment = { ...input, id: `exp-${sequence}`, status: 'queued', currentRound: 0, metrics: [], createdAt: new Date(now()).toISOString(), startedAt: null };
        db.experiments.push(experiment);
        return clone(experiment);
      }),
    start: (id) =>
      network.request(() => {
        const exp = db.experiments.find((e) => e.id === id);
        if (!exp) throw new ApiError('Experiment not found', 404);
        if (exp.status !== 'queued') throw new ApiError('Only queued experiments can be started', 409);
        if (readyNodes().length < 2) throw new ApiError('At least two online, participating hospitals are required to start a federated round', 409);
        exp.status = 'running';
        exp.startedAt = new Date(now()).toISOString();
        return clone(exp);
      }),
  };

  const nodes: NodesApi = {
    list: () => network.request(() => { advanceAll(); return db.nodes.map(viewNode).map(clone); }),
    setParticipation: (id, participating) =>
      network.request(() => {
        const node = db.nodes.find((n) => n.id === id);
        if (!node) throw new ApiError('Node not found', 404);
        if (node.status === 'offline' && participating) throw new ApiError(`${node.name} is offline and cannot join the federation`, 409);
        node.participating = participating;
        return clone(viewNode(node));
      }),
  };

  const dashboard: DashboardApi = {
    getSummary: (disease) =>
      network.request(() => {
        advanceAll();
        const active = readyNodes();
        const offset = DISEASE_OFFSET[disease];
        const finals = db.experiments.filter((e) => e.disease === disease && e.metrics.length > 0).map((e) => e.metrics[e.metrics.length - 1].auc);
        const weights = aggregationWeights(active.map((n) => n.samples));
        const convergence = Array.from({ length: 30 }, (_, i): ConvergencePoint => {
          const round = i + 1;
          const point = { round, centralized: simulateCentralized(round, offset) } as ConvergencePoint;
          ALGORITHMS.forEach((alg) => {
            point[alg] = simulateRound(alg, round, { seed: hashString(`${disease}-${alg}`), offset }).auc;
          });
          return point;
        });
        return {
          disease,
          kpis: {
            activeExperiments: db.experiments.filter((e) => e.status === 'running').length,
            participatingNodes: active.length,
            totalSamples: active.reduce((sum, n) => sum + n.samples, 0),
            bestAuc: finals.length ? Math.max(...finals) : null,
          },
          convergence,
          contributions: active.map((n, i) => ({ nodeId: n.id, nodeName: n.name, samples: n.samples, weight: weights[i], training: anyRunning() })),
        };
      }),
  };

  const prediction: PredictionApi = {
    predict: ({ disease, features }) =>
      network.request(() => {
        advanceAll();
        const best = db.experiments
          .filter((e) => e.disease === disease && e.status === 'completed')
          .sort((a, b) => b.metrics[b.metrics.length - 1].auc - a.metrics[a.metrics.length - 1].auc)[0];
        const modelVersion = best ? `${best.algorithm}-r${best.currentRound} (${best.id})` : 'baseline-v0';
        return { ...scorePatient(disease, features), modelVersion };
      }),
  };

  const notifications: NotificationsApi = {
    list: () => network.request(() => clone(db.notifications)),
    markRead: (ids) =>
      network.request(() => {
        db.notifications.forEach((n) => { if (ids.includes(n.id)) n.read = true; });
      }),
  };

  return {
    auth, experiments, nodes, dashboard, prediction, notifications,
    devtools: { setFailureRate: (rate) => { network.conditions.failureRate = rate; } },
  };
}
