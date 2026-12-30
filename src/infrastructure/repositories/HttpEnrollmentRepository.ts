import type { EnrollmentWithSession } from '@domain/models';
import type { IEnrollmentRepository } from '@domain/repositories';
import { apiClient } from '../http/apiClient';
import { gymPath } from '../http/gymPath';
import { ScheduleMapper, type EnrollmentWithSessionDTO } from '../mappers';

export class HttpEnrollmentRepository implements IEnrollmentRepository {
    async enroll(sessionId: string): Promise<EnrollmentWithSession> {
        const response = await apiClient.post<EnrollmentWithSessionDTO>(gymPath(`/sessions/${sessionId}/enrollments`));
        return ScheduleMapper.toEnrollmentWithSession(response.data);
    }

    async getMine(): Promise<EnrollmentWithSession[]> {
        const response = await apiClient.get<EnrollmentWithSessionDTO[]>(gymPath('/enrollments/mine'));
        return response.data.map(dto => ScheduleMapper.toEnrollmentWithSession(dto));
    }

    async cancel(id: string): Promise<void> {
        await apiClient.delete(gymPath(`/enrollments/${id}`));
    }
}
