/** Requests use the HttpOnly session cookie; never expose JWTs to React. */
const apiBaseUrl = import.meta.env.VITE_API_URL ?? "/api";

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function http<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string | string[];
    } | null;
    throw new ApiError(
      response.status,
      Array.isArray(body?.message)
        ? body.message.join(", ")
        : (body?.message ?? `Error HTTP ${response.status}`),
    );
  }
  if (
    ["POST", "PATCH", "PUT", "DELETE"].includes(options.method ?? "GET") &&
    /^\/(events|friends|users)(?:\/|$)/.test(path)
  ) {
    window.dispatchEvent(new Event("planly:mutation"));
  }
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}
