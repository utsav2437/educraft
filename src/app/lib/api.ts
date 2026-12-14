// In development, Vite proxies /api to the local FastAPI backend (see vite.config.ts).
// In production (Vercel services), /api is routed to the backend service on the same domain.
// VITE_API_BASE can override this when the API lives on another origin.
const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) || "/api";

export function apiUrl(path: string): string {
  const base = API_BASE.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
