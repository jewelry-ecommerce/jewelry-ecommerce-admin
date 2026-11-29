import axios, { type AxiosRequestConfig } from "axios";
import { store } from "@/redux/store.redux";

import { getApiBaseUrl, getDataSourceMode, isJavaBackend } from "@/common/config/app.config";
import { javaEnvelopeFailure, unwrapJava } from "./java/java-envelope";
import { refreshJavaAdminSession } from "./java/java-auth-session";

/**
 * Single transport boundary — mirrors `jewelry-commerce-client/src/utils/api/transport.ts`.
 *
 * Every API function declares the REST endpoint it will eventually call *and* the mock resolver that
 * serves it today. Switching `VITE_DATA_SOURCE` to `HTTP` routes the identical call to the backend
 * without touching a single page, hook or component.
 */
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ApiDescriptor<TResult> = {
  /** HTTP verb the future backend will expose. */
  method: HttpMethod;
  /** Backend path relative to the API root, e.g. `admin/catalog/products`. */
  path: string;
  query?: Record<string, unknown>;
  body?: unknown;
  /** Mock resolver used while `VITE_DATA_SOURCE=MOCK`. */
  mock: () => Promise<TResult>;
};

/** Stable error contract: `{ code, message }` regardless of transport. */
export type ApiErrorPayload = {
  code: string;
  message: string;
};

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor({ code, message }: ApiErrorPayload, status = 400) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

const httpClient = axios.create({ timeout: 15000, withCredentials: false });

const dropEmptyQueryValues = (query: Record<string, unknown> | undefined): Record<string, unknown> | undefined => {
  if (!query) return undefined;
  const entries = Object.entries(query).filter(([, value]) => {
    if (value === undefined || value === null || value === "") return false;
    return !(Array.isArray(value) && value.length === 0);
  });
  return entries.length ? Object.fromEntries(entries) : undefined;
};

const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as Record<string, unknown> | undefined;
    const failure = payload ? javaEnvelopeFailure(payload) : undefined;
    return new ApiError(
      {
        code: failure?.code ?? (typeof payload?.code === "string" ? payload.code : "REQUEST_FAILED"),
        message:
          failure?.message ??
          (typeof payload?.message === "string" ? payload.message : undefined) ??
          error.message ??
          "The request could not be completed.",
      },
      failure?.status ?? error.response?.status ?? 500,
    );
  }

  if (error instanceof Error) {
    const code = "code" in error && typeof error.code === "string" ? error.code : "UNEXPECTED_ERROR";
    const status = "status" in error && typeof error.status === "number" ? error.status : 500;
    return new ApiError({ code, message: error.message }, status);
  }

  return new ApiError({ code: "UNEXPECTED_ERROR", message: "Unexpected error." }, 500);
};

const isAuthPath = (path: string) => path.includes("auth/login") || path.includes("auth/logout") || path.includes("auth/refresh");

export const apiRequest = async <TResult>(descriptor: ApiDescriptor<TResult>, retryAuth = true): Promise<TResult> => {
  const tokenAtStart = store.getState().auth.accessToken;
  try {
    if (getDataSourceMode() === "MOCK") {
      return await descriptor.mock();
    }

    const config: AxiosRequestConfig = {
      baseURL: getApiBaseUrl(),
      method: descriptor.method,
      url: descriptor.path,
      params: dropEmptyQueryValues(descriptor.query),
      data: descriptor.body,
      headers: {
        Accept: "application/json",
        ...(tokenAtStart ? { Authorization: "Bearer " + tokenAtStart } : {}),
      },
    };

    const response = await httpClient.request(config);
    if (isJavaBackend()) {
      const failure = javaEnvelopeFailure(response.data);
      if (failure) throw new ApiError({ code: failure.code, message: failure.message }, failure.status);
      return unwrapJava<TResult>(response.data);
    }
    return response.data as TResult;
  } catch (error) {
    const unauthorized = axios.isAxiosError(error) && error.response?.status === 401;
    if (isJavaBackend() && retryAuth && unauthorized && tokenAtStart && !isAuthPath(descriptor.path)) {
      const changed = store.getState().auth.accessToken !== tokenAtStart;
      if (changed || (await refreshJavaAdminSession())) {
        return apiRequest(descriptor, false);
      }
    }
    throw toApiError(error);
  }
};
