import type { ApiErrorCode } from '@shared/api/errors';

/** Server error codes plus the ones the client itself can produce. */
export type ClientErrorCode = ApiErrorCode | 'network' | 'bad_response';

/** Error thrown by the API client for anything other than success. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ClientErrorCode;
  readonly details: unknown;

  constructor(
    status: number,
    code: ClientErrorCode,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * True for a cancelled request. Checks the name rather than the class:
 * fetch implementations do not all share one DOMException constructor.
 */
export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'AbortError'
  );
}

export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}
