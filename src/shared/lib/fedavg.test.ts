import { describe, expect, it } from 'vitest';
import { aggregationWeights, federatedAverage } from './fedavg';

describe('federated averaging', () => {
  it('weights clients by their number of samples', () => {
    expect(aggregationWeights([100, 300])).toEqual([0.25, 0.75]);
  });

  it('computes the sample-weighted mean of client weights', () => {
    const global = federatedAverage([
      { weights: [1, 0], samples: 100 },
      { weights: [0, 1], samples: 300 },
    ]);
    expect(global[0]).toBeCloseTo(0.25);
    expect(global[1]).toBeCloseTo(0.75);
  });

  it('rejects empty input and mismatched dimensions', () => {
    expect(() => federatedAverage([])).toThrow();
    expect(() => federatedAverage([{ weights: [1], samples: 1 }, { weights: [1, 2], samples: 1 }])).toThrow();
  });
});
