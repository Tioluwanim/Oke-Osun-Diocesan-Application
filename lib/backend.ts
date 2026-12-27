/** SERVER ONLY. The FastAPI service in /backend; FASTAPI_URL points at it. */
export const BACKEND = (process.env.FASTAPI_URL || '').replace(/\/$/, '');

/** Public reads. Returns null if the service is not configured or unreachable. */
export async function publicGet<T>(path: string): Promise<T | null> {
  if (!BACKEND) return null;
  try {
    const res = await fetch(`${BACKEND}${path}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
    return res.ok ? ((await res.json()) as T) : null;
  } catch (e) {
    console.error(e);
    return null;
  }
}
