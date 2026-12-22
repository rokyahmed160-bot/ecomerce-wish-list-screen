export type AppErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'SERVER_ERROR'
  | 'VALIDATION_ERROR'
  | 'UNKNOWN';

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: AppErrorCode,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'AppError';
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static fromStatusCode(statusCode: number, serverMessage?: string): AppError {
    if (statusCode === 401 || statusCode === 403) {
      return new AppError(
        serverMessage || 'Unauthorized. Please provide a valid Route API token.',
        'UNAUTHORIZED',
        statusCode,
      );
    }
    if (statusCode === 404) {
      return new AppError(
        serverMessage || 'Wishlist resource not found.',
        'NOT_FOUND',
        404,
      );
    }
    if (statusCode === 400 || statusCode === 422) {
      return new AppError(
        serverMessage || 'Invalid request data received from server.',
        'VALIDATION_ERROR',
        statusCode,
      );
    }
    if (statusCode >= 500) {
      return new AppError(
        serverMessage || 'Server error. Please try again later.',
        'SERVER_ERROR',
        statusCode,
      );
    }
    return new AppError(
      serverMessage || 'An unexpected request error occurred.',
      'UNKNOWN',
      statusCode,
    );
  }
}
