<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth', role: 'ADMIN' })
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Funcionários</h1>
      <button class="rounded-md bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700">
        Novo funcionário
      </button>
    </div>
    <p class="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">
      CRUD de funcionários em construção.
    </p>
  </div>
</template>
