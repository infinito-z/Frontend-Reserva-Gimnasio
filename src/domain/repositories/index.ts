/**
 * DOMAIN LAYER - REPOSITORY INTERFACES
 * =====================================
 * Define contratos (interfaces) para acceder a datos.
 * La implementación real está en la capa de infraestructura.
 * Esto permite invertir la dependencia: el dominio define qué necesita,
 * la infraestructura provee la implementación.
 */

import type { Booking, ClassSchedule, GymClass, DateRange, Space, CreateSpaceInput, SpaceType, HealthResponse, Gym, Account, Invitation, Membership, RegisterInput, Session } from '../models';

/** Datos para reservar. La API toma a la persona de la sesión. */
export type NewBooking = Pick<Booking, 'scheduleId' | 'notes'>;

/**
 * Contrato para el repositorio de reservas
 * Define todas las operaciones de persistencia relacionadas con reservas
 */
export interface IBookingRepository {
    /**
     * Crea una nueva reserva
     * @param booking - Datos de la reserva a crear
     * @param startDateTime - Fecha/hora de inicio (opcional)
     * @param endDateTime - Fecha/hora de fin (opcional)
     * @returns Promesa con la reserva creada
     */
    create(
        booking: NewBooking,
        startDateTime?: Date,
        endDateTime?: Date
    ): Promise<Booking>;

    /**
     * Obtiene una reserva por su ID
     * @param id - ID de la reserva
     */
    getById(id: string): Promise<Booking | null>;

    /**
     * Obtiene las reservas de quien entró
     */
    getMine(): Promise<Booking[]>;

    /**
     * Cancela una reserva existente
     * @param bookingId - ID de la reserva a cancelar
     */
    cancel(bookingId: string): Promise<Booking>;

    /**
     * Actualiza una reserva
     */
    update(id: string, booking: Partial<Booking>): Promise<Booking>;
}

/**
 * Contrato para el repositorio de horarios de clases
 */
export interface IScheduleRepository {
    /**
     * Obtiene horarios disponibles en un rango de fechas
     * @param range - Rango de fechas a consultar
     */
    getAvailableSchedules(range: DateRange): Promise<ClassSchedule[]>;

    /**
     * Obtiene un horario específico por ID
     */
    getById(id: string): Promise<ClassSchedule | null>;

    /**
     * Actualiza la disponibilidad de un horario
     */
    updateAvailability(scheduleId: string, availableSpots: number): Promise<ClassSchedule>;
}

/**
 * Contrato para el repositorio de clases de gimnasio
 */
export interface IClassRepository {
    /**
     * Obtiene todas las clases disponibles
     */
    getAll(): Promise<GymClass[]>;

    /**
     * Obtiene una clase por su ID
     */
    getById(id: string): Promise<GymClass | null>;

    /**
     * Busca clases por etiquetas (tags)
     */
    searchByTags(tags: string[]): Promise<GymClass[]>;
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

export interface IAuthRepository {
    register(input: RegisterInput): Promise<Session>;
    login(email: string, password: string): Promise<Session>;
    logout(): Promise<void>;
    getAccount(): Promise<Account>;
    verifyEmail(token: string): Promise<void>;
    resendVerification(): Promise<void>;
    forgotPassword(email: string): Promise<void>;
    resetPassword(token: string, email: string, password: string): Promise<void>;
    joinGym(slug: string): Promise<Membership>;
    getInvitation(token: string): Promise<Invitation | null>;
    acceptInvitation(token: string): Promise<Membership>;
}

export interface IGymRepository {
    getBySlug(slug: string): Promise<Gym | null>;
}

export interface IHealthRepository {
    check(): Promise<HealthResponse>;
}
