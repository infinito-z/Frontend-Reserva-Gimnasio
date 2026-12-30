/**
 * Clave AAAA-MM-DD del día en hora local. Con toISOString() el día cambia antes de medianoche
 * en zonas detrás de UTC: en Perú, a las 19:00.
 */
export function toLocalDateKey(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}
