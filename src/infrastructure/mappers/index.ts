/** Convierten las respuestas de la API en modelos del dominio. */

import type { Booking, ClassSession, Difficulty, Enrollment, EnrollmentWithSession, Schedule, Space } from '@domain/models';

export interface BookingDTO {
    id: string;
    spaceId: string;
    spaceName: string;
    startDateTime: string;
    endDateTime: string;
    status: Booking['status'];
    notes: string | null;
}

export interface SpaceDTO {
    id: string;
    name: string;
    description: string;
    capacity: number;
    type: string;
    isActive: boolean;
}

export interface ClassSessionDTO {
    id: string;
    name: string;
    description: string;
    difficulty: Difficulty;
    instructorName: string;
    spaceId: string;
    spaceName: string;
    startDateTime: string;
    endDateTime: string;
    capacity: number;
    confirmedCount: number;
    waitlistedCount: number;
    status: 'SCHEDULED' | 'CANCELLED';
}

export interface EnrollmentDTO {
    id: string;
    sessionId: string;
    status: Enrollment['status'];
    waitlistPosition: number | null;
}

export interface EnrollmentWithSessionDTO extends EnrollmentDTO {
    session: ClassSessionDTO;
}

export interface ScheduleDTO {
    sessions: ClassSessionDTO[];
    enrollments: EnrollmentDTO[];
    spaces: SpaceDTO[];
    occupied: { spaceId: string; startDateTime: string; endDateTime: string }[];
}

export class BookingMapper {
    static toDomain(dto: BookingDTO): Booking {
        return {
            id: dto.id,
            spaceName: dto.spaceName,
            status: dto.status,
            startTime: new Date(dto.startDateTime),
            endTime: new Date(dto.endDateTime),
            notes: dto.notes ?? undefined,
        };
    }
}

export class SpaceMapper {
    static toSpace(dto: SpaceDTO): Space {
        return {
            id: dto.id,
            name: dto.name,
            description: dto.description,
            capacity: dto.capacity,
            type: dto.type,
            isActive: dto.isActive,
        };
    }

    static toSpaceList(dtos: SpaceDTO[]): Space[] {
        return dtos.map(dto => this.toSpace(dto));
    }
}

export class ScheduleMapper {
    static toDomain(dto: ScheduleDTO): Schedule {
        return {
            sessions: dto.sessions.map(s => this.toSession(s)),
            enrollments: dto.enrollments.map(e => this.toEnrollment(e)),
            spaces: SpaceMapper.toSpaceList(dto.spaces),
            occupied: dto.occupied.map(o => ({
                spaceId: o.spaceId,
                startTime: new Date(o.startDateTime),
                endTime: new Date(o.endDateTime),
            })),
        };
    }

    static toEnrollmentWithSession(dto: EnrollmentWithSessionDTO): EnrollmentWithSession {
        return { ...this.toEnrollment(dto), session: this.toSession(dto.session) };
    }

    private static toEnrollment(dto: EnrollmentDTO): Enrollment {
        return { id: dto.id, sessionId: dto.sessionId, status: dto.status, waitlistPosition: dto.waitlistPosition };
    }

    private static toSession(dto: ClassSessionDTO): ClassSession {
        const { startDateTime, endDateTime, status, ...rest } = dto;

        return {
            ...rest,
            startTime: new Date(startDateTime),
            endTime: new Date(endDateTime),
            cancelled: status === 'CANCELLED',
        };
    }
}
