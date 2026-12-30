import { expect, it } from 'vitest';
import { panelUrl } from './panelUrl';

it('apunta al servidor de la API', () => {
    expect(panelUrl('gimnasio-central')).toBe('http://localhost:8000/panel/g/gimnasio-central');
});
