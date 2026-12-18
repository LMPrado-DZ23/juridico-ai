/**
 * Pagination types for lists
 */

export interface PageParams {
  page: number;
  pageSize: number;
  orderBy?: string;
  orderDirection?: "asc" | "desc";
}

export interface Page<T> {
  data: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const emptyPage = <T,>(params: PageParams): Page<T> => ({
  data: [],
  totalCount: 0,
  page: params.page,
  pageSize: params.pageSize,
  totalPages: 0,
});
