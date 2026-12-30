<script setup lang="ts">
import { onMounted, watchEffect } from 'vue';
import { useGymStore } from '../stores/gymStore';
import HomePage from './HomePage.vue';
import MessagePage from '../components/MessagePage.vue';

const props = defineProps<{ gym: string }>();

const gymStore = useGymStore();

onMounted(() => gymStore.load(props.gym));

watchEffect(() => {
  document.title = gymStore.gym?.name ?? 'Reserva Gimnasio';
});
</script>

<template>
  <HomePage v-if="gymStore.status === 'ready'" />

  <MessagePage v-else-if="gymStore.status === 'loading'" title="Cargando…" />

  <MessagePage v-else-if="gymStore.status === 'not-found'" title="No encontramos este gimnasio">
    <p>Revisa que el enlace esté completo o pídelo de nuevo en tu gimnasio.</p>
  </MessagePage>

  <MessagePage v-else title="No pudimos cargar el gimnasio">
    <p>{{ gymStore.error }}</p>
    <button
      type="button"
      class="mt-4 px-4 py-2 rounded-lg font-semibold bg-primary-600 hover:bg-primary-700 text-white"
      @click="gymStore.load(props.gym)"
    >
      Reintentar
    </button>
  </MessagePage>
</template>
