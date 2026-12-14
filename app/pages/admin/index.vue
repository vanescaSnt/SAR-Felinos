<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth', role: 'FUNCIONARIO' })

type StatusSolicitacao = 'PENDENTE' | 'EM_ANALISE' | 'APROVADA' | 'RECUSADA'

interface Metricas {
  gatos: number
  clientes: number
  solicitacoes: {
    total: number
    porStatus: Record<StatusSolicitacao, number>
  }
}

const statusSolicitacao: {
  value: StatusSolicitacao
  label: string
  classe: string
}[] = [
  { value: 'PENDENTE', label: 'Pendente', classe: 'bg-[#ffebed]' },
  { value: 'EM_ANALISE', label: 'Em análise', classe: 'bg-[#27153d]/10' },
  { value: 'APROVADA', label: 'Aprovada', classe: 'bg-[#a6c9b6]/50' },
  { value: 'RECUSADA', label: 'Recusada', classe: 'bg-red-100 text-red-800' }
]

const { data: metricas, pending, error, refresh } = await useFetch<Metricas>(
  '/api/admin/metrics'
)

function valor(numero: number | undefined) {
  return pending.value ? '…' : (numero ?? 0)
}
</script>

<template>
  <div class="space-y-5 text-[#27153d]">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-3xl font-bold">Visão geral</h1>
        <p class="mt-1 text-sm text-[#27153d]/70">
          Resumo atualizado do sistema.
        </p>
      </div>
      <button
        type="button"
        :disabled="pending"
        class="rounded-full border-2 border-[#35727d] bg-white px-5 py-2 text-sm font-semibold text-[#2b5f69] hover:bg-[#a6c9b6]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e] disabled:opacity-60"
        @click="refresh()"
      >
        {{ pending ? 'Atualizando...' : 'Atualizar' }}
      </button>
    </div>

    <p
      v-if="error"
      class="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      Não foi possível carregar as métricas.
      <button
        type="button"
        class="ml-1 font-semibold underline"
        @click="refresh()"
      >
        Tentar novamente
      </button>
    </p>

    <div class="grid gap-4 sm:grid-cols-3">
      <div class="rounded-3xl border border-[#f6b6b7] bg-white p-5">
        <span aria-hidden="true" class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#ffebed] text-2xl">🐱</span>
        <p class="text-sm font-semibold text-[#27153d]/70">Gatos cadastrados</p>
        <p class="text-4xl font-bold">{{ valor(metricas?.gatos) }}</p>
      </div>
      <div class="rounded-3xl border border-[#f6b6b7] bg-white p-5">
        <span aria-hidden="true" class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f6b6b7]/50 text-2xl">💌</span>
        <p class="text-sm font-semibold text-[#27153d]/70">Solicitações pendentes</p>
        <p class="text-4xl font-bold">
          {{ valor(metricas?.solicitacoes.porStatus.PENDENTE) }}
        </p>
      </div>
      <div class="rounded-3xl border border-[#f6b6b7] bg-white p-5">
        <span aria-hidden="true" class="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#a6c9b6]/50 text-2xl">🏡</span>
        <p class="text-sm font-semibold text-[#27153d]/70">Clientes</p>
        <p class="text-4xl font-bold">{{ valor(metricas?.clientes) }}</p>
      </div>
    </div>

    <section class="rounded-3xl border border-[#f6b6b7] bg-white p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-xl font-bold">Solicitações por status</h2>
        <p class="text-sm text-[#27153d]/70">
          Total:
          <span class="font-semibold text-[#27153d]">
            {{ valor(metricas?.solicitacoes.total) }}
          </span>
        </p>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="status in statusSolicitacao"
          :key="status.value"
          class="rounded-2xl p-4"
          :class="status.classe"
        >
          <p class="text-sm font-semibold">{{ status.label }}</p>
          <p class="mt-1 text-3xl font-bold">
            {{ valor(metricas?.solicitacoes.porStatus[status.value]) }}
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
