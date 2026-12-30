<script setup lang="ts">
import { ref } from 'vue';
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';
import FormField from '../../components/FormField.vue';
import MessagePage from '../../components/MessagePage.vue';
import SubmitButton from '../../components/SubmitButton.vue';
import { useSubmit } from '../../composables/useSubmit';

const { submitting, error, fieldErrors, submit } = useSubmit();
const email = ref('');
const sent = ref(false);

async function send() {
  sent.value = await submit(() => new HttpAuthRepository().forgotPassword(email.value));
}
</script>

<template>
  <MessagePage v-if="sent" title="Revisa tu correo">
    <p>Si existe una cuenta con ese correo, recibirás un enlace para cambiar la contraseña. Vence en 60 minutos.</p>
  </MessagePage>

  <MessagePage v-else title="Recuperar contraseña">
    <p>Te enviaremos un enlace para cambiarla.</p>
    <form class="mt-4 space-y-4" @submit.prevent="send">
      <FormField v-model="email" label="Correo" type="email" autocomplete="username" :errors="fieldErrors.email" />
      <SubmitButton :busy="submitting" :error="error">Enviar enlace</SubmitButton>
    </form>
  </MessagePage>
</template>
