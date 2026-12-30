import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Schedule } from '@domain/models';
import { HttpScheduleRepository } from '@infrastructure/repositories/HttpScheduleRepository';
import { useScheduleStore } from './scheduleStore';

const empty: Schedule = { sessions: [], enrollments: [], spaces: [], occupied: [] };

describe('scheduleStore', () => {
    beforeEach(() => {
        vi.restoreAllMocks();
        setActivePinia(createPinia());
    });

    it('carga una semana con una sola petición', async () => {
        const get = vi.spyOn(HttpScheduleRepository.prototype, 'get').mockResolvedValue(empty);

        await useScheduleStore().showWeek('2027-03-04');

        expect(get.mock.calls).toEqual([['2027-03-01', '2027-03-07']]);
    });

    it('ignora la respuesta de una semana que ya no se muestra', async () => {
        const answers: ((schedule: Schedule) => void)[] = [];
        vi.spyOn(HttpScheduleRepository.prototype, 'get').mockImplementation(() => new Promise(resolve => answers.push(resolve)));
        const store = useScheduleStore();
        const occupied = [{ spaceId: 'a', startTime: new Date(), endTime: new Date() }];

        const first = store.showWeek('2027-03-01');
        const second = store.moveWeeks(1);
        answers[1]({ ...empty, occupied });
        await second;
        answers[0](empty);
        await first;

        expect(store.days[0]).toBe('2027-03-08');
        expect(store.schedule?.occupied).toHaveLength(1);
        expect(store.loading).toBe(false);
    });

    it('guarda el motivo si falla', async () => {
        vi.spyOn(HttpScheduleRepository.prototype, 'get').mockRejectedValue(new Error('Sin conexión'));
        const store = useScheduleStore();

        await store.showWeek('2027-03-01');

        expect(store.error).toBe('Sin conexión');
        expect(store.loading).toBe(false);
    });
});
