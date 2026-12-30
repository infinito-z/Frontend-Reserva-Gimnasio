/**
 * Fechas y horas en la zona del gimnasio, que puede no ser la de quien mira.
 * Un día se representa como AAAA-MM-DD.
 */

const DAY_MS = 86_400_000;

/** Día del gimnasio al que pertenece un instante. */
export function dayOf(date: Date, timeZone: string): string {
    // sv-SE escribe las fechas como AAAA-MM-DD.
    return date.toLocaleDateString('sv-SE', { timeZone });
}

export function addDays(day: string, count: number): string {
    return new Date(Date.parse(day) + count * DAY_MS).toISOString().slice(0, 10);
}

/** Los siete días de la semana de ese día, de lunes a domingo. */
export function weekOf(day: string): string[] {
    const sinceMonday = (new Date(day).getUTCDay() + 6) % 7;
    return Array.from({ length: 7 }, (_, i) => addDays(day, i - sinceMonday));
}

/** Instante en que el reloj del gimnasio marca esa hora de ese día. */
export function instantAt(day: string, hour: number, timeZone: string): Date {
    const wallClock = Date.parse(day) + hour * 3_600_000;
    // La segunda pasada corrige los días en que cambia el horario de verano.
    const estimate = wallClock - offsetAt(wallClock, timeZone);
    return new Date(wallClock - offsetAt(estimate, timeZone));
}

export function formatTime(date: Date, timeZone: string): string {
    return date.toLocaleTimeString('es-ES', { timeZone, hour: '2-digit', minute: '2-digit' });
}

export function formatDate(date: Date, timeZone: string): string {
    return date.toLocaleDateString('es-ES', { timeZone, weekday: 'long', day: 'numeric', month: 'long' });
}

export function formatDay(day: string, options: Intl.DateTimeFormatOptions): string {
    return new Date(day).toLocaleDateString('es-ES', { ...options, timeZone: 'UTC' });
}

/** Diferencia con UTC en milisegundos. */
function offsetAt(instant: number, timeZone: string): number {
    const local = new Date(instant).toLocaleString('sv-SE', { timeZone });
    return Date.parse(`${local.replace(' ', 'T')}Z`) - Math.floor(instant / 1000) * 1000;
}
