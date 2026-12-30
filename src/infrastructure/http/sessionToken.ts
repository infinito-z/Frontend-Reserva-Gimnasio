/**
 * Token de la sesión. Se guarda en el navegador para no pedir la contraseña al recargar.
 */
const KEY = 'auth_token';

export function getSessionToken(): string | null {
    return localStorage.getItem(KEY);
}

export function setSessionToken(token: string): void {
    localStorage.setItem(KEY, token);
}

export function clearSessionToken(): void {
    localStorage.removeItem(KEY);
}
