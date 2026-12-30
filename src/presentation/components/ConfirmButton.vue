<script setup lang="ts">
import { ref } from 'vue';

/** Botón para acciones que no se deshacen: pide un segundo clic. */
defineProps<{ label: string; question: string; disabled?: boolean }>();
const emit = defineEmits<{ confirm: [] }>();

const asking = ref(false);

function confirm() {
  asking.value = false;
  emit('confirm');
}
</script>

<template>
  <button
    v-if="!asking"
    type="button"
    class="px-3 py-2 rounded-lg text-sm font-semibold bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 disabled:opacity-60"
    :disabled="disabled"
    @click="asking = true"
  >
    {{ label }}
  </button>
  <div v-else role="alert" class="flex flex-wrap items-center gap-2 text-sm text-gray-700">
    <span>{{ question }}</span>
    <button type="button" class="px-3 py-2 rounded-lg font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-60" :disabled="disabled" @click="confirm">Sí</button>
    <button type="button" class="px-3 py-2 rounded-lg font-semibold border border-gray-300 hover:bg-gray-50" @click="asking = false">No</button>
  </div>
</template>
