/** Pure aggregation helpers used by the UI to explain how nodes contribute to the global model. */
export interface ClientUpdate {
  weights: number[];
  samples: number;
}

/** Relative aggregation weight n_k / n of every client (they sum to 1). */
export function aggregationWeights(samples: number[]): number[] {
  const total = samples.reduce((sum, n) => sum + n, 0);
  return total === 0 ? samples.map(() => 0) : samples.map((n) => n / total);
}

/** FedAvg: w_global = sum_k (n_k / n) * w_k */
export function federatedAverage(updates: ClientUpdate[]): number[] {
  if (updates.length === 0) throw new Error('At least one client update is required');
  const dim = updates[0].weights.length;
  const shares = aggregationWeights(updates.map((u) => u.samples));
  const result = new Array<number>(dim).fill(0);
  updates.forEach((update, k) => {
    if (update.weights.length !== dim) throw new Error('Client updates have different dimensions');
    update.weights.forEach((w, i) => {
      result[i] += w * shares[k];
    });
  });
  return result;
}
