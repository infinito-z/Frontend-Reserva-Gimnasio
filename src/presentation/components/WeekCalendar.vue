<script setup lang="ts">
import { computed, onMounted } from 'vue';
import type { Schedule } from '@domain/models';
import { useScheduleStore } from '../stores/scheduleStore';
import { dayOf, formatDay } from '../utils/gymTime';

/** Una semana, de lunes a domingo. Quien lo usa decide qué va en cada día. */
const props = defineProps<{ timeZone: string }>();
defineSlots<{ day(props: { day: string; schedule: Schedule }): unknown }>();

const store = useScheduleStore();
const today = dayOf(new Date(), props.timeZone);
const isCurrentWeek = computed(() => store.days.includes(today));
const viewerTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

const title = computed(() => {
  const [first, last] = [store.days[0], store.days[6]];
  if (!first) return '';

  return `${formatDay(first, { day: 'numeric', month: 'short' })} – ${formatDay(last, { day: 'numeric', month: 'short', year: 'numeric' })}`;
});

// Al cambiar entre clases y espacios se conserva la semana elegida, con datos al día.
onMounted(() => (store.days.length ? store.refresh() : store.showWeek(today)));

const navigationClass = 'px-4 py-2 bg-primary-100 hover:bg-primary-200 text-primary-700 rounded-lg transition-colors disabled:opacity-50';
</script>

<template>
  <div class="bg-white rounded-xl shadow-lg p-4 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
      <h2 class="order-first w-full text-center text-xl font-bold text-gray-800 sm:order-none sm:w-auto sm:text-2xl" aria-live="polite">{{ title }}</h2>
      <button type="button" class="sm:order-first" :class="navigationClass" aria-label="Semana anterior" @click="store.moveWeeks(-1)">← Anterior</button>
      <div class="flex gap-2">
        <button v-if="!isCurrentWeek" type="button" :class="navigationClass" @click="store.showWeek(today)">Hoy</button>
        <button type="button" :class="navigationClass" aria-label="Semana siguiente" @click="store.moveWeeks(1)">Siguiente →</button>
      </div>
    </div>

    <p v-if="viewerTimeZone !== timeZone" class="mb-4 text-center text-sm text-gray-600">Las horas son las del gimnasio ({{ timeZone }}).</p>

    <div v-if="store.error" role="alert" class="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
      <p class="font-semibold">No pudimos cargar el calendario</p>
      <p class="text-sm">{{ store.error }}</p>
      <button type="button" class="mt-2 text-sm font-semibold underline" @click="store.refresh()">Reintentar</button>
    </div>

    <div v-if="store.schedule" class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7">
      <section
        v-for="day in store.days"
        :key="day"
        class="min-w-0 rounded-xl border p-3"
        :class="day === today ? 'border-primary-400 bg-primary-50/40' : 'border-gray-200'"
        :aria-label="formatDay(day, { weekday: 'long', day: 'numeric', month: 'long' })"
      >
        <p class="mb-3 text-center">
          <span class="block text-sm font-semibold text-gray-600">{{ day === today ? 'hoy' : formatDay(day, { weekday: 'short' }) }}</span>
          <span class="text-2xl font-bold text-gray-800">{{ Number(day.slice(8)) }}</span>
        </p>
        <slot name="day" :day="day" :schedule="store.schedule" />
      </section>
    </div>

    <div v-else-if="store.loading" class="flex justify-center py-12" role="status" aria-label="Cargando">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
  </div>
</template>
