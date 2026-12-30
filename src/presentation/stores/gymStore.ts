import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Gym } from '@domain/models';
import { GymService } from '@application/services/GymService';
import { setCurrentGym } from '@infrastructure/http/gymPath';
import { HttpGymRepository } from '@infrastructure/repositories/HttpGymRepository';

export const useGymStore = defineStore('gym', () => {
    const gym = ref<Gym | null>(null);
    const status = ref<'loading' | 'ready' | 'not-found' | 'error'>('loading');
    const error = ref<string | null>(null);

    const gymService = new GymService(new HttpGymRepository());

    async function load(slug: string) {
        status.value = 'loading';
        error.value = null;
        gym.value = null;
        setCurrentGym(null);

        try {
            gym.value = await gymService.getGym(slug);

            if (gym.value) setCurrentGym(gym.value.slug);
            status.value = gym.value ? 'ready' : 'not-found';
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Error desconocido';
            status.value = 'error';
        }
    }

    return { gym, status, error, load };
});
