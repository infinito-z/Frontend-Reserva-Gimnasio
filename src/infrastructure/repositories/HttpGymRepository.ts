import type { IGymRepository } from '@domain/repositories';
import type { Gym } from '@domain/models';
import { apiClient, ApiError } from '../http/apiClient';

export class HttpGymRepository implements IGymRepository {
    async getBySlug(slug: string): Promise<Gym | null> {
        try {
            const response = await apiClient.get<Gym>(`/gyms/${encodeURIComponent(slug)}`);
            return response.data;
        } catch (error) {
            if (error instanceof ApiError && error.statusCode === 404) return null;
            throw error;
        }
    }
}
