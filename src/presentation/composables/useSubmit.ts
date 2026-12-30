import { ref } from 'vue';
import { ApiError } from '@infrastructure/http/apiClient';

/** Estado de un formulario que se envía a la API: en curso, error general y errores por campo. */
export function useSubmit() {
    const submitting = ref(false);
    const error = ref<string | null>(null);
    const fieldErrors = ref<Record<string, string[]>>({});

    /** Devuelve si terminó bien. Ignora un segundo envío mientras hay uno en curso. */
    async function submit(action: () => Promise<unknown>): Promise<boolean> {
        if (submitting.value) return false;

        submitting.value = true;
        error.value = null;
        fieldErrors.value = {};

        try {
            await action();
            return true;
        } catch (err) {
            if (err instanceof ApiError && err.validationErrors) fieldErrors.value = err.validationErrors;
            else error.value = err instanceof Error ? err.message : 'Error desconocido';
            return false;
        } finally {
            submitting.value = false;
        }
    }

    return { submitting, error, fieldErrors, submit };
}
