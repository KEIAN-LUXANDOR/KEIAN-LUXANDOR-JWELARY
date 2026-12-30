
/**
 * Central client for admin API requests.
 *
 * All admin API requests go through the same-origin Next.js API routes.
 * The Next.js server forwards them to Spring Boot using the HttpOnly
 * admin session cookie. The browser never reads or stores the JWT.
 */

/** Admin features always use the real backend. Demo mode is disabled. */
export const useBackend = true;

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

let checkingSession = false;

/** Asks the Next.js server whether the admin is still signed in; if not, goes to the sign-in page once. */
async function redirectIfSignedOut(): Promise<void> {
  if (checkingSession || window.location.pathname.startsWith('/admin/login')) return;
  checkingSession = true;
  try {
    const res = await fetch('/api/admin/auth/session', { credentials: 'same-origin', cache: 'no-store' });
    if (!res.ok) return; // backend down: don't bounce between pages
    const body = (await res.json()) as { user: unknown };
    if (body.user) return; // still signed in: the 401 came from a missing endpoint
    const here = window.location.pathname + window.location.search;
    // A full page load on purpose: it clears the signed-in state the admin panel still holds.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/admin/login?next=${encodeURIComponent(here)}&expired=1`);
  } catch {
    // network problem: stay on the page
  } finally {
    checkingSession = false;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const response = await fetch(`/api${normalizedPath}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),
    },
    credentials: 'same-origin',
    cache: 'no-store',
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  // A 401 can mean "signed out / sign-in expired" or just "the backend has no such endpoint yet"
  // (screens like Orders call addresses the backend doesn't have). Only send the admin to the sign-in
  // page when the session itself is gone, otherwise the dashboard and sign-in page would keep swapping.
  if (response.status === 401 && typeof window !== 'undefined' && !normalizedPath.startsWith('/admin/auth/')) {
    void redirectIfSignedOut();
  }

  if (!response.ok) {
    const responseText = await response.text().catch(() => '');

    // Spring's "Not Found" for an address the backend doesn't have yet (Orders, Customers, Offers …).
    if (response.status === 404 && /"error"\s*:\s*"Not Found"/.test(responseText) && /"path"/.test(responseText)) {
      throw new ApiError(404, 'This screen is not ready yet. Nothing here is saved or shown on the website until we build it.');
    }

    throw new ApiError(
      response.status,
      responseText || `${method} ${normalizedPath} failed (${response.status})`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  get: <T,>(path: string) => request<T>('GET', path),

  post: <T,>(path: string, body: unknown) =>
    request<T>('POST', path, body),

  put: <T,>(path: string, body: unknown) =>
    request<T>('PUT', path, body),

  patch: <T,>(path: string, body: unknown) =>
    request<T>('PATCH', path, body),

  delete: <T,>(path: string) => request<T>('DELETE', path),
};
