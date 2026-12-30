/**
 * DOMAIN LAYER - REPOSITORY INTERFACES
 * =====================================
 * Define contratos (interfaces) para acceder a datos.
 * La implementación real está en la capa de infraestructura.
 * Esto permite invertir la dependencia: el dominio define qué necesita,
 * la infraestructura provee la implementación.
 */

import type { Account, Booking, CreateSpaceInput, DateRange, EnrollmentWithSession, Gym, HealthResponse, Invitation, GymAccess, Membership, MembershipPlan, RegisterInput, Schedule, Session, Space, SpaceSlot, SpaceType } from '../models';

/** Reservas de espacios de quien entró. */
export interface IBookingRepository {
    create(slot: SpaceSlot, notes: string): Promise<void>;
    getMine(): Promise<Booking[]>;
    cancel(id: string): Promise<void>;
}

export interface IScheduleRepository {
    /** Fechas AAAA-MM-DD del gimnasio, ambas inclusive. */
    get(from: string, to: string): Promise<Schedule>;
}

/** Inscripciones a clases de quien entró. */
export interface IEnrollmentRepository {
    /** Sin cupos, queda en la lista de espera. */
    enroll(sessionId: string): Promise<EnrollmentWithSession>;
    getMine(): Promise<EnrollmentWithSession[]>;
    cancel(id: string): Promise<void>;
}

/**
 * Contrato para el repositorio de Spaces (recurso backend)
 */
export interface ISpaceRepository {
    getAll(): Promise<Space[]>;
    getById(id: string): Promise<Space | null>;
    create(input: CreateSpaceInput): Promise<Space>;
    delete(id: string): Promise<void>;

    /**
     * GET /Spaces/available
     */
    getAvailable(range: DateRange, type?: SpaceType): Promise<Space[]>;
}

export interface IMembershipRepository {
    /** Las de quien entró, de la más reciente a la más antigua. */
    getMine(): Promise<Membership[]>;
    getPlans(): Promise<MembershipPlan[]>;
}

export interface IAuthRepository {
    register(input: RegisterInput): Promise<Session>;
    login(email: string, password: string): Promise<Session>;
    logout(): Promise<void>;
    getAccount(): Promise<Account>;
    verifyEmail(token: string): Promise<void>;
    resendVerification(): Promise<void>;
    forgotPassword(email: string): Promise<void>;
    resetPassword(token: string, email: string, password: string): Promise<void>;
    joinGym(slug: string): Promise<GymAccess>;
    getInvitation(token: string): Promise<Invitation | null>;
    acceptInvitation(token: string): Promise<GymAccess>;
}

export interface IGymRepository {
    getBySlug(slug: string): Promise<Gym | null>;
}

export interface IHealthRepository {
    check(): Promise<HealthResponse>;
}
