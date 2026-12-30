const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1").replace(/\/$/, "");

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const cookie = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const apiOrigin = new URL(apiBase).origin;
    await fetch(`${apiOrigin}/sanctum/csrf-cookie`, { credentials: "include" });
  }

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  const csrfToken = readCookie("XSRF-TOKEN");
  if (csrfToken && !["GET", "HEAD", "OPTIONS"].includes(method)) {
    headers.set("X-XSRF-TOKEN", csrfToken);
  }

  return fetch(`${apiBase}${path}`, { ...init, headers, credentials: "include" });
}

export function apiBaseUrl(): string {
  return apiBase;
}

