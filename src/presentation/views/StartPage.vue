<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AccountBar from '../components/AccountBar.vue';
import MessagePage from '../components/MessagePage.vue';
import { useSubmit } from '../composables/useSubmit';
import { roleNames } from '../roles';
import { useSessionStore } from '../stores/sessionStore';

const router = useRouter();
const session = useSessionStore();
const { submitting, error, submit } = useSubmit();
const slug = ref('');

function open() {
  const gym = slug.value.trim().toLowerCase();
  if (gym) router.push({ name: 'gym', params: { gym } });
}

onMounted(() => submit(session.refresh));
</script>

<template>
  <MessagePage v-if="submitting" title="Cargando…" />

  <MessagePage v-else :title="session.account?.gyms.length ? 'Tus gimnasios' : 'Reserva Gimnasio'">
    <p v-if="error" role="alert" class="mb-4 text-red-700">{{ error }}</p>

    <ul v-if="session.account?.gyms.length" class="mb-6 space-y-2">
      <li v-for="gym in session.account.gyms" :key="gym.slug">
        <RouterLink
          class="block px-4 py-3 rounded-lg border border-gray-200 hover:bg-gray-50"
          :to="{ name: 'gym', params: { gym: gym.slug } }"
        >
          <span class="font-semibold text-gray-800">{{ gym.name }}</span>
          <span class="block text-sm">{{ gym.suspended ? 'suspendido' : roleNames[gym.role] }}</span>
        </RouterLink>
      </li>
    </ul>

    <p>{{ session.account?.gyms.length ? '¿Vas a otro gimnasio? Escribe su identificador.' : 'Abre el enlace que te dio tu gimnasio o escribe su identificador.' }}</p>
    <form class="mt-4 flex gap-2" @submit.prevent="open">
      <input
        v-model="slug"
        aria-label="Identificador del gimnasio"
        placeholder="mi-gimnasio"
        class="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg"
        required
      />
      <button type="submit" class="px-4 py-2 rounded-lg font-semibold bg-primary-600 hover:bg-primary-700 text-white">
        Abrir
      </button>
    </form>

    <AccountBar v-if="session.account" class="mt-6 !justify-center" />
    <p v-else class="mt-6 text-sm">
      <RouterLink class="text-primary-700 underline" :to="{ name: 'login' }">Entrar a mi cuenta</RouterLink>
    </p>
  </MessagePage>
</template>
