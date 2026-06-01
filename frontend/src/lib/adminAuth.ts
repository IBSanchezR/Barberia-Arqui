const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';
const SESSION_KEY = 'barberia-admin-session';

export function isAdminLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(SESSION_KEY) === 'true';
}

export function loginAdmin(username: string, password: string): boolean {
  const valid = username === ADMIN_USERNAME && password === ADMIN_PASSWORD;
  if (valid && typeof window !== 'undefined') {
    window.localStorage.setItem(SESSION_KEY, 'true');
  }
  return valid;
}

export function logoutAdmin(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(SESSION_KEY);
}
