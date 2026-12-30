<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import FormField from '../../components/FormField.vue';
import MessagePage from '../../components/MessagePage.vue';
import SubmitButton from '../../components/SubmitButton.vue';
import { useSubmit } from '../../composables/useSubmit';
import { returnPath } from '../../navigation';
import { useSessionStore } from '../../stores/sessionStore';

const route = useRoute();
const router = useRouter();
const session = useSessionStore();
const { submitting, error, fieldErrors, submit } = useSubmit();

const email = ref('');
const password = ref('');

async function login() {
  if (await submit(() => session.login(email.value, password.value))) {
    router.push(returnPath(route.query.volver));
  }
}
</script>

<template>
  <MessagePage title="Entrar">
    <form class="mt-4 space-y-4" @submit.prevent="login">
      <FormField v-model="email" label="Correo" type="email" autocomplete="username" :errors="fieldErrors.email" />
      <FormField v-model="password" label="Contraseña" type="password" autocomplete="current-password" :errors="fieldErrors.password" />
      <SubmitButton :busy="submitting" :error="error">Entrar</SubmitButton>
    </form>
    <p class="mt-4 text-sm">
      <RouterLink class="text-primary-700 underline" :to="{ name: 'forgot-password' }">Olvidé mi contraseña</RouterLink>
    </p>
    <p class="mt-2 text-sm">
      ¿No tienes cuenta?
      <RouterLink class="text-primary-700 underline" :to="{ name: 'register', query: route.query }">Regístrate</RouterLink>
    </p>
  </MessagePage>
</template>
