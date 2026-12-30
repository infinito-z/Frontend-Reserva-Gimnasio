import 'vue-router';
import { createRouter, createWebHistory } from 'vue-router';
import { onSessionExpired } from '@infrastructure/http/apiClient';
import { getSessionToken } from '@infrastructure/http/sessionToken';
import { checkAccess } from './navigation';
import { useSessionStore } from './stores/sessionStore';
import GymPage from './views/GymPage.vue';
import NotFoundPage from './views/NotFoundPage.vue';
import StartPage from './views/StartPage.vue';
import ForgotPasswordPage from './views/auth/ForgotPasswordPage.vue';
import InvitationPage from './views/auth/InvitationPage.vue';
import LoginPage from './views/auth/LoginPage.vue';
import RegisterPage from './views/auth/RegisterPage.vue';
import ResetPasswordPage from './views/auth/ResetPasswordPage.vue';
import VerifyEmailPage from './views/auth/VerifyEmailPage.vue';

declare module 'vue-router' {
    interface RouteMeta {
        /** "session" exige haber entrado; "guest" es solo para quien no ha entrado. */
        access?: 'session' | 'guest';
    }
}

// Las direcciones de los enlaces por correo también están en el backend (app/Notifications).
export const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', name: 'start', component: StartPage },
        { path: '/entrar', name: 'login', component: LoginPage, meta: { access: 'guest' } },
        { path: '/registro', name: 'register', component: RegisterPage, meta: { access: 'guest' } },
        { path: '/recuperar', name: 'forgot-password', component: ForgotPasswordPage },
        { path: '/cambiar-contrasena/:token', name: 'reset-password', component: ResetPasswordPage, props: true },
        { path: '/verificar-correo/:token', name: 'verify-email', component: VerifyEmailPage, props: true },
        { path: '/invitacion/:token', name: 'invitation', component: InvitationPage, props: true },
        { path: '/g/:gym', name: 'gym', component: GymPage, props: true, meta: { access: 'session' } },
        { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage },
    ],
});

router.beforeEach((to) => checkAccess(to, getSessionToken() !== null));

// Al salir de un gimnasio se recarga la página: así no queda en memoria ningún dato suyo.
router.beforeEach((to, from) => {
    if (from.name === 'gym' && to.params.gym !== from.params.gym) {
        window.location.assign(to.fullPath);
        return false;
    }
});

onSessionExpired(() => {
    useSessionStore().clear();

    const { fullPath, meta } = router.currentRoute.value;
    if (meta.access === 'session') {
        router.push({ name: 'login', query: { volver: fullPath } });
    }
});
