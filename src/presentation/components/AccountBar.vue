<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useSessionStore } from '../stores/sessionStore';

defineProps<{ gym?: string }>();

const router = useRouter();
const session = useSessionStore();

function changeGym(event: Event) {
  router.push({ name: 'gym', params: { gym: (event.target as HTMLSelectElement).value } });
}

async function logout() {
  await session.logout();
  router.push({ name: 'login' });
}
</script>

<template>
  <div v-if="session.account" class="flex flex-wrap items-center justify-end gap-3 text-sm text-gray-700">
    <select
      v-if="gym && session.account.gyms.length > 1"
      :value="gym"
      aria-label="Cambiar de gimnasio"
      class="px-3 py-1 rounded-lg border border-gray-300 bg-white"
      @change="changeGym"
    >
      <option v-for="g in session.account.gyms" :key="g.slug" :value="g.slug">{{ g.name }}</option>
    </select>
    <span class="font-semibold">{{ session.account.name }}</span>
    <button type="button" class="px-3 py-1 rounded-lg bg-white border border-gray-200 hover:bg-gray-50" @click="logout">
      Salir
    </button>
  </div>
</template>
