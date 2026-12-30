<script setup lang="ts">
import { ref, useId } from 'vue';
import type { SpaceSlot } from '@domain/models';
import { HttpBookingRepository } from '@infrastructure/repositories/HttpBookingRepository';
import { useSubmit } from '../composables/useSubmit';
import { formatDate, formatTime } from '../utils/gymTime';
import AppDialog from './AppDialog.vue';
import SubmitButton from './SubmitButton.vue';

const props = defineProps<{ slotToBook: SpaceSlot; timeZone: string }>();
const emit = defineEmits<{ changed: []; close: [] }>();

const notes = ref('');
const notesId = useId();
const done = ref(false);
const { submitting, error, fieldErrors, submit } = useSubmit();

async function book() {
  done.value = await submit(() => new HttpBookingRepository().create(props.slotToBook, notes.value));
  // También si falla: otra persona pudo tomar el espacio.
  emit('changed');
}
</script>

<template>
  <AppDialog v-slot="{ close }" :title="done ? 'Espacio reservado' : 'Reservar espacio'" @close="emit('close')">
    <div class="mb-4 rounded-lg bg-primary-50 p-4">
      <p class="text-lg font-semibold text-gray-800">{{ slotToBook.space.name }}</p>
      <p class="text-gray-700 first-letter:uppercase">{{ formatDate(slotToBook.startTime, timeZone) }}</p>
      <p class="text-gray-700">{{ formatTime(slotToBook.startTime, timeZone) }} – {{ formatTime(slotToBook.endTime, timeZone) }}</p>
      <p class="mt-2 text-sm text-gray-600">Reservas el espacio completo, para hasta {{ slotToBook.space.capacity }} personas.</p>
    </div>

    <p v-if="done" role="status" class="mb-4 text-green-700">La encuentras en «Mis reservas».</p>

    <form v-else @submit.prevent="book">
      <label :for="notesId" class="mb-2 block text-sm font-medium text-gray-700">Notas (opcional)</label>
      <textarea :id="notesId" v-model="notes" rows="3" maxlength="500" class="mb-4 w-full rounded-lg border border-gray-300 px-4 py-2" />
      <SubmitButton :busy="submitting" :error="error ?? Object.values(fieldErrors)[0]?.[0]">Reservar</SubmitButton>
    </form>

    <button type="button" class="mt-3 w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50" @click="close()">Cerrar</button>
  </AppDialog>
</template>
