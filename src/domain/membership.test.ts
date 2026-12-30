import { describe, expect, it } from 'vitest';
import { describePlan, formatSoles, summarizeMemberships } from './membership';
import type { Membership } from './models';

const membership = (status: Membership['status'], startsOn: string, endsOn: string): Membership => ({
    id: startsOn, planName: 'Mensual', status, startsOn, endsOn, weeklyLimit: null, freeze: null,
});

describe('summarizeMemberships', () => {
    const today = '2027-03-10';
    const active = membership('ACTIVE', '2027-03-01', '2027-03-31');

    it('sin membresías, o solo anuladas', () => {
        expect(summarizeMemberships([], today)).toEqual({ kind: 'none' });
        expect(summarizeMemberships([membership('CANCELLED', '2027-03-01', '2027-03-31')], today)).toEqual({ kind: 'none' });
    });

    it('vencida: muestra la última', () => {
        const old = [membership('EXPIRED', '2027-02-01', '2027-02-28'), membership('EXPIRED', '2027-01-01', '2027-01-31')];
        expect(summarizeMemberships(old, today)).toEqual({ kind: 'expired', endedOn: '2027-02-28' });
    });

    it('vencida, pero con otra pagada por empezar', () => {
        const next = membership('UPCOMING', '2027-03-15', '2027-04-14');
        expect(summarizeMemberships([next, membership('EXPIRED', '2027-02-01', '2027-02-28')], today)).toEqual({ kind: 'upcoming', membership: next });
    });

    it('cuenta las renovaciones seguidas y se detiene en un hueco', () => {
        const renewals = [
            membership('UPCOMING', '2027-06-15', '2027-07-14'),
            membership('UPCOMING', '2027-04-01', '2027-04-30'),
            active,
        ];
        expect(summarizeMemberships(renewals, today)).toMatchObject({ kind: 'current', membership: active, paidUntil: '2027-04-30', daysLeft: 51, shouldRenew: false });
    });

    it.each([['2027-03-23', 8, false], ['2027-03-24', 7, true], ['2027-03-31', 0, true]])('el %s quedan %i días', (day, daysLeft, shouldRenew) => {
        expect(summarizeMemberships([active], day)).toMatchObject({ daysLeft, shouldRenew });
    });

    it('congelada sigue siendo la actual', () => {
        expect(summarizeMemberships([membership('FROZEN', '2027-03-01', '2027-04-10')], today)).toMatchObject({ kind: 'current', paidUntil: '2027-04-10' });
    });
});

it('escribe montos y planes', () => {
    expect(formatSoles(123405)).toBe('S/ 1,234.05');
    expect(formatSoles(9990)).toBe('S/ 99.90');
    expect(describePlan({ id: 'p', name: 'x', priceCents: 9990, durationCount: 1, durationUnit: 'MONTH', weeklyLimit: 3 })).toBe('S/ 99.90 · 1 mes · 3 por semana');
    expect(describePlan({ id: 'p', name: 'x', priceCents: 1000, durationCount: 15, durationUnit: 'DAY', weeklyLimit: null })).toBe('S/ 10.00 · 15 días · sin límite semanal');
});
