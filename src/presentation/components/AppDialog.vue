<script setup lang="ts">
import { onMounted, useId, useTemplateRef } from 'vue';

defineProps<{ title: string }>();
const emit = defineEmits<{ close: [] }>();

const dialog = useTemplateRef<HTMLDialogElement>('dialog');
const titleId = useId();

// showModal retiene el foco y cierra con Escape.
onMounted(() => dialog.value?.showModal());
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    class="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-6 shadow-xl backdrop:bg-gray-900/50"
    @close="emit('close')"
  >
    <h3 :id="titleId" class="mb-4 text-2xl font-bold text-gray-800">{{ title }}</h3>
    <slot :close="() => dialog?.close()" />
  </dialog>
</template>
