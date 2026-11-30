/**
 * Shared pagination and query types used across all repository interfaces.
 * Ensures consistent paging contracts between MongoDB and future SQL repositories.
 */

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
