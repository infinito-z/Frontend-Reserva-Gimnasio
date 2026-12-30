import type { Membership, MembershipPlan } from './models';

const DAY_MS = 86_400_000;
const RENEWAL_NOTICE_DAYS = 7;

/** Lo que un socio necesita saber de su membresía hoy. */
export type MembershipSummary =
    | { kind: 'none' }
    | { kind: 'expired'; endedOn: string }
    | { kind: 'upcoming'; membership: Membership }
    | {
        kind: 'current';
        membership: Membership;
        /** Último día pagado, contando las renovaciones que siguen sin interrupción. */
        paidUntil: string;
        /** 0 si vence hoy. */
        daysLeft: number;
        shouldRenew: boolean;
    };

export function summarizeMemberships(memberships: Membership[], today: string): MembershipSummary {
    const byStart = memberships.filter(m => m.status !== 'CANCELLED').sort((a, b) => a.startsOn.localeCompare(b.startsOn));
    const membership = byStart.find(m => m.status === 'ACTIVE' || m.status === 'FROZEN');
    const upcoming = byStart.filter(m => m.status === 'UPCOMING');

    if (membership) {
        let paidUntil = membership.endsOn;

        for (const next of upcoming) {
            if (daysBetween(paidUntil, next.startsOn) > 1) break;
            paidUntil = next.endsOn;
        }

        const daysLeft = daysBetween(today, paidUntil);
        return { kind: 'current', membership, paidUntil, daysLeft, shouldRenew: daysLeft <= RENEWAL_NOTICE_DAYS };
    }

    if (upcoming.length) return { kind: 'upcoming', membership: upcoming[0] };

    const last = byStart[byStart.length - 1];
    return last ? { kind: 'expired', endedOn: last.endsOn } : { kind: 'none' };
}

/** "S/ 99.90 · 1 mes · 3 por semana". */
export function describePlan(plan: MembershipPlan): string {
    const [one, many] = plan.durationUnit === 'MONTH' ? ['mes', 'meses'] : ['día', 'días'];

    return [
        formatSoles(plan.priceCents),
        `${plan.durationCount} ${plan.durationCount === 1 ? one : many}`,
        plan.weeklyLimit === null ? 'sin límite semanal' : `${plan.weeklyLimit} por semana`,
    ].join(' · ');
}

/** Sin decimales flotantes: el monto llega en céntimos. */
export function formatSoles(cents: number): string {
    const whole = Math.trunc(cents / 100).toLocaleString('en-US');
    return `S/ ${whole}.${String(cents % 100).padStart(2, '0')}`;
}

function daysBetween(from: string, to: string): number {
    return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}
