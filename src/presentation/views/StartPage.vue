<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import MessagePage from '../components/MessagePage.vue';

const router = useRouter();
const slug = ref('');

function open() {
  const gym = slug.value.trim().toLowerCase();
  if (gym) router.push({ name: 'gym', params: { gym } });
}
</script>

<template>
  <MessagePage title="Reserva Gimnasio">
    <p>Abre el enlace que te dio tu gimnasio o escribe su identificador.</p>
    <form class="mt-4 flex gap-2" @submit.prevent="open">
      <input
        v-model="slug"
        aria-label="Identificador del gimnasio"
        placeholder="mi-gimnasio"
        class="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg"
        required
      />
      <button type="submit" class="px-4 py-2 rounded-lg font-semibold bg-primary-600 hover:bg-primary-700 text-white">
        Entrar
      </button>
    </form>
  </MessagePage>
</template>
