<script setup lang="ts">
import { useId } from 'vue';

defineProps<{ label: string; type?: string; autocomplete?: string; hint?: string; errors?: string[] }>();

const model = defineModel<string>({ required: true });
const id = useId();
</script>

<template>
  <div class="text-left">
    <label :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      :type="type ?? 'text'"
      :autocomplete="autocomplete"
      :aria-invalid="!!errors?.length"
      :aria-describedby="errors?.length || hint ? `${id}-help` : undefined"
      class="w-full px-3 py-2 border rounded-lg"
      :class="errors?.length ? 'border-red-500 bg-red-50' : 'border-gray-300'"
      required
    />
    <p v-if="errors?.length" :id="`${id}-help`" class="mt-1 text-sm text-red-600">{{ errors[0] }}</p>
    <p v-else-if="hint" :id="`${id}-help`" class="mt-1 text-xs text-gray-500">{{ hint }}</p>
  </div>
</template>
