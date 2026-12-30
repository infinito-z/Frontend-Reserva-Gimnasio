import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { Enrollment, Schedule } from '@domain/models';
import { HttpScheduleRepository } from '@infrastructure/repositories/HttpScheduleRepository';
import { addDays, weekOf } from '../utils/gymTime';

/** La semana que muestra el calendario. */
export const useScheduleStore = defineStore('schedule', () => {
    const days = ref<string[]>([]);
    const schedule = ref<Schedule | null>(null);
    const loading = ref(false);
    const error = ref<string | null>(null);

    const repository = new HttpScheduleRepository();
    let lastRequest = 0;

    const enrollmentsBySession = computed(
        () => new Map<string, Enrollment>(schedule.value?.enrollments.map(e => [e.sessionId, e])),
    );

    /** Muestra la semana que contiene ese día. */
    function showWeek(day: string) {
        days.value = weekOf(day);
        schedule.value = null;
        return refresh();
    }

    function moveWeeks(count: number) {
        return showWeek(addDays(days.value[0], count * 7));
    }

    /** Vuelve a pedir la semana sin ocultar lo que se ve. */
    async function refresh() {
        const request = ++lastRequest;
        loading.value = true;
        error.value = null;

        try {
            const result = await repository.get(days.value[0], days.value[6]);
            // Si ya se pidió otra semana, esta respuesta llegó tarde.
            if (request === lastRequest) schedule.value = result;
        } catch (err) {
            if (request === lastRequest) error.value = err instanceof Error ? err.message : 'Error desconocido';
        } finally {
            if (request === lastRequest) loading.value = false;
        }
    }

    return { days, schedule, loading, error, enrollmentsBySession, showWeek, moveWeeks, refresh };
});
