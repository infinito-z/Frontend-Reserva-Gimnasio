<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';
import MessagePage from '../../components/MessagePage.vue';
import { useSubmit } from '../../composables/useSubmit';

const props = defineProps<{ token: string }>();

const { error, submit } = useSubmit();
const done = ref(false);

onMounted(async () => {
  done.value = await submit(() => new HttpAuthRepository().verifyEmail(props.token));
});
</script>

<template>
  <MessagePage v-if="done" title="Correo confirmado">
    <p>Ya puedes unirte a tu gimnasio y reservar.</p>
    <RouterLink class="inline-block mt-4 text-primary-700 underline" :to="{ name: 'start' }">Continuar</RouterLink>
  </MessagePage>

  <MessagePage v-else-if="error" title="No pudimos confirmar tu correo">
    <p>{{ error }}. Entra a tu cuenta para pedir otro enlace.</p>
    <RouterLink class="inline-block mt-4 text-primary-700 underline" :to="{ name: 'start' }">Ir al inicio</RouterLink>
  </MessagePage>

  <MessagePage v-else title="Confirmando tu correo…" />
</template>
