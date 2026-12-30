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

const name = ref('');
const email = ref('');
const password = ref('');

async function register() {
  if (await submit(() => session.register({ name: name.value, email: email.value, password: password.value }))) {
    router.push(returnPath(route.query.volver));
  }
}
</script>

<template>
  <MessagePage title="Crear cuenta">
    <p>La misma cuenta sirve para todos tus gimnasios.</p>
    <form class="mt-4 space-y-4" @submit.prevent="register">
      <FormField v-model="name" label="Nombre" autocomplete="name" :errors="fieldErrors.name" />
      <FormField v-model="email" label="Correo" type="email" autocomplete="username" :errors="fieldErrors.email" />
      <FormField
        v-model="password"
        label="Contraseña"
        type="password"
        autocomplete="new-password"
        hint="Al menos 8 caracteres"
        :errors="fieldErrors.password"
      />
      <SubmitButton :busy="submitting" :error="error">Crear cuenta</SubmitButton>
    </form>
    <p class="mt-4 text-sm">
      ¿Ya tienes cuenta?
      <RouterLink class="text-primary-700 underline" :to="{ name: 'login', query: route.query }">Entrar</RouterLink>
    </p>
  </MessagePage>
</template>
