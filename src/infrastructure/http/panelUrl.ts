import { apiClient } from './apiClient';

/** Panel de administración de un gimnasio. Está en el servidor de la API, no en este frontend. */
export function panelUrl(gym: string): string {
    return new URL(`/panel/g/${encodeURIComponent(gym)}`, apiClient.defaults.baseURL).href;
}
