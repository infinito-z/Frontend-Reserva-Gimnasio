import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Account, RegisterInput, Session } from '@domain/models';
import { ApiError } from '@infrastructure/http/apiClient';
import { clearSessionToken, getSessionToken, setSessionToken } from '@infrastructure/http/sessionToken';
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';

export const useSessionStore = defineStore('session', () => {
    const account = ref<Account | null>(null);
    const auth = new HttpAuthRepository();

    function start(session: Session) {
        setSessionToken(session.token);
        account.value = session.user;
    }

    function clear() {
        clearSessionToken();
        account.value = null;
    }

    async function login(email: string, password: string) {
        start(await auth.login(email, password));
    }

    async function register(input: RegisterInput) {
        start(await auth.register(input));
    }

    /** Trae la cuenta y sus gimnasios. Sin sesión no hace nada. */
    async function refresh() {
        if (!getSessionToken()) {
            account.value = null;
            return;
        }

        try {
            account.value = await auth.getAccount();
        } catch (err) {
            if (!(err instanceof ApiError && err.statusCode === 401)) throw err;
            clear();
        }
    }

    async function logout() {
        try {
            await auth.logout();
        } catch {
            // Sin conexión también se sale de este navegador; el token vence solo.
        } finally {
            clear();
        }
    }

    return { account, login, register, refresh, logout, clear };
});
