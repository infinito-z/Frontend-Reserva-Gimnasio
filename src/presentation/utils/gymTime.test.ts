import { describe, expect, it } from 'vitest';
import { addDays, dayOf, formatDay, formatTime, instantAt, weekOf } from './gymTime';

const lima = 'America/Lima';
const newYork = 'America/New_York';

describe('hora del gimnasio', () => {
    it('usa el día del gimnasio y no el de UTC ni el del navegador', () => {
        const instant = new Date('2026-12-30T03:00:00Z');

        expect(dayOf(instant, lima)).toBe('2026-12-29');
        expect(dayOf(instant, 'Europe/Madrid')).toBe('2026-12-30');
        expect(formatTime(instant, lima)).toBe('22:00');
        expect(formatTime(instant, 'Europe/Madrid')).toBe('04:00');
    });

    it.each(['2027-03-01', '2027-03-04', '2027-03-07'])('la semana de %s va de lunes a domingo', (day) => {
        const week = weekOf(day);

        expect([week[0], week[6], week.length]).toEqual(['2027-03-01', '2027-03-07', 7]);
    });

    it('cruza meses y años', () => {
        expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
        expect(weekOf('2027-01-01')[0]).toBe('2026-12-28');
    });

    it('convierte la hora del gimnasio en un instante, también al cambiar el horario de verano', () => {
        expect(instantAt('2027-03-01', 20, lima).toISOString()).toBe('2027-03-02T01:00:00.000Z');
        // Nueva York adelanta el reloj el 14 de marzo de 2027.
        expect(instantAt('2027-03-13', 9, newYork).toISOString()).toBe('2027-03-13T14:00:00.000Z');
        expect(instantAt('2027-03-14', 9, newYork).toISOString()).toBe('2027-03-14T13:00:00.000Z');
    });

    it('escribe un día sin moverlo por la zona horaria', () => {
        expect(formatDay('2027-03-01', { weekday: 'long', day: 'numeric' })).toBe('lunes 1');
    });
});
