<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth', role: 'FUNCIONARIO' })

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
  cliente: {
    id: number
    nome: string
    telefone: string
    email: string
  }
  gato: {
    id: number
    nome: string
    foto: string | null
    status: string
  }
}

const statusOpcoes: { value: StatusSolicitacao; label: string }[] = [
  { value: 'PENDENTE', label: 'Pendente' },
  { value: 'EM_ANALISE', label: 'Em análise' },
  { value: 'APROVADA', label: 'Aprovada' },
  { value: 'RECUSADA', label: 'Recusada' }
]

const tipoLabel: Record<TipoSolicitacao, string> = {
  ADOCAO: 'Adoção',
  APADRINHAMENTO: 'Apadrinhamento'
}

const filtros = reactive({ status: '', tipo: '', gatoId: '' })
const { data: solicitacoes, refresh, pending } = await useFetch<Solicitacao[]>(
  '/api/admin/applications',
  {
    query: filtros,
    default: () => []
  }
)

const gatoStatusLabel: Record<string, string> = {
  DISPONIVEL: 'disponível',
  EM_PROCESSO_ADOCAO: 'em processo de adoção',
  ADOTADO: 'adotado'
}

const erro = ref('')
const atualizando = ref<number | null>(null)

function formatarData(valor: string) {
  return new Date(valor).toLocaleString('pt-BR')
}

async function atualizarStatus(
  solicitacao: Solicitacao,
  status: StatusSolicitacao
) {
  erro.value = ''
  atualizando.value = solicitacao.id

  try {
    await $fetch(`/api/admin/applications/${solicitacao.id}`, {
      method: 'PATCH',
      body: { status }
    })
    await refresh()
  } catch (error: any) {
    erro.value =
      error?.data?.statusMessage || 'Não foi possível atualizar a solicitação'
  } finally {
    atualizando.value = null
  }
}
</script>

<template>
  <div class="space-y-5 text-[#27153d]">
    <h1 class="text-3xl font-bold">Solicitações</h1>

    <p v-if="erro" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      {{ erro }}
    </p>

    <form
      class="flex flex-wrap items-end gap-3 rounded-3xl border border-[#f6b6b7] bg-[#ffebed] p-5"
      @submit.prevent="refresh()"
    >
      <label class="flex w-full flex-col text-sm font-semibold sm:w-48">
        Status
        <select
          v-model="filtros.status"
          class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2 font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
          <option value="">Todos</option>
          <option v-for="opcao in statusOpcoes" :key="opcao.value" :value="opcao.value">
            {{ opcao.label }}
          </option>
        </select>
      </label>
      <label class="flex w-full flex-col text-sm font-semibold sm:w-48">
        Tipo
        <select
          v-model="filtros.tipo"
          class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2 font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
          <option value="">Todos</option>
          <option value="ADOCAO">Adoção</option>
          <option value="APADRINHAMENTO">Apadrinhamento</option>
        </select>
      </label>
      <label class="flex w-full flex-col text-sm font-semibold sm:w-48">
        ID do gato
        <input
          v-model="filtros.gatoId"
          type="number"
          min="1"
          class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2 font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
      </label>
      <button
        type="submit"
        class="rounded-full border-2 border-[#35727d] bg-white px-6 py-2 text-sm font-semibold text-[#2b5f69] hover:bg-[#a6c9b6]/30"
      >
        Filtrar
      </button>
    </form>

    <p
      v-if="!solicitacoes.length && !pending"
      class="rounded-3xl border-2 border-dashed border-[#f6b6b7] bg-white p-8 text-center"
    >
      Nenhuma solicitação encontrada.
    </p>

    <div v-else class="space-y-4">
      <article
        v-for="solicitacao in solicitacoes"
        :key="solicitacao.id"
        class="rounded-3xl border border-[#f6b6b7] bg-white p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-sm text-[#27153d]/60">
              #{{ solicitacao.id }} · {{ formatarData(solicitacao.createdAt) }}
            </p>
            <h2 class="text-xl font-bold">
              {{ solicitacao.cliente.nome }} · {{ solicitacao.gato.nome }}
            </h2>
            <p class="text-sm text-[#27153d]/75">
              {{ tipoLabel[solicitacao.tipo] }} · Gato {{ gatoStatusLabel[solicitacao.gato.status] ?? solicitacao.gato.status }}
            </p>
          </div>

          <label class="flex flex-col text-sm font-semibold">
            Status
            <select
              :value="solicitacao.status"
              :disabled="atualizando === solicitacao.id"
              class="mt-1 rounded-full border border-transparent px-4 py-2 font-semibold disabled:opacity-60 focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
              :class="{
                'bg-[#ffebed]': solicitacao.status === 'PENDENTE',
                'bg-[#27153d]/10': solicitacao.status === 'EM_ANALISE',
                'bg-[#a6c9b6]/50': solicitacao.status === 'APROVADA',
                'bg-red-100 text-red-800': solicitacao.status === 'RECUSADA'
              }"
              @change="
                atualizarStatus(
                  solicitacao,
                  ($event.target as HTMLSelectElement).value as StatusSolicitacao
                )
              "
            >
              <option
                v-for="opcao in statusOpcoes"
                :key="opcao.value"
                :value="opcao.value"
              >
                {{ opcao.label }}
              </option>
            </select>
          </label>
        </div>

        <dl class="mt-4 grid gap-3 break-words rounded-2xl bg-[#fff8f9] p-4 text-sm sm:grid-cols-2">
          <div>
            <dt class="font-semibold text-[#35727d]">E-mail</dt>
            <dd>{{ solicitacao.cliente.email }}</dd>
          </div>
          <div>
            <dt class="font-semibold text-[#35727d]">Telefone</dt>
            <dd>
              {{ solicitacao.dadosFormulario?.telefone || solicitacao.cliente.telefone }}
            </dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="font-semibold text-[#35727d]">Mensagem</dt>
            <dd class="whitespace-pre-line">
              {{ solicitacao.dadosFormulario?.mensagem || 'Não informada' }}
            </dd>
          </div>
        </dl>
      </article>
    </div>
  </div>
</template>
