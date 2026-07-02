export type ApiIdentifier = number | string;

export type ApiEnvelope<T> = {
  data: T;
};

export type ApiCollection<T> = T[] | ApiEnvelope<T[]>;

export type Pagination = {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
};

export type Paginated<T> = {
  items: T[];
  pagination: Pagination;
};

export type ApiErrorPayload = {
  errors?: Record<string, string | string[]>;
  message?: string;
};
