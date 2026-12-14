export class ApiError extends Error {
  constructor(message: string, public readonly status = 500) {
    super(message);
    this.name = 'ApiError';
  }
}

export function toErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Unexpected error';
}
