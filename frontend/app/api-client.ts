const configuredApiBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
const configuredApiIsLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(configuredApiBase ?? "");
const apiBase = (configuredApiBase && !configuredApiIsLocal ? configuredApiBase : process.env.NODE_ENV === "development" ? "http://localhost:8000/api/v1" : "/backend-api").replace(/\/$/, "");

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const cookie = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  if (!apiBase) {
    throw new Error("URL backend belum dikonfigurasi. Atur SIMADIN_API_ORIGIN pada environment Vercel lalu deploy ulang.");
  }

  const method = (init.method ?? "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const csrfUrl = apiBase.startsWith("/backend-api")
      ? "/backend-sanctum/csrf-cookie"
      : `${new URL(apiBase).origin}/sanctum/csrf-cookie`;
    const csrfResponse = await fetch(csrfUrl, { credentials: "include" });
    if (!csrfResponse.ok) {
      throw new Error("Backend Laravel tidak dapat menyiapkan sesi login. Periksa SIMADIN_API_ORIGIN dan konfigurasi Sanctum.");
    }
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
  return apiBase.startsWith("/") && typeof window !== "undefined" ? `${window.location.origin}${apiBase}` : apiBase;
}

