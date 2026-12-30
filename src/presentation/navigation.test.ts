import { describe, expect, it } from 'vitest';
import { checkAccess, returnPath } from './navigation';

describe('returnPath', () => {
    it.each(['/g/central', '/invitacion/abc?x=1'])('acepta la ruta interna %s', (path) => {
        expect(returnPath(path)).toBe(path);
    });

    it.each(['//malo.test', '/\\malo.test', 'https://malo.test', 'javascript:alert(1)', '', undefined, ['/a']])('ignora %s', (value) => {
        expect(returnPath(value)).toBe('/');
    });
});

describe('checkAccess', () => {
    const gym = { fullPath: '/g/central', query: {}, meta: { access: 'session' as const } };
    const login = { fullPath: '/entrar', query: { volver: '/g/central' }, meta: { access: 'guest' as const } };

    it('sin sesión lleva a entrar y recuerda a dónde iba', () => {
        expect(checkAccess(gym, false)).toEqual({ name: 'login', query: { volver: '/g/central' } });
        expect(checkAccess(gym, true)).toBe(true);
    });

    it('con sesión no muestra la página de entrar', () => {
        expect(checkAccess(login, true)).toBe('/g/central');
        expect(checkAccess(login, false)).toBe(true);
    });

    it('deja pasar a las páginas públicas', () => {
        expect(checkAccess({ fullPath: '/', query: {}, meta: {} }, false)).toBe(true);
    });
});
