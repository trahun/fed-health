import type { Algorithm, Disease } from '@/shared/types/domain';

export type ConvergencePoint = Record<'round' | Algorithm | 'centralized', number>;

export interface AnalyticsSummary {
  disease: Disease;
  kpis: {
    activeExperiments: number;
    participatingNodes: number;
    totalSamples: number;
    bestAuc: number | null;
  };
  convergence: ConvergencePoint[];
  contributions: Array<{ nodeId: string; nodeName: string; samples: number; weight: number; training: boolean }>;
}

export interface DashboardApi {
  getSummary(disease: Disease): Promise<AnalyticsSummary>;
}

export type DashboardServices = { dashboard: DashboardApi };
