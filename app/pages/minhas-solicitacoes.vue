<script setup lang="ts">
definePageMeta({ middleware: 'auth', role: 'CLIENTE' })

type StatusSolicitacao = 'PENDENTE' | 'EM_ANALISE' | 'APROVADA' | 'RECUSADA'
type TipoSolicitacao = 'ADOCAO' | 'APADRINHAMENTO'

interface DadosFormulario {
  telefone: string
  mensagem: string
}

interface Solicitacao {
  id: number
  tipo: TipoSolicitacao
  status: StatusSolicitacao
  dadosFormulario: DadosFormulario | null
  createdAt: string
  updatedAt: string
  gato: {
    id: number
    nome: string
    foto: string | null
    cor: string
    status: string
  }
}

const { data: solicitacoes, pending } = await useFetch<Solicitacao[]>(
  '/api/applications/mine',
  { default: () => [] }
)

const statusLabel: Record<StatusSolicitacao, string> = {
  PENDENTE: 'Pendente',
  EM_ANALISE: 'Em análise',
  APROVADA: 'Aprovada',
  RECUSADA: 'Recusada'
}

const tipoLabel: Record<TipoSolicitacao, string> = {
  ADOCAO: 'Adoção',
  APADRINHAMENTO: 'Apadrinhamento'
}

const statusClasse: Record<StatusSolicitacao, string> = {
  PENDENTE: 'bg-[#f6b6b7]/60 text-[#6b2233]',
  EM_ANALISE: 'bg-[#27153d]/10 text-[#27153d]',
  APROVADA: 'bg-[#a6c9b6]/50 text-[#1f4a3a]',
  RECUSADA: 'bg-red-100 text-red-800'
}

function formatarData(valor: string) {
  return new Date(valor).toLocaleString('pt-BR')
}
</script>

<template>
  <section class="space-y-5 text-[#27153d]">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Minhas solicitações</h1>
      <NuxtLink
        to="/"
        class="rounded-full border-2 border-[#35727d] px-5 py-2 text-sm font-semibold text-[#2b5f69] hover:bg-[#a6c9b6]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
      >
        Ver gatos disponíveis
      </NuxtLink>
    </div>

    <p
      v-if="!solicitacoes.length && !pending"
      class="rounded-3xl border-2 border-dashed border-[#f6b6b7] bg-white p-8 text-center"
    >
      Você ainda não possui solicitações.
    </p>

    <div v-else class="space-y-4">
      <article
        v-for="solicitacao in solicitacoes"
        :key="solicitacao.id"
        class="rounded-2xl border border-[#f6b6b7] bg-white p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-sm text-[#27153d]/60">
              #{{ solicitacao.id }} · {{ formatarData(solicitacao.createdAt) }}
            </p>
            <h2 class="text-xl font-bold">
              <NuxtLink
                :to="`/gatos/${solicitacao.gato.id}`"
                class="hover:text-[#35727d] hover:underline"
              >
                {{ solicitacao.gato.nome }}
              </NuxtLink>
            </h2>
            <p class="text-sm text-[#27153d]/75">
              {{ tipoLabel[solicitacao.tipo] }} · {{ solicitacao.gato.cor }}
            </p>
          </div>

          <span
            :class="statusClasse[solicitacao.status]"
            class="rounded-full px-3 py-1 text-xs font-semibold"
          >
            {{ statusLabel[solicitacao.status] }}
          </span>
        </div>

        <p
          v-if="solicitacao.dadosFormulario?.mensagem"
          class="mt-3 whitespace-pre-line break-words rounded-2xl bg-[#fff8f9] p-4 text-sm"
        >
          {{ solicitacao.dadosFormulario.mensagem }}
        </p>
      </article>
    </div>
  </section>
</template>
