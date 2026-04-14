// Generic API client with auth token handling

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8001";

function getAccessToken(): string | null {
  return localStorage.getItem("access_token");
}

export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const token = getAccessToken();

  const headers: HeadersInit = {
    Accept: "application/json",
    ...(options.headers || {}),
  };

  // Default to JSON unless sending FormData
  if (!(options.body instanceof FormData)) {
    if (!("Content-Type" in headers)) {
      headers["Content-Type"] = "application/json";
    }
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
}