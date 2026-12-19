/**
 * Global technical foundation types
 */

/**
 * Result pattern for Services and Repositories
 */
export type Result<T, E = AppError> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export const Ok = <T,>(value: T): Result<T, never> => ({ ok: true, value });
export const Err = <E,>(error: E): Result<never, E> => ({ ok: false, error });

/**
 * Application Error categories
 */
export type AppErrorType =
  | "validation"
  | "not_found"
  | "unauthorized"
  | "forbidden"
  | "conflict"
  | "internal"
  | "network"
  | "bad_request";

export interface AppError {
  type: AppErrorType;
  message: string;
  originalError?: unknown;
  code?: string;
}
