import { createRouter, createWebHistory } from 'vue-router';
import GymPage from './views/GymPage.vue';
import NotFoundPage from './views/NotFoundPage.vue';
import StartPage from './views/StartPage.vue';

export const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', name: 'start', component: StartPage },
        { path: '/g/:gym', name: 'gym', component: GymPage, props: true },
        { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage },
    ],
});

// Al salir de un gimnasio se recarga la página: así no queda en memoria ningún dato suyo.
router.beforeEach((to, from) => {
    if (from.name === 'gym' && to.params.gym !== from.params.gym) {
        window.location.assign(to.fullPath);
        return false;
    }
});
