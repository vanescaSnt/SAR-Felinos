<script setup lang="ts">
definePageMeta({ middleware: 'auth', role: 'CLIENTE' })
</script>

<template>
  <section class="space-y-4">
    <h1 class="text-2xl font-bold">Minhas solicitações</h1>
    <p class="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">
      Você ainda não possui solicitações. (Em construção)
    </p>
  </section>
</template>
