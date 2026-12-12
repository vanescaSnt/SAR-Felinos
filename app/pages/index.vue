<script setup lang="ts">
const filtros = reactive({ nome: '', cor: '' })

const { data: gatos, refresh } = await useFetch('/api/cats', {
  query: filtros,
  default: () => []
})

const statusLabel: Record<string, string> = {
  DISPONIVEL: 'Disponível',
  EM_PROCESSO_ADOCAO: 'Em processo de adoção',
  ADOTADO: 'Adotado'
}
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="text-2xl font-bold">Gatos disponíveis</h1>
        <p class="text-gray-600">Encontre seu novo companheiro.</p>
      </div>

      <form
        class="flex flex-wrap items-end gap-2"
        @submit.prevent="refresh()"
      >
        <label class="flex flex-col text-sm">
          Nome
          <input
            v-model="filtros.nome"
            type="text"
            placeholder="Buscar por nome"
            class="mt-1 rounded-md border border-gray-300 px-3 py-1.5"
          >
        </label>
        <label class="flex flex-col text-sm">
          Cor
          <input
            v-model="filtros.cor"
            type="text"
            placeholder="Buscar por cor"
            class="mt-1 rounded-md border border-gray-300 px-3 py-1.5"
          >
        </label>
        <button
          type="submit"
          class="rounded-md bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700"
        >
          Pesquisar
        </button>
      </form>
    </div>

    <p v-if="!gatos.length" class="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">
      Nenhum gato encontrado.
    </p>

    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="gato in gatos"
        :key="gato.id"
        :to="`/gatos/${gato.id}`"
        class="overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:shadow-md"
      >
        <div class="flex h-40 items-center justify-center bg-gray-100 text-4xl">
          🐈
        </div>
        <div class="space-y-1 p-4">
          <h2 class="font-semibold">{{ gato.nome }}</h2>
          <p class="text-sm text-gray-600">{{ gato.idade }} ano(s) • {{ gato.cor }}</p>
          <span class="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">
            {{ statusLabel[gato.status] ?? gato.status }}
          </span>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
