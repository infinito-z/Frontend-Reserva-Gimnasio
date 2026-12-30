import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../http/apiClient';
import { setCurrentGym } from '../http/gymPath';
import { HttpBookingRepository } from './HttpBookingRepository';
import { HttpClassRepository } from './HttpClassRepository';
import { HttpScheduleRepository } from './HttpScheduleRepository';
import { HttpSpaceRepository } from './HttpSpaceRepository';

const tomorrow = new Date(Date.now() + 86_400_000);
const later = new Date(tomorrow.getTime() + 3_600_000);
const item = { id: 'b1', spaceId: 's1', status: 'CONFIRMED', type: 'GymArea' };

const requests: Record<string, () => Promise<unknown>> = {
    'listar espacios': () => new HttpSpaceRepository().getAll(),
    'consultar espacio': () => new HttpSpaceRepository().getById('s1'),
    'crear espacio': () => new HttpSpaceRepository().create({ name: 'A', description: '', capacity: 1, type: 3 }),
    'eliminar espacio': () => new HttpSpaceRepository().delete('s1'),
    'espacios disponibles': () => new HttpSpaceRepository().getAvailable({ startDate: tomorrow, endDate: later }),
    'listar clases': () => new HttpClassRepository().getAll(),
    'consultar clase': () => new HttpClassRepository().getById('s1'),
    'horarios': () => new HttpScheduleRepository().getAvailableSchedules({ startDate: tomorrow, endDate: tomorrow }),
    'consultar horario': () => new HttpScheduleRepository().getById('s1'),
    'crear reserva': () => new HttpBookingRepository().create({ userId: 'u1', scheduleId: 's1', status: 'PENDING' }, tomorrow, later),
    'consultar reserva': () => new HttpBookingRepository().getById('b1'),
    'reservas del usuario': () => new HttpBookingRepository().getByUserId('u1'),
    'cancelar reserva': () => new HttpBookingRepository().cancel('b1'),
};

describe('peticiones por gimnasio', () => {
    const urls: string[] = [];
    const originalAdapter = apiClient.defaults.adapter;

    beforeEach(() => {
        urls.length = 0;
        vi.stubGlobal('localStorage', { getItem: () => null });
        apiClient.defaults.adapter = async (config) => {
            const url = config.url ?? '';
            urls.push(url);
            const isList = /\/(spaces|available|user\/u1)$/.test(url) && config.method === 'get';
            return { data: isList ? [] : item, status: 200, statusText: 'OK', headers: {}, config };
        };
    });

    afterEach(() => {
        apiClient.defaults.adapter = originalAdapter;
        setCurrentGym(null);
        vi.unstubAllGlobals();
    });

    it.each(Object.entries(requests))('%s usa el gimnasio actual', async (_name, request) => {
        setCurrentGym('central');
        await request();

        expect(urls.length).toBeGreaterThan(0);
        for (const url of urls) expect(url).toMatch(/^\/gyms\/central\/(spaces|bookings)/);
    });

    it.each(Object.entries(requests))('%s falla sin gimnasio', async (_name, request) => {
        await expect(request()).rejects.toThrow('No hay un gimnasio seleccionado');
        expect(urls).toEqual([]);
    });
});
