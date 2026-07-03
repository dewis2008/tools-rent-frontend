import "server-only";

import { getServerEnv } from "@/config/env";
import { userSchema, type User } from "@/features/auth/api";
import {
  paginatedApiResourceSchema,
  parseApiPayload,
} from "@/lib/server/api-contract";
import { withQuery } from "@/lib/server/api-query";
import { laravelRequest } from "@/lib/server/laravel";
import type { ApiIdentifier, Paginated } from "@/types/api";

const usersResponseSchema = paginatedApiResourceSchema(userSchema);

export type UserListParameters = {
  direction?: "asc" | "desc";
  emailVerified?: boolean;
  page?: number;
  pageSize?: number;
  query?: string;
  role?: User["role"];
  sort?: "created_at" | "email" | "name" | "role" | "status";
  status?: User["status"];
};

export type CreateUserInput = {
  email: string;
  name: string;
  password: string;
  phone?: null | string;
  role: User["role"];
  status?: User["status"];
};

export type UpdateUserInput = Partial<CreateUserInput>;

export async function listUsers(
  parameters: UserListParameters = {},
): Promise<Paginated<User>> {
  const path = withQuery(getServerEnv().LARAVEL_USERS_PATH, {
    email_verified: parameters.emailVerified,
    page: parameters.page,
    page_size: parameters.pageSize,
    query: parameters.query,
    role: parameters.role,
    sort_by: parameters.sort,
    sort_direction: parameters.direction,
    status: parameters.status,
  });
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(usersResponseSchema, payload, "users collection");
}

export async function getUser(id: ApiIdentifier): Promise<User> {
  const path = `${getServerEnv().LARAVEL_USERS_PATH}/${encodeURIComponent(String(id))}`;
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(userSchema, payload, "user");
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_USERS_PATH,
    {
      body: JSON.stringify(input),
      method: "POST",
    },
  );

  return parseApiPayload(userSchema, payload, "user");
}

export async function updateUser(
  id: ApiIdentifier,
  input: UpdateUserInput,
): Promise<User> {
  const path = `${getServerEnv().LARAVEL_USERS_PATH}/${encodeURIComponent(String(id))}`;
  const payload = await laravelRequest<unknown>(path, {
    body: JSON.stringify(input),
    method: "PATCH",
  });

  return parseApiPayload(userSchema, payload, "user");
}

export async function deleteUser(id: ApiIdentifier): Promise<void> {
  const path = `${getServerEnv().LARAVEL_USERS_PATH}/${encodeURIComponent(String(id))}`;

  await laravelRequest<void>(path, { method: "DELETE" });
}
