export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function toApiError(error: unknown, fallbackMessage: string): ApiError {
  if (
    typeof error === 'object' &&
    error !== null &&
    'error' in error &&
    typeof error.error === 'object' &&
    error.error !== null &&
    'code' in error.error &&
    'message' in error.error &&
    typeof error.error.code === 'string' &&
    typeof error.error.message === 'string'
  ) {
    return new ApiError(error.error.code, error.error.message);
  }
  return new ApiError('REQUEST_FAILED', fallbackMessage);
}
