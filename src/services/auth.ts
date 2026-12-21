import { readError } from "./errors";
import { clearToken, saveToken } from "./token";

// src/services/auth.ts
const API_BASE = 'http://localhost:3000/api';

interface AuthResponse {
  token: string;
  user: { id: string; email: string };
}

async function register(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw await readError(res);
  return res.json();
}

async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw await readError(res);
  const data = await res.json();
  saveToken(data.token);
  return data;
}

function logout(): void {
  clearToken();
}

export { register, login, logout };
