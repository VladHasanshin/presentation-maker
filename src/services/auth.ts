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
  if (!res.ok) throw new Error('Регистрация не прошла');
  return res.json();
}

async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error('Логинация не прошла');
  const data = await res.json();
  localStorage.setItem('token', data.token);
  return data;
}

function logout(): void {
  localStorage.removeItem('token');
}

function getToken(): string | null {
  return localStorage.getItem('token');
}

export { register, login, logout, getToken };
