import type { IAuthRepository } from '@domain/repositories';
import type { Account, Invitation, Membership, RegisterInput, Session } from '@domain/models';
import { apiClient, ApiError } from '../http/apiClient';

export class HttpAuthRepository implements IAuthRepository {
    async register(input: RegisterInput): Promise<Session> {
        return (await apiClient.post<Session>('/auth/register', input)).data;
    }

    async login(email: string, password: string): Promise<Session> {
        return (await apiClient.post<Session>('/auth/login', { email, password })).data;
    }

    async logout(): Promise<void> {
        await apiClient.post('/auth/logout');
    }

    async getAccount(): Promise<Account> {
        return (await apiClient.get<Account>('/auth/me')).data;
    }

    async verifyEmail(token: string): Promise<void> {
        await apiClient.post('/auth/verify-email', { token });
    }

    async resendVerification(): Promise<void> {
        await apiClient.post('/auth/verify-email/resend');
    }

    async forgotPassword(email: string): Promise<void> {
        await apiClient.post('/auth/forgot-password', { email });
    }

    async resetPassword(token: string, email: string, password: string): Promise<void> {
        await apiClient.post('/auth/reset-password', { token, email, password });
    }

    async joinGym(slug: string): Promise<Membership> {
        return (await apiClient.post<Membership>(`/gyms/${encodeURIComponent(slug)}/join`)).data;
    }

    async getInvitation(token: string): Promise<Invitation | null> {
        try {
            return (await apiClient.get<Invitation>(`/invitations/${encodeURIComponent(token)}`)).data;
        } catch (error) {
            if (error instanceof ApiError && error.statusCode === 404) return null;
            throw error;
        }
    }

    async acceptInvitation(token: string): Promise<Membership> {
        return (await apiClient.post<Membership>(`/invitations/${encodeURIComponent(token)}/accept`)).data;
    }
}
