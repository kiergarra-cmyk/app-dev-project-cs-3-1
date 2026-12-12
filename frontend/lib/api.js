const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
const TOKEN_KEY = "barangay_token";

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

export async function api(path, { method = "GET", body, params } = {}) {
  const url = new URL(`${API_URL}${path}`);
  Object.entries(params || {}).forEach(([k, v]) => v && url.searchParams.set(k, v));

  const headers = { Accept: "application/json" };
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("Cannot reach the server. Is the Laravel API running?", 0);
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // Expired/revoked token on a protected call: drop it and go to login
    if (res.status === 401 && token && typeof window !== "undefined") {
      tokenStore.clear();
      window.location.href = "/login";
    }
    throw new ApiError(data.message || "Something went wrong.", res.status, data.errors);
  }
  return data;
}
