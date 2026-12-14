export const DISEASES = ['diabetes', 'heart_disease', 'ckd'] as const;
export type Disease = (typeof DISEASES)[number];

export const DISEASE_LABELS: Record<Disease, string> = {
  diabetes: 'Type 2 diabetes',
  heart_disease: 'Cardiovascular disease',
  ckd: 'Chronic kidney disease',
};

export const ALGORITHMS = ['fedavg', 'fedprox', 'scaffold', 'custom'] as const;
export type Algorithm = (typeof ALGORITHMS)[number];

export const ALGORITHM_LABELS: Record<Algorithm, string> = {
  fedavg: 'FedAvg',
  fedprox: 'FedProx',
  scaffold: 'SCAFFOLD',
  custom: 'Proposed method',
};
