import type { Schedule } from '@domain/models';
import type { IScheduleRepository } from '@domain/repositories';
import { apiClient } from '../http/apiClient';
import { gymPath } from '../http/gymPath';
import { ScheduleMapper, type ScheduleDTO } from '../mappers';

export class HttpScheduleRepository implements IScheduleRepository {
    async get(from: string, to: string): Promise<Schedule> {
        const response = await apiClient.get<ScheduleDTO>(gymPath('/schedule'), { params: { from, to } });
        return ScheduleMapper.toDomain(response.data);
    }
}
