<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { enrollmentLabel, isOpen } from '@domain/availability';
import type { Booking, EnrollmentWithSession } from '@domain/models';
import { useBookingStore } from '../stores/bookingStore';
import { formatDate, formatTime } from '../utils/gymTime';
import ConfirmButton from './ConfirmButton.vue';

/** Clases y espacios de quien entró, juntos y en orden de fecha. */
interface Item {
  id: string;
  title: string;
  detail: string;
  startTime: Date;
  endTime: Date;
  status: string;
  /** Vacío si ya no se puede cancelar. */
  cancel?: { question: string; run: () => void };
}

defineProps<{ timeZone: string }>();

const store = useBookingStore();

const bookingLabels: Record<Booking['status'], string> = {
  PENDING: 'Pendiente', CONFIRMED: 'Confirmada', IN_PROGRESS: 'En curso', COMPLETED: 'Completada', CANCELLED: 'Cancelada',
};

function fromEnrollment(enrollment: EnrollmentWithSession): Item {
  const { session } = enrollment;
  const hasSpot = enrollment.status === 'CONFIRMED';

  return {
    id: enrollment.id,
    title: session.name,
    detail: `Clase con ${session.instructorName} · ${session.spaceName}`,
    startTime: session.startTime,
    endTime: session.endTime,
    status: session.cancelled ? 'Clase cancelada' : enrollmentLabel(enrollment),
    cancel: isOpen(session, new Date())
      ? { question: hasSpot ? '¿Perder tu cupo?' : '¿Perder tu puesto?', run: () => store.cancelEnrollment(enrollment.id) }
      : undefined,
  };
}

function fromBooking(booking: Booking): Item {
  const cancellable = booking.status !== 'CANCELLED' && booking.status !== 'COMPLETED' && booking.endTime > new Date();

  return {
    id: booking.id,
    title: booking.spaceName,
    detail: booking.notes ? `Espacio completo · ${booking.notes}` : 'Espacio completo',
    startTime: booking.startTime,
    endTime: booking.endTime,
    status: bookingLabels[booking.status],
    cancel: cancellable ? { question: '¿Cancelar la reserva?', run: () => store.cancelBooking(booking.id) } : undefined,
  };
}

const items = computed(() =>
  [...store.enrollments.map(fromEnrollment), ...store.bookings.map(fromBooking)]
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime()),
);

const groups = computed(() => [
  { title: 'Próximas', empty: 'No tienes clases ni reservas próximas.', items: items.value.filter(i => i.cancel) },
  { title: 'Anteriores y canceladas', empty: null, items: items.value.filter(i => !i.cancel).reverse() },
]);

onMounted(store.load);
</script>

<template>
  <div class="bg-white rounded-xl shadow-lg p-6">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-xl font-bold text-gray-800">Mis reservas</h2>
      <button
        type="button"
        class="px-3 py-2 rounded-lg text-sm font-semibold bg-gray-50 border border-gray-200 hover:bg-gray-100"
        :disabled="store.loading"
        @click="store.load()"
      >
        Recargar
      </button>
    </div>

    <p v-if="store.error" role="alert" class="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{{ store.error }}</p>
    <p v-if="store.loading && !items.length" class="py-6 text-sm text-gray-500">Cargando…</p>

    <template v-else>
      <section v-for="group in groups" :key="group.title" class="mb-6 last:mb-0">
        <template v-if="group.items.length || group.empty">
          <h3 class="text-sm font-semibold text-gray-600">{{ group.title }}</h3>
          <p v-if="!group.items.length" class="py-4 text-sm text-gray-500">{{ group.empty }}</p>

          <ul class="divide-y divide-gray-200">
            <li v-for="item in group.items" :key="item.id" class="flex flex-wrap items-start justify-between gap-3 py-4">
              <div class="min-w-0">
                <p class="flex flex-wrap items-center gap-2">
                  <span class="font-semibold text-gray-800">{{ item.title }}</span>
                  <span
                    class="rounded-full border px-2 py-0.5 text-xs font-semibold"
                    :class="item.cancel ? 'border-primary-200 bg-primary-50 text-primary-700' : 'border-gray-200 bg-gray-100 text-gray-600'"
                  >{{ item.status }}</span>
                </p>
                <p class="text-sm text-gray-700 first-letter:uppercase">
                  {{ formatDate(item.startTime, timeZone) }}, {{ formatTime(item.startTime, timeZone) }} – {{ formatTime(item.endTime, timeZone) }}
                </p>
                <p class="break-words text-sm text-gray-500">{{ item.detail }}</p>
              </div>
              <ConfirmButton v-if="item.cancel" label="Cancelar" :question="item.cancel.question" :disabled="store.loading" @confirm="item.cancel.run()" />
            </li>
          </ul>
        </template>
      </section>
    </template>
  </div>
</template>
