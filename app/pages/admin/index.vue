<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth', role: 'FUNCIONARIO' })
</script>

<template>
  <div class="space-y-5 text-[#27153d]">
    <h1 class="text-3xl font-bold">Visão geral</h1>
    <div class="grid gap-4 sm:grid-cols-3">
      <div class="rounded-3xl border border-[#f6b6b7] bg-white p-5">
        <span aria-hidden="true" class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#ffebed] text-2xl">🐱</span>
        <p class="text-sm font-semibold text-[#27153d]/70">Gatos cadastrados</p>
        <p class="text-4xl font-bold">—</p>
      </div>
      <div class="rounded-3xl border border-[#f6b6b7] bg-white p-5">
        <span aria-hidden="true" class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f6b6b7]/50 text-2xl">💌</span>
        <p class="text-sm font-semibold text-[#27153d]/70">Solicitações pendentes</p>
        <p class="text-4xl font-bold">—</p>
      </div>
      <div class="rounded-3xl border border-[#f6b6b7] bg-white p-5">
        <span aria-hidden="true" class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#a6c9b6]/50 text-2xl">🏡</span>
        <p class="text-sm font-semibold text-[#27153d]/70">Clientes</p>
        <p class="text-4xl font-bold">—</p>
      </div>
    </div>
    <p class="rounded-3xl border-2 border-dashed border-[#f6b6b7] px-5 py-4 text-center text-sm text-[#27153d]/70">
      Métricas e atalhos serão implementados nas próximas etapas.
    </p>
  </div>
</template>
