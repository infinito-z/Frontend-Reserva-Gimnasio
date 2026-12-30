<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';
import FormField from '../../components/FormField.vue';
import MessagePage from '../../components/MessagePage.vue';
import SubmitButton from '../../components/SubmitButton.vue';
import { useSubmit } from '../../composables/useSubmit';
import { useSessionStore } from '../../stores/sessionStore';

const props = defineProps<{ token: string }>();

const route = useRoute();
const session = useSessionStore();
const { submitting, error, fieldErrors, submit } = useSubmit();
const email = ref(typeof route.query.correo === 'string' ? route.query.correo : '');
const password = ref('');
const done = ref(false);

async function change() {
  done.value = await submit(() => new HttpAuthRepository().resetPassword(props.token, email.value, password.value));

  // El cambio cierra todas las sesiones, también la de este navegador.
  if (done.value) session.clear();
}
</script>

<template>
  <MessagePage v-if="done" title="Contraseña cambiada">
    <p>Ya puedes entrar con tu nueva contraseña.</p>
    <RouterLink class="inline-block mt-4 text-primary-700 underline" :to="{ name: 'login' }">Entrar</RouterLink>
  </MessagePage>

  <MessagePage v-else title="Nueva contraseña">
    <form class="mt-4 space-y-4" @submit.prevent="change">
      <FormField v-model="email" label="Correo" type="email" autocomplete="username" :errors="fieldErrors.email" />
      <FormField
        v-model="password"
        label="Contraseña nueva"
        type="password"
        autocomplete="new-password"
        hint="Al menos 8 caracteres"
        :errors="fieldErrors.password"
      />
      <SubmitButton :busy="submitting" :error="error">Cambiar contraseña</SubmitButton>
    </form>
  </MessagePage>
</template>
