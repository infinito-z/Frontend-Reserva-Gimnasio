import type { RouteLocationRaw } from 'vue-router';

/** Ruta interna a la que volver tras entrar. Ignora cualquier otra cosa que venga en el enlace. */
export function returnPath(value: unknown): string {
    return typeof value === 'string' && /^\/(?![/\\])/.test(value) ? value : '/';
}

export interface Destination {
    fullPath: string;
    query: Record<string, unknown>;
    meta: { access?: 'session' | 'guest' };
}

/** Decide si se puede abrir una página según haya o no sesión. */
export function checkAccess(to: Destination, hasSession: boolean): RouteLocationRaw | true {
    if (to.meta.access === 'session' && !hasSession) {
        return { name: 'login', query: { volver: to.fullPath } };
    }

    if (to.meta.access === 'guest' && hasSession) {
        return returnPath(to.query.volver);
    }

    return true;
}
