/** The backend's reason ("A collection with this web address already exists.") from an admin API error. */
export function errorText(error: unknown): string {
  const text = error instanceof Error ? error.message : String(error);
  try {
    const body = JSON.parse(text) as { detail?: string; message?: string };
    return body.detail ?? body.message ?? text;
  } catch {
    return text;
  }
}
