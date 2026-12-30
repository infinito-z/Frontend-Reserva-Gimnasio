import type { ClassSession, Enrollment, Schedule, SpaceSlot } from './models';

/** Espacios sin reservas ni clases durante todo el período. */
export function freeSpaces(schedule: Schedule, startTime: Date, endTime: Date): SpaceSlot[] {
    const taken = new Set(
        schedule.occupied.filter(o => o.startTime < endTime && o.endTime > startTime).map(o => o.spaceId),
    );

    return schedule.spaces.filter(s => !taken.has(s.id)).map(space => ({ space, startTime, endTime }));
}

/** Cupos que puede tomar alguien ahora. */
export function freeSpots(session: ClassSession): number {
    return Math.max(0, session.capacity - session.confirmedCount);
}

/** Si aún admite inscribirse o retirarse. */
export function isOpen(session: ClassSession, now: Date): boolean {
    return !session.cancelled && session.startTime > now;
}

export function enrollmentLabel(enrollment: Enrollment): string {
    return enrollment.status === 'CONFIRMED' ? 'Inscrito' : `En espera: puesto ${enrollment.waitlistPosition}`;
}
