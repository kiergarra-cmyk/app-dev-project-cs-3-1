export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

export interface Visitor {
  id: number;
  full_name: string;
  purpose: string;
  destination?: string | null;
  contact_number?: string | null;
  time_in?: string | null;
  time_out?: string | null;
  created_at?: string;
}

export interface Official {
  id: number;
  full_name: string;
  position: string;
  status?: string | null;
  created_at?: string;
}

export interface AuditLog {
  id: number;
  action: string;
  description: string;
  user_id?: number | null;
  created_at?: string;
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("auth_token", token);
}

export function clearAuthToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("auth_token");
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit
): Promise<{ data: T | null; fromApi: boolean }> {
  try {
    const token = getAuthToken();

    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options?.headers || {}),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return { data: null, fromApi: false };
    }

    const json = (await res.json()) as T;
    return { data: json, fromApi: true };
  } catch {
    return { data: null, fromApi: false };
  }
}

export async function login(email: string, password: string) {
  const result = await apiRequest<LoginResponse>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (result.fromApi && result.data?.token) {
    setAuthToken(result.data.token);
  }

  return result;
}

export const getVisitors = () => apiRequest<Visitor[]>("/visitors");

export const createVisitor = (payload: {
  full_name: string;
  purpose: string;
  destination?: string;
  contact_number?: string;
}) =>
  apiRequest<Visitor>("/visitors", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const timeOutVisitor = (id: number) =>
  apiRequest<Visitor>(`/visitors/${id}/timeout`, {
    method: "PATCH",
  });

export const getOfficials = () => apiRequest<Official[]>("/officials");

export const createOfficial = (payload: {
  full_name: string;
  position: string;
  status?: string;
}) =>
  apiRequest<Official>("/officials", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const getAuditLogs = () => apiRequest<AuditLog[]>("/audit-logs");