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
        <p class="mt-1 text-[#27153d]/70">Encontre seu novo companheiro.</p>
      </div>

      <form
        class="flex flex-wrap items-end gap-2"
        @submit.prevent="refresh()"
      >
        <label class="flex flex-col text-sm font-semibold">
          Nome
          <input
            v-model="filtros.nome"
            type="text"
            placeholder="Buscar por nome"
            class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2 font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <label class="flex flex-col text-sm font-semibold">
          Cor
          <input
            v-model="filtros.cor"
            type="text"
            placeholder="Buscar por cor"
            class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2 font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <button
          type="submit"
          class="rounded-full bg-[#35727d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
        >
          Pesquisar
        </button>
      </form>
    </div>

    <p v-if="!gatos.length" class="rounded-3xl border-2 border-dashed border-[#f6b6b7] bg-white p-8 text-center">
      Nenhum gato encontrado.
    </p>

    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="gato in gatos"
        :key="gato.id"
        :to="`/gatos/${gato.id}`"
        class="overflow-hidden rounded-2xl border border-[#f6b6b7] bg-white transition hover:border-[#f6b6b7] hover:shadow-lg hover:shadow-[#f6b6b7]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
      >
        <img
          v-if="gato.foto"
          :src="gato.foto"
          :alt="`Foto de ${gato.nome}`"
          loading="lazy"
          class="h-40 w-full object-cover"
        >
        <div v-else class="flex h-40 items-center justify-center bg-[#ffebed] text-4xl">
          🐈
        </div>
        <div class="space-y-1 p-4">
          <h2 class="font-bold">{{ gato.nome }}</h2>
          <p class="text-sm text-[#27153d]/70">{{ gato.idade }} ano(s) • {{ gato.cor }}</p>
          <span class="inline-block rounded-full bg-[#a6c9b6]/50 px-2 py-0.5 text-xs font-semibold text-[#1f4a3a]">
            {{ statusLabel[gato.status] ?? gato.status }}
          </span>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>