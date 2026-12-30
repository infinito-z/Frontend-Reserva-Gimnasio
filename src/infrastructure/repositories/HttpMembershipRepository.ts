import type { Membership, MembershipPlan } from '@domain/models';
import type { IMembershipRepository } from '@domain/repositories';
import { apiClient } from '../http/apiClient';
import { gymPath } from '../http/gymPath';

export class HttpMembershipRepository implements IMembershipRepository {
    async getMine(): Promise<Membership[]> {
        return (await apiClient.get<Membership[]>(gymPath('/memberships/mine'))).data;
    }

    async getPlans(): Promise<MembershipPlan[]> {
        return (await apiClient.get<MembershipPlan[]>(gymPath('/plans'))).data;
    }
}
