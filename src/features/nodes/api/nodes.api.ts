export type NodeStatus = 'online' | 'training' | 'offline';

/** A hospital (federated client). Raw patient data never leaves the node. */
export interface HospitalNode {
  id: string;
  name: string;
  city: string;
  samples: number;
  positiveRate: number;
  status: NodeStatus;
  lastSeen: string;
  participating: boolean;
  epsilonSpent: number;
  epsilonBudget: number;
}

export interface NodesApi {
  list(): Promise<HospitalNode[]>;
  setParticipation(id: string, participating: boolean): Promise<HospitalNode>;
}

export type NodesServices = { nodes: NodesApi };
