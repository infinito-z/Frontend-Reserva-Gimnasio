<script setup lang="ts">
import { computed, onMounted, watchEffect } from 'vue';
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';
import AccountBar from '../components/AccountBar.vue';
import MessagePage from '../components/MessagePage.vue';
import SubmitButton from '../components/SubmitButton.vue';
import VerifyEmailNotice from '../components/VerifyEmailNotice.vue';
import { useSubmit } from '../composables/useSubmit';
import { useGymStore } from '../stores/gymStore';
import { useSessionStore } from '../stores/sessionStore';
import HomePage from './HomePage.vue';

const props = defineProps<{ gym: string }>();

const gymStore = useGymStore();
const session = useSessionStore();
const loading = useSubmit();
const joining = useSubmit();

const membership = computed(() => session.account?.gyms.find(g => g.slug === gymStore.gym?.slug));

/** La cuenta se vuelve a pedir al entrar: el rol o una suspensión pudieron cambiar. */
function load() {
  return loading.submit(() => Promise.all([gymStore.load(props.gym), session.refresh()]));
}

function join() {
  return joining.submit(async () => {
    await new HttpAuthRepository().joinGym(props.gym);
    await session.refresh();
  });
}

onMounted(load);

watchEffect(() => {
  document.title = gymStore.gym?.name ?? 'Reserva Gimnasio';
});
</script>

<template>
  <MessagePage v-if="loading.submitting.value || gymStore.status === 'loading'" title="Cargando…" />

  <MessagePage v-else-if="gymStore.status === 'not-found'" title="No encontramos este gimnasio">
    <p>Revisa que el enlace esté completo o pídelo de nuevo en tu gimnasio.</p>
  </MessagePage>

  <MessagePage v-else-if="gymStore.status === 'error' || !session.account" title="No pudimos cargar el gimnasio">
    <p>{{ gymStore.error ?? loading.error.value }}</p>
    <button
      type="button"
      class="mt-4 px-4 py-2 rounded-lg font-semibold bg-primary-600 hover:bg-primary-700 text-white"
      @click="load"
    >
      Reintentar
    </button>
  </MessagePage>

  <MessagePage v-else-if="!membership" :title="gymStore.gym?.name ?? ''">
    <VerifyEmailNotice v-if="!session.account.emailVerified" />
    <form v-else @submit.prevent="join">
      <p class="mb-4">Aún no perteneces a este gimnasio.</p>
      <SubmitButton :busy="joining.submitting.value" :error="joining.error.value">Unirme como socio</SubmitButton>
    </form>
    <AccountBar class="mt-6 !justify-center" :gym="props.gym" />
  </MessagePage>

  <MessagePage v-else-if="membership.suspended" title="Acceso suspendido">
    <p>Tu acceso a {{ membership.name }} está suspendido. Consulta en recepción.</p>
    <AccountBar class="mt-6 !justify-center" :gym="membership.slug" />
  </MessagePage>

  <HomePage v-else-if="gymStore.gym" :key="gymStore.gym.slug" :membership="membership" :time-zone="gymStore.gym.timezone" />
</template>
