/**
 * Typed domain and repository error classes shared across repository implementations.
 * Keeps database-specific error codes isolated from services and HTTP controllers.
 */

export class RepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends RepositoryError {}

export class ConflictError extends RepositoryError {}

export class InvalidReferenceError extends RepositoryError {}

export class InsufficientStockError extends RepositoryError {
  readonly variantId: string;

  constructor(
    variantId: string,
    message = `Insufficient stock for variant ${variantId}`,
  ) {
    super(message);
    this.variantId = variantId;
  }
}
