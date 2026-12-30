<script setup lang="ts">
import { computed, ref } from 'vue';
import { enrollmentLabel, freeSpots, isOpen } from '@domain/availability';
import type { ClassSession, Schedule } from '@domain/models';
import { useScheduleStore } from '../stores/scheduleStore';
import { dayOf, formatTime } from '../utils/gymTime';
import ClassDialog from './ClassDialog.vue';
import WeekCalendar from './WeekCalendar.vue';

const props = defineProps<{ timeZone: string }>();

const store = useScheduleStore();
const selectedId = ref<string | null>(null);
// Se busca en la semana para que muestre los cupos al día.
const selected = computed(() => store.schedule?.sessions.find(s => s.id === selectedId.value));

function sessionsOn(day: string, schedule: Schedule): ClassSession[] {
  return schedule.sessions.filter(s => dayOf(s.startTime, props.timeZone) === day);
}

function availability(session: ClassSession): string {
  if (session.cancelled) return 'Cancelada';
  if (!isOpen(session, new Date())) return 'Ya empezó';

  const spots = freeSpots(session);
  if (spots === 0) return session.waitlistedCount ? `Llena · ${session.waitlistedCount} en espera` : 'Llena';
  return spots === 1 ? '1 cupo libre' : `${spots} cupos libres`;
}
</script>

<template>
  <div>
    <WeekCalendar :time-zone="timeZone">
      <template #day="{ day, schedule }">
        <p v-if="!sessionsOn(day, schedule).length" class="text-center text-sm text-gray-500">Sin clases</p>

        <ul v-else class="space-y-2">
          <li v-for="session in sessionsOn(day, schedule)" :key="session.id">
            <button
              type="button"
              class="w-full rounded-lg border-2 p-2 text-left transition-colors"
              :class="isOpen(session, new Date()) ? 'border-primary-200 bg-primary-50 hover:border-primary-400' : 'border-gray-200 bg-gray-50 text-gray-500'"
              @click="selectedId = session.id"
            >
              <span class="block text-xs font-semibold">{{ formatTime(session.startTime, timeZone) }} – {{ formatTime(session.endTime, timeZone) }}</span>
              <span class="block break-words font-semibold text-gray-800" :class="session.cancelled && 'line-through'">{{ session.name }}</span>
              <span class="block break-words text-xs text-gray-600">{{ session.instructorName }}</span>
              <span class="mt-1 block text-xs font-semibold" :class="session.cancelled ? 'text-red-700' : 'text-gray-700'">{{ availability(session) }}</span>
              <span
                v-if="store.enrollmentsBySession.has(session.id)"
                class="mt-1 inline-block rounded-full border px-2 py-0.5 text-xs font-semibold"
                :class="store.enrollmentsBySession.get(session.id)!.status === 'CONFIRMED' ? 'border-green-200 bg-green-50 text-green-700' : 'border-yellow-300 bg-yellow-50 text-yellow-800'"
              >
                {{ enrollmentLabel(store.enrollmentsBySession.get(session.id)!) }}
              </span>
            </button>
          </li>
        </ul>
      </template>
    </WeekCalendar>

    <ClassDialog
      v-if="selected"
      :key="selected.id"
      :session="selected"
      :enrollment="store.enrollmentsBySession.get(selected.id)"
      :time-zone="timeZone"
      @changed="store.refresh()"
      @close="selectedId = null"
    />
  </div>
</template>
