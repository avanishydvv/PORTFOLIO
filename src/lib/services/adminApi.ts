import type { ServiceResult } from "@/types/admin";

/**
 * Typed client wrapper for calling protected `/api/admin/*` endpoints.
 */
export async function adminRequest<T>(
  path: string,
  options?: RequestInit
): Promise<ServiceResult<T>> {
  try {
    const isFormData =
      typeof FormData !== "undefined" && options?.body instanceof FormData;

    const response = await fetch(path, {
      ...options,
      headers: isFormData
        ? options?.headers
        : {
            "Content-Type": "application/json",
            ...options?.headers,
          },
    });

    const json = (await response.json()) as ServiceResult<T> & {
      error?: string;
    };

    if (!response.ok || !json.ok) {
      return {
        ok: false,
        code: "code" in json && json.code ? json.code : "UNKNOWN",
        error:
          json.error ??
          `Request failed with status ${response.status}.`,
      };
    }

    return json;
  } catch (err) {
    return {
      ok: false,
      code: "UNKNOWN",
      error:
        err instanceof Error
          ? err.message
          : "Network request failed.",
    };
  }
}
