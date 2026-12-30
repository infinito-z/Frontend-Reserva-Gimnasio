import type { Booking, SpaceSlot } from '@domain/models';
import type { IBookingRepository } from '@domain/repositories';
import { apiClient } from '../http/apiClient';
import { gymPath } from '../http/gymPath';
import { BookingMapper, type BookingDTO } from '../mappers';

export class HttpBookingRepository implements IBookingRepository {
    async create(slot: SpaceSlot, notes: string): Promise<void> {
        await apiClient.post(gymPath('/bookings'), {
            spaceId: slot.space.id,
            startDateTime: slot.startTime.toISOString(),
            endDateTime: slot.endTime.toISOString(),
            notes: notes.trim() || undefined,
        });
    }

    async getMine(): Promise<Booking[]> {
        const response = await apiClient.get<BookingDTO[]>(gymPath('/bookings/mine'));
        return response.data.map(dto => BookingMapper.toDomain(dto));
    }

    async cancel(id: string): Promise<void> {
        await apiClient.delete(gymPath(`/bookings/${id}`));
    }
}
