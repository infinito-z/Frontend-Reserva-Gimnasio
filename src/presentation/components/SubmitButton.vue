<script setup lang="ts">
defineProps<{ busy?: boolean; error?: string | null }>();
</script>

<template>
  <div>
    <p v-if="error" role="alert" class="mb-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
      {{ error }}
    </p>
    <button
      type="submit"
      class="w-full px-4 py-2 rounded-lg font-semibold bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-60"
      :disabled="busy"
    >
      <slot />
    </button>
  </div>
</template>
