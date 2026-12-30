import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Booking, EnrollmentWithSession } from '@domain/models';
import { HttpBookingRepository } from '@infrastructure/repositories/HttpBookingRepository';
import { HttpEnrollmentRepository } from '@infrastructure/repositories/HttpEnrollmentRepository';

/** Clases y espacios de quien entró. */
export const useBookingStore = defineStore('booking', () => {
    const bookings = ref<Booking[]>([]);
    const enrollments = ref<EnrollmentWithSession[]>([]);
    const loading = ref(false);
    const error = ref<string | null>(null);

    const bookingRepository = new HttpBookingRepository();
    const enrollmentRepository = new HttpEnrollmentRepository();

    function load() {
        return run(async () => {
            [bookings.value, enrollments.value] = await Promise.all([bookingRepository.getMine(), enrollmentRepository.getMine()]);
        });
    }

    function cancelBooking(id: string) {
        return run(async () => {
            await bookingRepository.cancel(id);
            bookings.value = await bookingRepository.getMine();
        });
    }

    function cancelEnrollment(id: string) {
        return run(async () => {
            await enrollmentRepository.cancel(id);
            enrollments.value = await enrollmentRepository.getMine();
        });
    }

    async function run(action: () => Promise<void>) {
        loading.value = true;
        error.value = null;

        try {
            await action();
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Error desconocido';
        } finally {
            loading.value = false;
        }
    }

    return { bookings, enrollments, loading, error, load, cancelBooking, cancelEnrollment };
});
