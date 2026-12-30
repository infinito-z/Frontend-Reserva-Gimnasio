<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { Invitation } from '@domain/models';
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';
import MessagePage from '../../components/MessagePage.vue';
import SubmitButton from '../../components/SubmitButton.vue';
import { useSubmit } from '../../composables/useSubmit';
import { roleNames } from '../../roles';
import { useSessionStore } from '../../stores/sessionStore';

const props = defineProps<{ token: string }>();

const route = useRoute();
const router = useRouter();
const session = useSessionStore();
const auth = new HttpAuthRepository();
const { submitting, error, submit } = useSubmit();
const invitation = ref<Invitation | null>(null);
const status = ref<'loading' | 'ready' | 'not-found' | 'error'>('loading');

onMounted(async () => {
  const loaded = await submit(async () => {
    [invitation.value] = await Promise.all([auth.getInvitation(props.token), session.refresh()]);
  });

  status.value = !loaded ? 'error' : invitation.value ? 'ready' : 'not-found';
});

async function accept() {
  let slug = '';

  if (await submit(async () => { slug = (await auth.acceptInvitation(props.token)).slug; })) {
    router.push({ name: 'gym', params: { gym: slug } });
  }
}
</script>

<template>
  <MessagePage v-if="status === 'loading'" title="Cargando…" />

  <MessagePage v-else-if="status === 'error'" title="No pudimos cargar la invitación">
    <p>{{ error }}</p>
  </MessagePage>

  <MessagePage v-else-if="!invitation" title="Esta invitación ya no sirve">
    <p>Se usó, venció o fue reemplazada. Pide una nueva a tu gimnasio.</p>
  </MessagePage>

  <MessagePage v-else :title="`Invitación de ${invitation.gym.name}`">
    <p>
      Te invitan como <strong>{{ roleNames[invitation.role] }}</strong> con el correo
      <strong>{{ invitation.email }}</strong>.
    </p>

    <template v-if="!session.account">
      <p class="mt-4">Para aceptarla, entra o crea una cuenta con ese correo.</p>
      <div class="mt-4 flex justify-center gap-4">
        <RouterLink class="text-primary-700 underline" :to="{ name: 'login', query: { volver: route.fullPath } }">Entrar</RouterLink>
        <RouterLink class="text-primary-700 underline" :to="{ name: 'register', query: { volver: route.fullPath } }">Crear cuenta</RouterLink>
      </div>
    </template>

    <template v-else-if="session.account.email !== invitation.email">
      <p class="mt-4">Entraste como {{ session.account.email }}. Sal y entra con el correo de la invitación.</p>
      <button type="button" class="mt-4 text-primary-700 underline" @click="session.logout()">Salir</button>
    </template>

    <form v-else class="mt-4" @submit.prevent="accept">
      <SubmitButton :busy="submitting" :error="error">Aceptar invitación</SubmitButton>
    </form>
  </MessagePage>
</template>
