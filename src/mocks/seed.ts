import type { User } from '@/features/auth/api/auth.api';
import type { Experiment } from '@/features/experiments/api/experiments.api';
import type { HospitalNode } from '@/features/nodes/api/nodes.api';
import type { AppNotification } from '@/features/notifications/api/notifications.api';
import { hashString } from './rng';
import { DISEASE_OFFSET, simulateCurve } from './simulator';

export interface MockDb {
  users: Array<{ user: User; password: string }>;
  experiments: Experiment[];
  nodes: HospitalNode[];
  notifications: AppNotification[];
}

const HOUR = 3_600_000;
const iso = (ms: number) => new Date(ms).toISOString();

function completed(id: string, name: string, disease: Experiment['disease'], algorithm: Experiment['algorithm'], rounds: number, nowMs: number, ageH: number, dp = false): Experiment {
  const metrics = simulateCurve(algorithm, rounds, { seed: hashString(id), offset: DISEASE_OFFSET[disease], dp });
  return {
    id, name, disease, algorithm, rounds, clientsPerRound: 5, localEpochs: 3, differentialPrivacy: dp,
    status: 'completed', currentRound: rounds, metrics, createdAt: iso(nowMs - ageH * HOUR), startedAt: iso(nowMs - ageH * HOUR + 60_000),
  };
}

export function createSeedDb(nowMs: number): MockDb {
  const node = (id: string, name: string, city: string, samples: number, positiveRate: number, status: 'online' | 'offline', minsAgo: number, spent: number): HospitalNode => ({
    id, name, city, samples, positiveRate, status, lastSeen: iso(nowMs - minsAgo * 60_000), participating: true, epsilonSpent: spent, epsilonBudget: 8,
  });

  return {
    users: [
      { user: { id: 'u-researcher', email: 'researcher@demo.kz', displayName: 'Dr. Researcher', institution: 'Demo Research Lab', role: 'researcher' }, password: 'demo' },
      { user: { id: 'u-admin', email: 'admin@demo.kz', displayName: 'Hospital Admin', institution: 'Hospital A', role: 'hospital_admin' }, password: 'demo' },
      { user: { id: 'u-clinician', email: 'clinician@demo.kz', displayName: 'Dr. Clinician', institution: 'Hospital B', role: 'clinician' }, password: 'demo' },
    ],
    nodes: [
      node('n-a', 'Hospital A', 'Astana', 18420, 0.19, 'online', 2, 3.1),
      node('n-b', 'Hospital B', 'Almaty', 24110, 0.27, 'online', 1, 4.6),
      node('n-c', 'Hospital C', 'Shymkent', 9350, 0.34, 'online', 4, 2.2),
      node('n-d', 'Hospital D', 'Karaganda', 12780, 0.15, 'online', 3, 5.9),
      node('n-e', 'Hospital E', 'Aktobe', 6240, 0.22, 'offline', 1560, 1.4),
      node('n-f', 'Hospital F', 'Pavlodar', 8890, 0.29, 'online', 6, 7.3),
    ],
    experiments: [
      completed('exp-1', 'Diabetes · FedAvg baseline', 'diabetes', 'fedavg', 30, nowMs, 72),
      completed('exp-2', 'Diabetes · FedProx (non-IID)', 'diabetes', 'fedprox', 30, nowMs, 48),
      completed('exp-3', 'Cardiovascular · SCAFFOLD + DP', 'heart_disease', 'scaffold', 25, nowMs, 24, true),
      {
        id: 'exp-4', name: 'CKD · Proposed method', disease: 'ckd', algorithm: 'custom', rounds: 20, clientsPerRound: 4, localEpochs: 3,
        differentialPrivacy: false, status: 'queued', currentRound: 0, metrics: [], createdAt: iso(nowMs - 2 * HOUR), startedAt: null,
      },
    ],
    notifications: [
      { id: 'nt-1', title: 'Hospital E is offline', message: 'No heartbeat for 26 hours. It is skipped in aggregation.', level: 'warning', source: 'nodes', createdAt: iso(nowMs - 26 * HOUR), read: false },
      { id: 'nt-2', title: 'Experiment completed', message: 'Cardiovascular · SCAFFOLD + DP finished all 25 rounds.', level: 'success', source: 'experiments', createdAt: iso(nowMs - 22 * HOUR), read: true },
      { id: 'nt-3', title: 'Privacy budget is running low', message: 'Hospital F has used 7.3 of 8.0 ε.', level: 'warning', source: 'system', createdAt: iso(nowMs - 5 * HOUR), read: false },
    ],
  };
}
