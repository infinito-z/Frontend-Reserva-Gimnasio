<script setup lang="ts">
import { ref } from 'vue';
import { freeSpaces } from '@domain/availability';
import type { Schedule, SpaceSlot } from '@domain/models';
import { useScheduleStore } from '../stores/scheduleStore';
import { formatTime, instantAt } from '../utils/gymTime';
import BookingForm from './BookingForm.vue';
import WeekCalendar from './WeekCalendar.vue';

/** Reserva de un espacio completo, por una hora. */
const SLOT_HOURS = [9, 11, 14, 16, 18, 20];

const props = defineProps<{ timeZone: string }>();

const store = useScheduleStore();
const selected = ref<SpaceSlot | null>(null);

function slotsOn(day: string, schedule: Schedule) {
  return SLOT_HOURS.map((hour) => {
    const startTime = instantAt(day, hour, props.timeZone);
    const endTime = new Date(startTime.getTime() + 3_600_000);
    const free = startTime > new Date() ? freeSpaces(schedule, startTime, endTime) : [];

    return { startTime, endTime, free };
  });
}
</script>

<template>
  <div>
    <WeekCalendar :time-zone="timeZone">
      <template #day="{ day, schedule }">
        <div class="space-y-2">
          <template v-for="slot in slotsOn(day, schedule)" :key="slot.startTime.getTime()">
            <details v-if="slot.free.length" class="rounded-lg border border-gray-200">
              <summary class="cursor-pointer px-2 py-2 text-xs">
                <span class="font-bold text-gray-700">{{ formatTime(slot.startTime, timeZone) }} – {{ formatTime(slot.endTime, timeZone) }}</span>
                <span class="mt-1 block font-semibold text-green-700">{{ slot.free.length === 1 ? '1 espacio' : `${slot.free.length} espacios` }}</span>
              </summary>
              <div class="space-y-2 px-2 pb-2">
                <button
                  v-for="option in slot.free"
                  :key="option.space.id"
                  type="button"
                  class="w-full rounded-lg border-2 border-primary-200 bg-primary-50 p-2 text-left hover:border-primary-400"
                  @click="selected = option"
                >
                  <span class="block break-words text-sm font-semibold text-gray-800">{{ option.space.name }}</span>
                  <span class="text-xs text-gray-600">Capacidad: {{ option.space.capacity }}</span>
                </button>
              </div>
            </details>
            <p v-else class="rounded-lg border border-gray-200 bg-gray-50 px-2 py-2 text-xs text-gray-500">
              <span class="font-bold">{{ formatTime(slot.startTime, timeZone) }} – {{ formatTime(slot.endTime, timeZone) }}</span>
              <span class="mt-1 block">{{ slot.startTime > new Date() ? 'Sin espacios' : 'Ya pasó' }}</span>
            </p>
          </template>
        </div>
      </template>
    </WeekCalendar>

    <BookingForm v-if="selected" :slot-to-book="selected" :time-zone="timeZone" @changed="store.refresh()" @close="selected = null" />
  </div>
</template>
