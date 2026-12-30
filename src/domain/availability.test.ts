import { describe, expect, it } from 'vitest';
import { enrollmentLabel, freeSpaces, freeSpots, isOpen } from './availability';
import type { ClassSession, Schedule } from './models';

const at = (time: string) => new Date(`2027-03-01T${time}:00Z`);
const space = (id: string) => ({ id, name: id, description: '', capacity: 5, type: 'GymArea', isActive: true });
const session = (changes: Partial<ClassSession> = {}) =>
    ({ capacity: 3, confirmedCount: 1, cancelled: false, startTime: at('10:00'), ...changes }) as ClassSession;

describe('disponibilidad', () => {
    const schedule: Schedule = {
        sessions: [],
        enrollments: [],
        spaces: [space('a'), space('b')],
        occupied: [{ spaceId: 'a', startTime: at('10:00'), endTime: at('11:00') }],
    };

    it.each([
        ['10:00', '11:00', ['b']],
        ['10:30', '11:30', ['b']],
        ['09:30', '10:30', ['b']],
        ['09:00', '12:00', ['b']],
        ['11:00', '12:00', ['a', 'b']],
        ['09:00', '10:00', ['a', 'b']],
    ])('de %s a %s', (start, end, expected) => {
        expect(freeSpaces(schedule, at(start), at(end)).map(slot => slot.space.id)).toEqual(expected);
    });

    it('cuenta los cupos libres', () => {
        expect(freeSpots(session())).toBe(2);
        expect(freeSpots(session({ confirmedCount: 3 }))).toBe(0);
    });

    it('una clase admite cambios hasta que empieza o se cancela', () => {
        expect(isOpen(session(), at('09:59'))).toBe(true);
        expect(isOpen(session(), at('10:00'))).toBe(false);
        expect(isOpen(session({ cancelled: true }), at('09:00'))).toBe(false);
    });

    it('explica el lugar de la persona', () => {
        const enrollment = { id: 'e', sessionId: 's' };

        expect(enrollmentLabel({ ...enrollment, status: 'CONFIRMED', waitlistPosition: null })).toBe('Inscrito');
        expect(enrollmentLabel({ ...enrollment, status: 'WAITLISTED', waitlistPosition: 2 })).toBe('En espera: puesto 2');
    });
});
