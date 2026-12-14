import { ApiError } from '@/shared/lib/errors';

export interface NetworkConditions {
  latencyMs: [number, number];
  failureRate: number;
}

/** Simulates latency and random outages so that loading/error states can be demonstrated. */
export class FakeNetwork {
  constructor(
    public conditions: NetworkConditions,
    private readonly random: () => number = Math.random,
  ) {}

  async request<T>(handler: () => T): Promise<T> {
    const [min, max] = this.conditions.latencyMs;
    const delay = min + this.random() * (max - min);
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    if (this.random() < this.conditions.failureRate) {
      throw new ApiError('The mock API is simulating a network outage (503)', 503);
    }
    return handler();
  }
}
