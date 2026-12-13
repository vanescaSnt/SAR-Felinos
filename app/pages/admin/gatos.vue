<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth', role: 'FUNCIONARIO' })

interface Gato {
  id: number
  nome: string
  idade: number
  vacinas: string | null
  descricao: string | null
  cor: string
  foto: string | null
  status: 'DISPONIVEL' | 'EM_PROCESSO_ADOCAO' | 'ADOTADO'
  createdAt: string
  updatedAt: string
}

const statusOpcoes: { value: Gato['status']; label: string }[] = [
  { value: 'DISPONIVEL', label: 'Disponível' },
  { value: 'EM_PROCESSO_ADOCAO', label: 'Em processo de adoção' },
  { value: 'ADOTADO', label: 'Adotado' }
]

const statusLabel = Object.fromEntries(
  statusOpcoes.map((opcao) => [opcao.value, opcao.label])
) as Record<Gato['status'], string>

const filtros = reactive({ nome: '', cor: '', status: '' })
const { data: gatos, refresh, pending } = await useFetch<Gato[]>(
  '/api/admin/cats',
  {
    query: filtros,
    default: () => []
  }
)

const mostrarForm = ref(false)
const salvando = ref(false)
const erro = ref('')

const form = reactive({
  id: null as number | null,
  nome: '',
  idade: 0,
  vacinas: '',
  descricao: '',
  cor: '',
  foto: '',
  status: 'DISPONIVEL' as Gato['status']
})

function limparForm() {
  Object.assign(form, {
    id: null,
    nome: '',
    idade: 0,
    vacinas: '',
    descricao: '',
    cor: '',
    foto: '',
    status: 'DISPONIVEL'
  })
}

function novo() {
  limparForm()
  erro.value = ''
  mostrarForm.value = true
}

function editar(gato: Gato) {
  Object.assign(form, {
    id: gato.id,
    nome: gato.nome,
    idade: gato.idade,
    vacinas: gato.vacinas ?? '',
    descricao: gato.descricao ?? '',
    cor: gato.cor,
    foto: gato.foto ?? '',
    status: gato.status
  })
  erro.value = ''
  mostrarForm.value = true
}

async function salvar() {
  salvando.value = true
  erro.value = ''

  const body = {
    nome: form.nome,
    idade: Number(form.idade),
    vacinas: form.vacinas,
    descricao: form.descricao,
    cor: form.cor,
    foto: form.foto,
    status: form.status
  }

  try {
    if (form.id) {
      await $fetch(`/api/admin/cats/${form.id}`, { method: 'PATCH', body })
    } else {
      await $fetch('/api/admin/cats', { method: 'POST', body })
    }
    mostrarForm.value = false
    await refresh()
  } catch (error: any) {
    erro.value = error?.data?.statusMessage || 'Não foi possível salvar o gato'
  } finally {
    salvando.value = false
  }
}

async function excluir(gato: Gato) {
  if (
    !confirm(
      `Excluir o gato ${gato.nome}? As solicitações vinculadas também serão removidas.`
    )
  ) {
    return
  }

  erro.value = ''

  try {
    await $fetch(`/api/admin/cats/${gato.id}`, { method: 'DELETE' })
    await refresh()
  } catch (error: any) {
    erro.value = error?.data?.statusMessage || 'Não foi possível excluir o gato'
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Gatos</h1>
      <button
        type="button"
        class="rounded-md bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700"
        @click="novo"
      >
        Novo gato
      </button>
    </div>

    <p v-if="erro" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      {{ erro }}
    </p>

    <form
      class="flex flex-wrap items-end gap-3 rounded-lg border border-gray-200 bg-white p-4"
      @submit.prevent="refresh()"
    >
      <label class="flex flex-col text-sm">
        Nome
        <input
          v-model="filtros.nome"
          type="text"
          class="mt-1 rounded-md border border-gray-300 px-3 py-1.5"
        >
      </label>
      <label class="flex flex-col text-sm">
        Cor
        <input
          v-model="filtros.cor"
          type="text"
          class="mt-1 rounded-md border border-gray-300 px-3 py-1.5"
        >
      </label>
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
      <button
        type="submit"
        class="rounded-md border border-emerald-600 px-4 py-1.5 text-sm text-emerald-700 hover:bg-emerald-50"
      >
        Filtrar
      </button>
    </form>

    <form
      v-if="mostrarForm"
      class="space-y-4 rounded-lg border border-gray-200 bg-white p-4"
      @submit.prevent="salvar"
    >
      <h2 class="text-lg font-semibold">
        {{ form.id ? 'Editar gato' : 'Cadastrar gato' }}
      </h2>

      <div class="grid gap-4 sm:grid-cols-2">
        <label class="flex flex-col text-sm">
          Nome
          <input
            v-model="form.nome"
            type="text"
            required
            class="mt-1 rounded-md border border-gray-300 px-3 py-2"
          >
        </label>
        <label class="flex flex-col text-sm">
          Idade (anos)
          <input
            v-model.number="form.idade"
            type="number"
            min="0"
            max="100"
            required
            class="mt-1 rounded-md border border-gray-300 px-3 py-2"
          >
        </label>
        <label class="flex flex-col text-sm">
          Cor
          <input
            v-model="form.cor"
            type="text"
            required
            class="mt-1 rounded-md border border-gray-300 px-3 py-2"
          >
        </label>
        <label class="flex flex-col text-sm">
          Status
          <select
            v-model="form.status"
            class="mt-1 rounded-md border border-gray-300 px-3 py-2"
          >
            <option v-for="opcao in statusOpcoes" :key="opcao.value" :value="opcao.value">
              {{ opcao.label }}
            </option>
          </select>
        </label>
        <label class="flex flex-col text-sm sm:col-span-2">
          Vacinas
          <input
            v-model="form.vacinas"
            type="text"
            class="mt-1 rounded-md border border-gray-300 px-3 py-2"
          >
        </label>
        <label class="flex flex-col text-sm sm:col-span-2">
          URL da foto
          <input
            v-model="form.foto"
            type="text"
            class="mt-1 rounded-md border border-gray-300 px-3 py-2"
          >
        </label>
        <label class="flex flex-col text-sm sm:col-span-2">
          Descrição
          <textarea
            v-model="form.descricao"
            rows="3"
            class="mt-1 rounded-md border border-gray-300 px-3 py-2"
          />
        </label>
      </div>

      <div class="flex gap-2">
        <button
          type="submit"
          :disabled="salvando"
          class="rounded-md bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
        <button
          type="button"
          class="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
          @click="mostrarForm = false"
        >
          Cancelar
        </button>
      </div>
    </form>

    <p
      v-if="!gatos.length && !pending"
      class="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600"
    >
      Nenhum gato cadastrado.
    </p>

    <div v-else class="overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table class="min-w-full divide-y divide-gray-200 text-sm">
        <thead class="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th class="px-4 py-3">Nome</th>
            <th class="px-4 py-3">Idade</th>
            <th class="px-4 py-3">Cor</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="gato in gatos" :key="gato.id">
            <td class="px-4 py-3 font-medium">{{ gato.nome }}</td>
            <td class="px-4 py-3">{{ gato.idade }} ano(s)</td>
            <td class="px-4 py-3">{{ gato.cor }}</td>
            <td class="px-4 py-3">
              <span class="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">
                {{ statusLabel[gato.status] }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  class="rounded-md border border-gray-300 px-3 py-1 text-xs hover:bg-gray-50"
                  @click="editar(gato)"
                >
                  Editar
                </button>
                <button
                  type="button"
                  class="rounded-md border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50"
                  @click="excluir(gato)"
                >
                  Excluir
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
