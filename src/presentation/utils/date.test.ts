import { describe, expect, it } from 'vitest';
import { toLocalDateKey } from './date';

// Las pruebas corren en America/Lima (ver vite.config.js).
describe('toLocalDateKey', () => {
    it('mantiene el día después de las 19:00 en Perú', () => {
        const date = new Date('2026-12-29T22:00:00-05:00');

        expect(date.toISOString()).toContain('2026-12-30');
        expect(toLocalDateKey(date)).toBe('2026-12-29');
    });

    it('completa con ceros el mes y el día', () => {
        expect(toLocalDateKey(new Date(2027, 0, 5))).toBe('2027-01-05');
    });
});
