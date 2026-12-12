<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth', role: 'FUNCIONARIO' })
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-2xl font-bold">Visão geral</h1>
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="rounded-lg border border-gray-200 bg-white p-5">
        <p class="text-sm text-gray-500">Gatos cadastrados</p>
        <p class="text-3xl font-bold">—</p>
      </div>
      <div class="rounded-lg border border-gray-200 bg-white p-5">
        <p class="text-sm text-gray-500">Solicitações pendentes</p>
        <p class="text-3xl font-bold">—</p>
      </div>
      <div class="rounded-lg border border-gray-200 bg-white p-5">
        <p class="text-sm text-gray-500">Clientes</p>
        <p class="text-3xl font-bold">—</p>
      </div>
    </div>
    <p class="text-sm text-gray-500">Métricas e atalhos serão implementados nas próximas etapas.</p>
  </div>
</template>
