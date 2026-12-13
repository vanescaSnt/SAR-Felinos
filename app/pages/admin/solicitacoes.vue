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
  <div class="space-y-5">
    <h1 class="text-2xl font-bold">Solicitações</h1>

    <p v-if="erro" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      {{ erro }}
    </p>

    <form
      class="flex flex-wrap items-end gap-3 rounded-lg border border-gray-200 bg-white p-4"
      @submit.prevent="refresh()"
    >
      <label class="flex flex-col text-sm">
        Status
        <select
          v-model="filtros.status"
          class="mt-1 rounded-md border border-gray-300 px-3 py-1.5"
        >
          <option value="">Todos</option>
          <option v-for="opcao in statusOpcoes" :key="opcao.value" :value="opcao.value">
            {{ opcao.label }}
          </option>
        </select>
      </label>
      <label class="flex flex-col text-sm">
        Tipo
        <select
          v-model="filtros.tipo"
          class="mt-1 rounded-md border border-gray-300 px-3 py-1.5"
        >
          <option value="">Todos</option>
          <option value="ADOCAO">Adoção</option>
          <option value="APADRINHAMENTO">Apadrinhamento</option>
        </select>
      </label>
      <label class="flex flex-col text-sm">
        ID do gato
        <input
          v-model="filtros.gatoId"
          type="number"
          min="1"
          class="mt-1 w-32 rounded-md border border-gray-300 px-3 py-1.5"
        >
      </label>
      <button
        type="submit"
        class="rounded-md border border-emerald-600 px-4 py-1.5 text-sm text-emerald-700 hover:bg-emerald-50"
      >
        Filtrar
      </button>
    </form>

    <p
      v-if="!solicitacoes.length && !pending"
      class="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600"
    >
      Nenhuma solicitação encontrada.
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
              {{ solicitacao.cliente.nome }} · {{ solicitacao.gato.nome }}
            </h2>
            <p class="text-sm text-gray-600">
              {{ tipoLabel[solicitacao.tipo] }} · Gato {{ solicitacao.gato.status }}
            </p>
          </div>

          <label class="flex flex-col text-sm">
            Status
            <select
              :value="solicitacao.status"
              :disabled="atualizando === solicitacao.id"
              class="mt-1 rounded-md border border-gray-300 px-3 py-1.5 disabled:opacity-60"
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

        <dl class="mt-4 grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
          <div>
            <dt class="font-medium text-gray-500">E-mail</dt>
            <dd>{{ solicitacao.cliente.email }}</dd>
          </div>
          <div>
            <dt class="font-medium text-gray-500">Telefone</dt>
            <dd>
              {{ solicitacao.dadosFormulario?.telefone || solicitacao.cliente.telefone }}
            </dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="font-medium text-gray-500">Mensagem</dt>
            <dd class="whitespace-pre-line">
              {{ solicitacao.dadosFormulario?.mensagem || 'Não informada' }}
            </dd>
          </div>
        </dl>
      </article>
    </div>
  </div>
</template>
