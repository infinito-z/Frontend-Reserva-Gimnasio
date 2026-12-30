/**
 * PRESENTATION LAYER - MAIN PAGE
 * ===============================
 * Vista principal que integra los componentes
 */

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { panelUrl } from '@infrastructure/http/panelUrl';
import AccountBar from '../components/AccountBar.vue';
import ClassCalendar from '../components/ClassCalendar.vue';
import SpaceCalendar from '../components/SpaceCalendar.vue';
import SpacesPanel from '../components/SpacesPanel.vue';
import BookingsPanel from '../components/BookingsPanel.vue';
import MembershipNotice from '../components/MembershipNotice.vue';
import { useHealthStore } from '../stores/healthStore';
import type { GymAccess } from '@domain/models';

const props = defineProps<{ membership: GymAccess; timeZone: string }>();
const managesGym = computed(() => props.membership.role === 'reception' || props.membership.role === 'admin');

const healthStore = useHealthStore();

type Tab = 'classes' | 'book-space' | 'bookings' | 'spaces';

const activeTab = ref<Tab>('classes');
const tabs = computed<[Tab, string][]>(() => [
  ['classes', 'Clases'],
  ['book-space', 'Reservar un espacio'],
  ['bookings', 'Mis reservas'],
  ...(props.membership.role === 'admin' ? [['spaces', 'Espacios'] as [Tab, string]] : []),
]);

const healthPill = computed(() => {
  if (healthStore.loading) {
    return { text: 'API: comprobando…', cls: 'bg-gray-100 text-gray-700 border border-gray-200' };
  }

  if (healthStore.error) {
    return { text: 'API: error', cls: 'bg-red-50 text-red-700 border border-red-200' };
  }

  if (healthStore.health?.status === 'healthy') {
    return { text: 'API: OK', cls: 'bg-green-50 text-green-700 border border-green-200' };
  }

  return { text: 'API: desconocido', cls: 'bg-yellow-50 text-yellow-800 border border-yellow-200' };
});

function refreshHealth() {
  healthStore.checkHealth();
}

onMounted(refreshHealth);
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 py-8 px-4">
    <div class="max-w-7xl mx-auto">
      <AccountBar class="mb-6" :gym="membership.slug" />

      <p v-if="managesGym" class="-mt-3 mb-6 text-right text-sm">
        <a class="text-primary-700 underline" :href="panelUrl(membership.slug)" target="_blank" rel="noopener">Abrir panel del gimnasio</a>
      </p>

      <!-- Header -->
      <header class="mb-8">
        <div class="flex flex-col items-center text-center gap-3">
          <h1 class="text-4xl font-bold text-gray-800">
            {{ membership.name }}
          </h1>
          <p class="text-gray-600">
            Inscríbete en una clase o reserva un espacio completo
          </p>

          <div class="flex items-center gap-2">
            <span class="px-3 py-1 rounded-full text-sm font-semibold" :class="healthPill.cls">
              {{ healthPill.text }}
            </span>

            <button
              type="button"
              class="px-3 py-1 rounded-full text-sm font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              :disabled="healthStore.loading"
              @click="refreshHealth"
            >
              Actualizar
            </button>
          </div>

          <p v-if="healthStore.error" class="text-xs text-red-600">
            {{ healthStore.error }}
          </p>
        </div>
      </header>

      <!-- El personal reserva sin membresía. -->
      <MembershipNotice v-if="membership.role === 'member'" class="mb-6" :time-zone="timeZone" />

      <!-- Tabs -->
      <div class="flex flex-wrap gap-2 justify-center mb-6">
        <button
          v-for="[tab, label] in tabs"
          :key="tab"
          type="button"
          class="px-4 py-2 rounded-full text-sm font-semibold border"
          :class="activeTab === tab ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'"
          :aria-current="activeTab === tab ? 'page' : undefined"
          @click="activeTab = tab"
        >
          {{ label }}
        </button>
      </div>

      <!-- Main Content -->
      <ClassCalendar v-if="activeTab === 'classes'" :time-zone="timeZone" />
      <SpaceCalendar v-else-if="activeTab === 'book-space'" :time-zone="timeZone" />

      <div v-else-if="activeTab === 'bookings'" class="max-w-4xl mx-auto">
        <BookingsPanel :time-zone="timeZone" />
      </div>

      <div v-else class="max-w-5xl mx-auto">
        <SpacesPanel />
      </div>
    </div>
  </div>
</template>
