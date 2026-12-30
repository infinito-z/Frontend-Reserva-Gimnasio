import type { GymRole } from '@domain/models';

export const roleNames: Record<GymRole, string> = {
    member: 'socio',
    instructor: 'instructor',
    reception: 'recepción',
    admin: 'administrador',
};
