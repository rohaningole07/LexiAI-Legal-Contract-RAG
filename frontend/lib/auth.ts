const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface User {
  id: number;
  full_name: string;
  email: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  access_token: string;
  token_type: string;
  user: User;
}

// Save JWT token
export function saveToken(token: string) {
  localStorage.setItem("lexiai_token", token);
}

// Get JWT token
export function getToken() {
  return localStorage.getItem("lexiai_token");
}

// Remove JWT token
export function removeToken() {
  localStorage.removeItem("lexiai_token");
}

// Get logged-in user profile
export async function getCurrentUser() {
  const token = getToken();

  if (!token) {
    throw new Error("Not authenticated");
  }

  const response = await fetch(`${API_URL}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    removeToken();
    throw new Error("Session expired. Please login again.");
  }

  return response.json();
}

// Authenticated API request helper
export async function authFetch(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  return response;
}