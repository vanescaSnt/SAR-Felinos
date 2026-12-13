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
  PENDENTE: 'bg-amber-100 text-amber-800',
  EM_ANALISE: 'bg-blue-100 text-blue-800',
  APROVADA: 'bg-emerald-100 text-emerald-800',
  RECUSADA: 'bg-red-100 text-red-800'
}

function formatarData(valor: string) {
  return new Date(valor).toLocaleString('pt-BR')
}
</script>

<template>
  <section class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Minhas solicitações</h1>
      <NuxtLink
        to="/"
        class="rounded-md border border-emerald-600 px-4 py-2 text-sm text-emerald-700 hover:bg-emerald-50"
      >
        Ver gatos disponíveis
      </NuxtLink>
    </div>

    <p
      v-if="!solicitacoes.length && !pending"
      class="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600"
    >
      Você ainda não possui solicitações.
    </p>

    <div v-else class="space-y-4">
      <article
        v-for="solicitacao in solicitacoes"
        :key="solicitacao.id"
        class="rounded-lg border border-gray-200 bg-white p-4"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-sm text-gray-500">
              #{{ solicitacao.id }} · {{ formatarData(solicitacao.createdAt) }}
            </p>
            <h2 class="text-lg font-semibold">
              <NuxtLink
                :to="`/gatos/${solicitacao.gato.id}`"
                class="hover:text-emerald-700"
              >
                {{ solicitacao.gato.nome }}
              </NuxtLink>
            </h2>
            <p class="text-sm text-gray-600">
              {{ tipoLabel[solicitacao.tipo] }} · {{ solicitacao.gato.cor }}
            </p>
          </div>

          <span
            :class="statusClasse[solicitacao.status]"
            class="rounded-full px-3 py-1 text-xs font-medium"
          >
            {{ statusLabel[solicitacao.status] }}
          </span>
        </div>

        <p
          v-if="solicitacao.dadosFormulario?.mensagem"
          class="mt-3 whitespace-pre-line text-sm text-gray-700"
        >
          {{ solicitacao.dadosFormulario.mensagem }}
        </p>
      </article>
    </div>
  </section>
</template>
