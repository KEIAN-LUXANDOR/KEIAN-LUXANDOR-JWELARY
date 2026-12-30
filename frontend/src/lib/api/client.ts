// ─────────────────────────────────────────────────────────────
// One place that talks to the Spring Boot backend.
// The website calls /api/...; Next.js forwards it to the backend
// (BACKEND_URL, default http://localhost:8080 — see next.config.ts).
// ─────────────────────────────────────────────────────────────

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** The server's own message ("Email or password is incorrect.", "Only 1 left …"), shown to the customer. */
async function errorText(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { detail?: string; message?: string };
    if (body.detail || body.message) return (body.detail || body.message) as string;
  } catch {
    /* not JSON */
  }
  return res.status >= 500 ? 'Something went wrong on our side. Please try again.' : `Request failed (${res.status})`;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 404) throw new ApiError(404, 'not-found');
  if (!res.ok) throw new ApiError(res.status, await errorText(res));
  return (res.status === 204 || res.status === 202 ? undefined : await res.json()) as T; // 202: a form was received, no content
}

export const apiGet = <T,>(path: string) => request<T>('GET', path);
export const apiPost = <T,>(path: string, body: unknown) => request<T>('POST', path, body);
export const apiPut = <T,>(path: string, body: unknown) => request<T>('PUT', path, body);
/**
 * Customer accounts and orders use the backend when NEXT_PUBLIC_CUSTOMER_API=true (.env.local).
 * The calls go to /api/account/… (Next.js routes in src/app/api/account/ that keep the sign-in in an
 * httpOnly cookie). With false, a demo version saves everything in this browser only — never ship that.
 * Payment is not connected yet in either mode.
 */
export const isApiEnabled = process.env.NEXT_PUBLIC_CUSTOMER_API === 'true';
