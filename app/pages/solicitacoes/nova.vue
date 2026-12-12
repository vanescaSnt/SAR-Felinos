<script setup lang="ts">
definePageMeta({ middleware: 'auth', role: 'CLIENTE' })

const route = useRoute()
const tipo = computed(() => (route.query.tipo === 'APADRINHAMENTO' ? 'Apadrinhamento' : 'Adoção'))
</script>

<template>
  <section class="mx-auto max-w-lg space-y-4">
    <h1 class="text-2xl font-bold">Solicitação de {{ tipo }}</h1>
    <p class="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">
      Formulário de solicitação em construção.
    </p>
    <NuxtLink :to="`/gatos/${route.query.gato}`" class="text-sm text-emerald-700 hover:underline">
      ← Voltar para o gato
    </NuxtLink>
  </section>
</template>
