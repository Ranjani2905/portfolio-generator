const TOKEN_STORAGE_KEY = "portfolia_auth_token";
const DEFAULT_LOCAL_API_URL = "http://localhost:4000";
const DEFAULT_VERCEL_API_URL = "https://backend-alpha-gules-67.vercel.app";

function isLocalhostUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url.trim());
}

export function getApiBaseUrl(): string {
  if (typeof window === "undefined") {
    const envUrl = (
      process.env.BACKEND_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      ""
    ).trim();
    if (envUrl && !(process.env.VERCEL && isLocalhostUrl(envUrl))) {
      return envUrl.replace(/\/+$/, "");
    }
    return process.env.VERCEL ? DEFAULT_VERCEL_API_URL : DEFAULT_LOCAL_API_URL;
  }

  const envPublicUrl = (process.env.NEXT_PUBLIC_API_URL || "").trim();
  const isLocalBrowser =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  if (envPublicUrl && (isLocalBrowser || !isLocalhostUrl(envPublicUrl))) {
    return envPublicUrl.replace(/\/+$/, "");
  }

  return isLocalBrowser ? DEFAULT_LOCAL_API_URL : DEFAULT_VERCEL_API_URL;
}

export function buildApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalized}`;
}

export function resolveAssetUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("/api/")) {
    return buildApiUrl(url);
  }
  return url;
}

export function getStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const url = buildApiUrl(path);
  const headers = new Headers(init.headers);
  const token = getStoredAuthToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: init.credentials ?? "include",
  });

  if (path === "/api/auth/logout" && res.ok) {
    setStoredAuthToken(null);
  } else if (
    (path === "/api/auth/login" ||
      path === "/api/auth/register" ||
      path === "/api/auth/change-password" ||
      path === "/api/auth/logout-all" ||
      path === "/api/auth/confirm-email-change") &&
    res.ok
  ) {
    try {
      const cloned = res.clone();
      const json = await cloned.json();
      if (typeof json?.token === "string") {
        setStoredAuthToken(json.token);
      }
    } catch {
      // Ignore parse error
    }
  }

  return res;
}
