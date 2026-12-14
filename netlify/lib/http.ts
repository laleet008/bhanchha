import type { ApiErrorBody, ApiErrorCode } from '../../shared/api/errors';
import { STATUS_FOR_CODE } from '../../shared/api/errors';
import type { ParamIssue } from '../../shared/api/searchParams';

/** A failure the API reports to the client as a typed error body. */
export class ApiFailure extends Error {
  readonly code: ApiErrorCode;
  readonly issues: ParamIssue[] | undefined;

  constructor(code: ApiErrorCode, message: string, issues?: ParamIssue[]) {
    super(message);
    this.name = 'ApiFailure';
    this.code = code;
    this.issues = issues;
  }
}

export function badRequest(issues: ParamIssue[]): ApiFailure {
  return new ApiFailure('bad_request', 'Invalid request parameters', issues);
}

export function notFound(message: string): ApiFailure {
  return new ApiFailure('not_found', message);
}

/** Converts Zod issues to the API's flat issue list. */
export function zodIssues(
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
): ParamIssue[] {
  return issues.map((issue) => ({
    path: issue.path.map(String).join('.'),
    message: issue.message,
  }));
}

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'x-content-type-options': 'nosniff',
};

/** Catalogue data changes only on deploy, so responses can be cached. */
const CACHE_OK = 'public, max-age=300, stale-while-revalidate=86400';

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...JSON_HEADERS,
      'cache-control': status === 200 ? CACHE_OK : 'no-store',
    },
  });
}

export function errorResponse(failure: ApiFailure): Response {
  const body: ApiErrorBody = {
    error: {
      code: failure.code,
      message: failure.message,
      ...(failure.issues ? { issues: failure.issues } : {}),
    },
  };
  const response = json(body, STATUS_FOR_CODE[failure.code]);
  if (failure.code === 'method_not_allowed') {
    response.headers.set('allow', 'GET, HEAD');
  }
  return response;
}

export type RouteHandler = (url: URL) => unknown;

/**
 * Wraps a read-only handler: rejects other methods, serialises the result
 * and turns thrown errors into typed error responses. Unexpected errors are
 * logged and reported without internals.
 */
export function handle(
  handler: RouteHandler,
): (request: Request) => Promise<Response> {
  return (request) => {
    try {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        throw new ApiFailure(
          'method_not_allowed',
          `Method ${request.method} is not allowed`,
        );
      }
      return Promise.resolve(json(handler(new URL(request.url))));
    } catch (error) {
      if (error instanceof ApiFailure) {
        return Promise.resolve(errorResponse(error));
      }
      console.error(error);
      return Promise.resolve(
        errorResponse(new ApiFailure('internal', 'Something went wrong')),
      );
    }
  };
}
