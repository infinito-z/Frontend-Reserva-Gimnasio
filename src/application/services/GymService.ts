import type { IGymRepository } from '@domain/repositories';
import type { Gym } from '@domain/models';

export class GymService {
    constructor(private readonly gymRepository: IGymRepository) { }

    getGym(slug: string): Promise<Gym | null> {
        return this.gymRepository.getBySlug(slug);
    }
}
