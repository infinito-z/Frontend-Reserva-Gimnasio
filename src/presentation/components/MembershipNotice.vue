<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { describePlan, summarizeMemberships } from '@domain/membership';
import type { Membership, MembershipPlan } from '@domain/models';
import { HttpMembershipRepository } from '@infrastructure/repositories/HttpMembershipRepository';
import { useSubmit } from '../composables/useSubmit';
import { dayOf, formatDay } from '../utils/gymTime';

/** Estado de la membresía de quien entró y, si le toca pagar, los planes. */
const props = defineProps<{ timeZone: string }>();

const repository = new HttpMembershipRepository();
const memberships = ref<Membership[] | null>(null);
const plans = ref<MembershipPlan[]>([]);
const { error, submit } = useSubmit();

const today = () => dayOf(new Date(), props.timeZone);
const longDay = (day: string) => formatDay(day, { day: 'numeric', month: 'long', year: day.slice(0, 4) === today().slice(0, 4) ? undefined : 'numeric' });
const summary = computed(() => memberships.value && summarizeMemberships(memberships.value, today()));

const notice = computed(() => {
  const value = summary.value;

  switch (value?.kind) {
    case 'none':
      return { urgent: true, title: 'Aún no tienes una membresía', detail: 'Para inscribirte o reservar, paga un plan en recepción.' };
    case 'expired':
      return { urgent: true, title: `Tu membresía venció el ${longDay(value.endedOn)}`, detail: 'Para volver a reservar, renueva en recepción.' };
    case 'upcoming':
      return { urgent: false, title: `Tu membresía empieza el ${longDay(value.membership.startsOn)}`, detail: 'Ya puedes reservar desde esa fecha.' };
    case 'current':
      return { urgent: value.shouldRenew, title: value.membership.planName, detail: currentDetail(value) };
    default:
      return null;
  }
});

function currentDetail({ membership, paidUntil, daysLeft, shouldRenew }: Extract<NonNullable<typeof summary.value>, { kind: 'current' }>): string {
  const { freeze, weeklyLimit } = membership;
  const until = daysLeft === 0 ? 'Vence hoy' : `Vence el ${longDay(paidUntil)}`;

  return [
    shouldRenew ? `${until}. Renueva en recepción` : until,
    ...(weeklyLimit === null ? [] : [`${weeklyLimit} ${weeklyLimit === 1 ? 'reserva' : 'reservas'} por semana`]),
    ...(freeze ? [`Congelada del ${longDay(freeze.startsOn)} al ${longDay(freeze.endsOn)}`] : []),
  ].join(' · ');
}

const offersPlans = computed(() => notice.value?.urgent && plans.value.length > 0);

onMounted(() => submit(async () => {
  memberships.value = await repository.getMine();
  if (notice.value?.urgent) plans.value = await repository.getPlans();
}));
</script>

<template>
  <section
    v-if="notice || error"
    aria-label="Tu membresía"
    class="mx-auto max-w-2xl rounded-xl border px-5 py-4"
    :class="notice?.urgent ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200 bg-white'"
  >
    <template v-if="notice">
      <p class="font-semibold text-gray-800">{{ notice.title }}</p>
      <p class="text-sm text-gray-700">{{ notice.detail }}</p>
      <ul v-if="offersPlans" class="mt-3 space-y-1 border-t border-yellow-300 pt-3 text-sm text-gray-700">
        <li v-for="plan in plans" :key="plan.id"><span class="font-semibold">{{ plan.name }}</span>: {{ describePlan(plan) }}</li>
      </ul>
    </template>
    <p v-if="error" role="alert" class="text-sm text-red-700">No pudimos consultar tu membresía. {{ error }}</p>
  </section>
</template>
