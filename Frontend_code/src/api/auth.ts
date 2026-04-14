import { apiFetch } from "./client.ts";

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
  firm_name: string;
  job_title?: string | null;
  country?: string | null;
  phone?: string | null;
  plan?: string | null;
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const res = await apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      remember_me: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Login failed: ${res.status}`);
  }

  const data = (await res.json()) as LoginResponse;
  localStorage.setItem("access_token", data.access_token);
  return data;
}

export async function register(payload: RegisterPayload) {
  const res = await apiFetch("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data?.detail ? ` - ${data.detail}` : "";
    } catch {
      // ignore json parse errors
    }
    throw new Error(`Registration failed: ${res.status}${detail}`);
  }

  return res.json();
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
}

export async function getUserProfile(): Promise<UserProfile> {
  const res = await apiFetch("/api/users/profile");
  if (!res.ok) {
    throw new Error(`Failed to load profile: ${res.status}`);
  }
  return (await res.json()) as UserProfile;
}