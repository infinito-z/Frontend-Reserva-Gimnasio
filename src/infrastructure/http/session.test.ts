import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSessionStore } from '@presentation/stores/sessionStore';
import { apiClient, onSessionExpired } from './apiClient';

const account = { id: 'u1', name: 'Ana', email: 'ana@correo.test', emailVerified: true, gyms: [] };

describe('sesión', () => {
    const originalAdapter = apiClient.defaults.adapter;
    const storage = new Map<string, string>();
    const expired = vi.fn();
    let sent: InternalAxiosRequestConfig[];

    function respond(status: number, data: unknown = null) {
        apiClient.defaults.adapter = async (config) => {
            sent.push(config);
            const response = { data, status, statusText: '', headers: {}, config };
            if (status >= 400) throw new AxiosError('error', 'ERR_BAD_REQUEST', config, null, response);
            return response;
        };
    }

    beforeEach(() => {
        sent = [];
        storage.clear();
        expired.mockReset();
        onSessionExpired(expired);
        vi.stubGlobal('localStorage', {
            getItem: (key: string) => storage.get(key) ?? null,
            setItem: (key: string, value: string) => storage.set(key, value),
            removeItem: (key: string) => storage.delete(key),
        });
        setActivePinia(createPinia());
    });

    afterEach(() => {
        apiClient.defaults.adapter = originalAdapter;
        vi.unstubAllGlobals();
    });

    it('al entrar guarda el token y lo envía en las siguientes peticiones', async () => {
        const session = useSessionStore();
        respond(200, { token: 't1', user: account });
        await session.login('ana@correo.test', 'clave');

        respond(200, account);
        await session.refresh();

        expect(session.account).toEqual(account);
        expect(sent[0].headers.Authorization).toBeUndefined();
        expect(sent[1].headers.Authorization).toBe('Bearer t1');
    });

    it('sin sesión no pide la cuenta', async () => {
        respond(200, account);
        await useSessionStore().refresh();

        expect(sent).toEqual([]);
    });

    it('al salir borra el token aunque la API falle', async () => {
        storage.set('auth_token', 't1');
        respond(500);
        await useSessionStore().logout();

        expect(storage.size).toBe(0);
    });

    it('avisa que la sesión venció solo si había una', async () => {
        respond(401, { message: 'Inicia sesión para continuar' });
        await expect(apiClient.get('/x')).rejects.toThrow('Inicia sesión para continuar');
        expect(expired).not.toHaveBeenCalled();

        storage.set('auth_token', 't1');
        await expect(apiClient.get('/x')).rejects.toThrow();
        expect(expired).toHaveBeenCalledOnce();
    });

    it('al actualizar una sesión vencida queda sin cuenta y sin error', async () => {
        storage.set('auth_token', 't1');
        respond(401, { message: 'Inicia sesión para continuar' });
        const session = useSessionStore();
        await session.refresh();

        expect(session.account).toBeNull();
    });

    it.each([403, 429])('muestra el mensaje de la API con estado %i', async (status) => {
        respond(status, { message: 'Motivo claro' });

        await expect(apiClient.get('/x')).rejects.toMatchObject({ message: 'Motivo claro', statusCode: status });
    });
});
