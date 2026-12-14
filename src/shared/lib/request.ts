/** Uniform shape for the lifecycle of any asynchronous request kept in Redux state. */
export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface RequestState {
  status: AsyncStatus;
  error: string | null;
}

export const idle = (): RequestState => ({ status: 'idle', error: null });
export const pending = (): RequestState => ({ status: 'loading', error: null });
export const succeeded = (): RequestState => ({ status: 'succeeded', error: null });
export const failed = (error?: string): RequestState => ({
  status: 'failed',
  error: error ?? 'Request failed',
});
