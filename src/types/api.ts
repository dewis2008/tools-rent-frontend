export type ApiIdentifier = number | string;

export type ApiEnvelope<T> = {
  data: T;
};

export type ApiCollection<T> = T[] | ApiEnvelope<T[]>;

export type ApiErrorPayload = {
  errors?: Record<string, string | string[]>;
  message?: string;
};
