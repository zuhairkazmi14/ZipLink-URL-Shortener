const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let cachedAccessToken: string | null = null;

// Load access token from local storage on startup (only in client browser environment)
if (typeof window !== "undefined") {
  cachedAccessToken = localStorage.getItem("accessToken");
}

export function setAccessToken(token: string | null): void {
  cachedAccessToken = token;
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("accessToken", token);
    } else {
      localStorage.removeItem("accessToken");
    }
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
}

export async function apiFetch(path: string, options: ApiRequestOptions = {}): Promise<Response> {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  
  const headers = new Headers(options.headers || {});
  
  // Set default JSON Content-Type if body is present and not FormData
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Inject authentication header
  const token = getAccessToken();
  if (token && !options.skipAuth) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const fetchOptions: RequestInit = {
    ...options,
    headers
  };

  let response = await fetch(url, fetchOptions);

  // If unauthorized, attempt token refresh rotation
  if (response.status === 401 && !options.skipAuth) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      // Re-inject the new token and retry once
      const newToken = getAccessToken();
      if (newToken) {
        headers.set("Authorization", `Bearer ${newToken}`);
        response = await fetch(url, fetchOptions);
      }
    } else {
      // Log out user
      setAccessToken(null);
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
  }

  return response;
}

async function attemptTokenRefresh(): Promise<boolean> {
  const url = `${API_BASE_URL}/api/v1/auth/refresh`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      // Credentials includes cookies (which contains the HTTP-Only refresh cookie)
      credentials: "include"
    });

    if (response.ok) {
      const data = await response.json();
      if (data.accessToken) {
        setAccessToken(data.accessToken);
        return true;
      }
    }
  } catch (err) {
    console.error("Token refresh failed:", err);
  }
  return false;
}
