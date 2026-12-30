<script setup lang="ts">
import { ref } from 'vue';
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';
import { useSubmit } from '../composables/useSubmit';
import { useSessionStore } from '../stores/sessionStore';

const session = useSessionStore();
const { submitting, error, submit } = useSubmit();
const sent = ref(false);

async function resend() {
  sent.value = await submit(() => new HttpAuthRepository().resendVerification());
}
</script>

<template>
  <div class="text-sm">
    <p>Te enviamos un enlace a <strong>{{ session.account?.email }}</strong>. Ábrelo para confirmar tu correo.</p>
    <p v-if="sent" class="mt-2 text-green-700">Correo enviado de nuevo.</p>
    <p v-if="error" role="alert" class="mt-2 text-red-700">{{ error }}</p>
    <div class="mt-3 flex justify-center gap-4">
      <button type="button" class="text-primary-700 underline disabled:opacity-60" :disabled="submitting" @click="submit(session.refresh)">
        Ya lo confirmé
      </button>
      <button type="button" class="text-primary-700 underline disabled:opacity-60" :disabled="submitting" @click="resend">
        Enviar otra vez
      </button>
    </div>
  </div>
</template>
