<script setup lang="ts">
defineProps<{ title: string }>();
</script>

<template>
  <main class="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 flex items-center justify-center p-4">
    <div class="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center text-gray-600">
      <h1 class="text-2xl font-bold text-gray-800 mb-2">{{ title }}</h1>
      <slot />
    </div>
  </main>
</template>
