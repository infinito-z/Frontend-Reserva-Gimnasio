/**
 * DOMAIN LAYER - MODELS
 * =====================
 * Este directorio contiene las entidades de negocio puras.
 * NO tienen dependencias con frameworks externos.
 * Representan los conceptos fundamentales del dominio de reservas de gimnasio.
 */

/** Rol de una persona en un gimnasio. */
export type GymRole = 'member' | 'instructor' | 'reception' | 'admin';

/** Gimnasio al que pertenece quien entró. */
export interface GymAccess {
    slug: string;
    name: string;
    role: GymRole;
    suspended: boolean;
}

/** Cuenta de quien entró. Es la misma en todos sus gimnasios. */
export interface Account {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    gyms: GymAccess[];
}

export interface Session {
    token: string;
    user: Account;
}

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

/** Invitación para trabajar en un gimnasio. */
export interface Invitation {
    gym: Gym;
    email: string;
    role: GymRole;
    expiresAt: string;
}

export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

/** Período pagado. Las fechas son días del gimnasio, AAAA-MM-DD, ambos inclusive. */
export interface Membership {
    id: string;
    planName: string;
    status: 'UPCOMING' | 'ACTIVE' | 'FROZEN' | 'EXPIRED' | 'CANCELLED';
    startsOn: string;
    endsOn: string;
    /** Clases y espacios por semana. Vacío: sin límite. */
    weeklyLimit: number | null;
    /** Congelamiento en curso o programado. */
    freeze: { startsOn: string; endsOn: string } | null;
}

/** Plan a la venta en un gimnasio. */
export interface MembershipPlan {
    id: string;
    name: string;
    priceCents: number;
    durationCount: number;
    durationUnit: 'DAY' | 'MONTH';
    weeklyLimit: number | null;
}

/** Una clase en una fecha concreta. */
export interface ClassSession {
    id: string;
    name: string;
    description: string;
    difficulty: Difficulty;
    instructorName: string;
    spaceId: string;
    spaceName: string;
    startTime: Date;
    endTime: Date;
    capacity: number;
    confirmedCount: number;
    waitlistedCount: number;
    cancelled: boolean;
}

/** Lugar de quien entró en una clase: con cupo o en la lista de espera. */
export interface Enrollment {
    id: string;
    sessionId: string;
    status: 'CONFIRMED' | 'WAITLISTED';
    /** 1 para quien recibe el próximo cupo. */
    waitlistPosition: number | null;
}

export interface EnrollmentWithSession extends Enrollment {
    session: ClassSession;
}

/** Tramo en que un espacio no está libre, por una reserva o por una clase. */
export interface OccupiedPeriod {
    spaceId: string;
    startTime: Date;
    endTime: Date;
}

/** Todo lo que muestra el calendario en un período. */
export interface Schedule {
    sessions: ClassSession[];
    enrollments: Enrollment[];
    spaces: Space[];
    occupied: OccupiedPeriod[];
}

/** Un espacio completo en un horario, para reservarlo. */
export interface SpaceSlot {
    space: Space;
    startTime: Date;
    endTime: Date;
}

/** Reserva de un espacio completo. */
export interface Booking {
    id: string;
    spaceName: string;
    status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    startTime: Date;
    endTime: Date;
    notes?: string;
}

/**
 * Tipos de valor: Rango de fechas para consultas
 */
export interface DateRange {
    startDate: Date;
    endDate: Date;
}

/**
 * Modelo de dominio: Space (recurso del backend /Spaces)
 */
export interface Space {
    id: string;
    name: string;
    description: string;
    capacity: number;
    type: string;
    isActive: boolean;
}

/**
 * Backend espera SpaceType como int (enum)
 * 1 Desk, 2 MeetingRoom, 3 GymArea, 4 TrainingZone, 5 PrivateOffice, 6 Locker
 */
export type SpaceType = 1 | 2 | 3 | 4 | 5 | 6;

export interface CreateSpaceInput {
    name: string;
    description: string;
    capacity: number;
    type: SpaceType;
}

export interface HealthResponse {
    status: string;
    timestamp: Date;
}


/**
 * Gimnasio de la plataforma
 */
export interface Gym {
    slug: string; // identificador en la URL
    name: string;
    timezone: string; // zona horaria IANA
}
