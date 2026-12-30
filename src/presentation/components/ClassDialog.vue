<script setup lang="ts">
import { computed } from 'vue';
import { enrollmentLabel, freeSpots, isOpen } from '@domain/availability';
import type { ClassSession, Difficulty, Enrollment } from '@domain/models';
import { HttpEnrollmentRepository } from '@infrastructure/repositories/HttpEnrollmentRepository';
import { useSubmit } from '../composables/useSubmit';
import { formatDate, formatTime } from '../utils/gymTime';
import AppDialog from './AppDialog.vue';
import ConfirmButton from './ConfirmButton.vue';
import SubmitButton from './SubmitButton.vue';

const props = defineProps<{ session: ClassSession; enrollment?: Enrollment; timeZone: string }>();
const emit = defineEmits<{ changed: []; close: [] }>();

const difficulties: Record<Difficulty, string> = { BEGINNER: 'Principiante', INTERMEDIATE: 'Intermedio', ADVANCED: 'Avanzado' };

const repository = new HttpEnrollmentRepository();
const { submitting, error, submit } = useSubmit();
const open = computed(() => isOpen(props.session, new Date()));
const spots = computed(() => freeSpots(props.session));

// También tras un error: suele significar que la clase cambió mientras se miraba.
async function run(action: () => Promise<unknown>) {
  await submit(action);
  emit('changed');
}
</script>

<template>
  <AppDialog v-slot="{ close }" :title="session.name" @close="emit('close')">
    <p v-if="session.description" class="mb-4 text-gray-700">{{ session.description }}</p>

    <dl class="mb-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg bg-primary-50 p-4 text-sm">
      <dt class="text-gray-600">Fecha</dt>
      <dd class="font-semibold first-letter:uppercase">{{ formatDate(session.startTime, timeZone) }}</dd>
      <dt class="text-gray-600">Hora</dt>
      <dd class="font-semibold">{{ formatTime(session.startTime, timeZone) }} – {{ formatTime(session.endTime, timeZone) }}</dd>
      <dt class="text-gray-600">Instructor</dt>
      <dd class="font-semibold">{{ session.instructorName }}</dd>
      <dt class="text-gray-600">Espacio</dt>
      <dd class="font-semibold">{{ session.spaceName }}</dd>
      <dt class="text-gray-600">Dificultad</dt>
      <dd class="font-semibold">{{ difficulties[session.difficulty] }}</dd>
      <dt class="text-gray-600">Cupos</dt>
      <dd class="font-semibold">
        {{ spots }} libres de {{ session.capacity }}<template v-if="session.waitlistedCount"> · {{ session.waitlistedCount }} en espera</template>
      </dd>
    </dl>

    <p v-if="session.cancelled" class="mb-4 font-semibold text-red-700">Esta clase fue cancelada.</p>
    <p v-else-if="!open" class="mb-4 text-gray-700">Esta clase ya empezó.</p>

    <p v-if="enrollment" role="status" class="mb-4 font-semibold" :class="enrollment.status === 'CONFIRMED' ? 'text-green-700' : 'text-yellow-800'">
      {{ enrollmentLabel(enrollment) }}
      <span v-if="enrollment.status === 'WAITLISTED' && open" class="block text-sm font-normal text-gray-700">Si se libera un cupo cuando seas el primero, queda para ti.</span>
    </p>

    <div v-if="open && enrollment">
      <p v-if="error" role="alert" class="mb-3 text-sm text-red-700">{{ error }}</p>
      <ConfirmButton
        :label="enrollment.status === 'CONFIRMED' ? 'Cancelar inscripción' : 'Salir de la lista de espera'"
        :question="enrollment.status === 'CONFIRMED' ? '¿Perder tu cupo?' : '¿Perder tu puesto?'"
        :disabled="submitting"
        @confirm="run(() => repository.cancel(enrollment!.id))"
      />
    </div>
    <form v-else-if="open" @submit.prevent="run(() => repository.enroll(session.id))">
      <SubmitButton :busy="submitting" :error="error">{{ spots > 0 ? 'Inscribirme' : 'Unirme a la lista de espera' }}</SubmitButton>
    </form>

    <button type="button" class="mt-3 w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50" @click="close()">Cerrar</button>
  </AppDialog>
</template>
