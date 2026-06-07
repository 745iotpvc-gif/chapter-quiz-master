const TOKEN_KEY = "quizgen_token";
const TEACHER_KEY = "quizgen_teacher";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

export interface TeacherInfo {
  id: number;
  username: string;
  isAdmin: boolean;
}

export async function login(username: string, password: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as any)?.error ?? "Invalid username or password");
  }
  const data = await res.json() as { token: string; id: number; username: string; isAdmin: boolean };
  sessionStorage.setItem(TOKEN_KEY, data.token);
  sessionStorage.setItem(TEACHER_KEY, JSON.stringify({ id: data.id, username: data.username, isAdmin: data.isAdmin }));
}

export async function logout(): Promise<void> {
  const token = getToken();
  if (token) {
    await fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TEACHER_KEY);
}

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getTeacher(): TeacherInfo | null {
  const raw = sessionStorage.getItem(TEACHER_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as TeacherInfo; } catch { return null; }
}

export function isAuthenticated(): boolean {
  return !!getToken() && !!getTeacher();
}

export function isAdmin(): boolean {
  return getTeacher()?.isAdmin === true;
}