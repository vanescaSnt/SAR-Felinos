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
  <div class="space-y-5 text-[#27153d]">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl font-bold">Gatos</h1>
      <button
        type="button"
        class="rounded-full bg-[#35727d] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
        @click="novo"
      >
        Novo gato
      </button>
    </div>

    <p v-if="erro" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      {{ erro }}
    </p>

    <form
      class="flex flex-wrap items-end gap-3 rounded-3xl border border-[#f6b6b7] bg-[#ffebed] p-5"
      @submit.prevent="refresh()"
    >
      <label class="flex w-full flex-col text-sm font-semibold sm:w-56">
        Nome
        <input
          v-model="filtros.nome"
          type="text"
          class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2 font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
      </label>
      <label class="flex w-full flex-col text-sm font-semibold sm:w-56">
        Cor
        <input
          v-model="filtros.cor"
          type="text"
          class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2 font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
      </label>
      <label class="flex w-full flex-col text-sm font-semibold sm:w-56">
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
      <button
        type="submit"
        class="rounded-full border-2 border-[#35727d] bg-white px-6 py-2 text-sm font-semibold text-[#2b5f69] hover:bg-[#a6c9b6]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
      >
        Filtrar
      </button>
    </form>

    <form
      v-if="mostrarForm"
      class="relative mx-auto mt-12 max-w-2xl rounded-3xl border-2 border-[#f6b6b7] bg-white text-[#27153d]"
      @submit.prevent="salvar"
    >
      <!-- orelhas de gato hihihihihihihi -->
      <span aria-hidden="true" class="absolute -top-7 left-8 h-8 w-12 -rotate-6 bg-[#f6b6b7] [clip-path:polygon(20%_0,100%_100%,0_100%)]" />
      <span aria-hidden="true" class="absolute -top-7 right-8 h-8 w-12 rotate-6 bg-[#f6b6b7] [clip-path:polygon(80%_0,100%_100%,0_100%)]" />

      <div class="rounded-t-[22px] bg-[#ffebed] px-6 py-5 text-center">
        <h2 class="text-2xl font-bold">
          {{ form.id ? 'Editar gato' : 'Cadastrar gato' }}
        </h2>
        <p class="mt-1 text-sm text-[#27153d]/75">
          Conte sobre o gatinho para ele encontrar um lar.
        </p>
      </div>

      <div class="grid gap-4 p-6 sm:grid-cols-2">
        <label class="flex flex-col gap-1.5 text-sm font-semibold">
          Nome
          <input
            v-model="form.nome"
            type="text"
            required
            placeholder="Ex.: Mingau"
            class="rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal text-[#27153d] placeholder:text-[#27153d]/45 focus:border-[#3e828e] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <label class="flex flex-col gap-1.5 text-sm font-semibold">
          Idade (anos)
          <input
            v-model.number="form.idade"
            type="number"
            min="0"
            max="100"
            required
            class="rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal text-[#27153d] placeholder:text-[#27153d]/45 focus:border-[#3e828e] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <label class="flex flex-col gap-1.5 text-sm font-semibold">
          Cor
          <input
            v-model="form.cor"
            type="text"
            required
            placeholder="Ex.: rajado, preto e branco"
            class="rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal text-[#27153d] placeholder:text-[#27153d]/45 focus:border-[#3e828e] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <label class="flex flex-col gap-1.5 text-sm font-semibold">
          Status
          <select
            v-model="form.status"
            class="rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal text-[#27153d] placeholder:text-[#27153d]/45 focus:border-[#3e828e] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
            <option v-for="opcao in statusOpcoes" :key="opcao.value" :value="opcao.value">
              {{ opcao.label }}
            </option>
          </select>
        </label>
        <label class="flex flex-col gap-1.5 text-sm font-semibold sm:col-span-2">
          Vacinas
          <input
            v-model="form.vacinas"
            type="text"
            placeholder="Ex.: V4, antirrábica"
            class="rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal text-[#27153d] placeholder:text-[#27153d]/45 focus:border-[#3e828e] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <label class="flex flex-col gap-1.5 text-sm font-semibold sm:col-span-2">
          URL da foto
          <input
            v-model="form.foto"
            type="text"
            placeholder="https://..."
            class="rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal text-[#27153d] placeholder:text-[#27153d]/45 focus:border-[#3e828e] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <label class="flex flex-col gap-1.5 text-sm font-semibold sm:col-span-2">
          Descrição
          <textarea
            v-model="form.descricao"
            rows="3"
            placeholder="Como é o jeitinho dele?"
            class="rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal text-[#27153d] placeholder:text-[#27153d]/45 focus:border-[#3e828e] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          />
        </label>
      </div>

      <div class="flex flex-col-reverse gap-3 px-6 pb-6 sm:flex-row sm:justify-end">
        <button
          type="button"
          class="rounded-full border border-[#f6b6b7] px-6 py-2.5 text-sm font-semibold hover:bg-[#ffebed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
          @click="mostrarForm = false"
        >
          Cancelar
        </button>
        <button
          type="submit"
          :disabled="salvando"
          class="rounded-full bg-[#35727d] px-8 py-2.5 text-sm font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27153d] disabled:opacity-60"
        >
          {{ salvando ? 'Salvando...' : 'Salvar gato' }}
        </button>
      </div>
    </form>

    <p
      v-if="!gatos.length && !pending"
      class="rounded-3xl border-2 border-dashed border-[#f6b6b7] bg-white p-8 text-center"
    >
      Nenhum gato cadastrado.
    </p>

    <div v-else class="overflow-x-auto rounded-3xl border border-[#f6b6b7] bg-white">
      <table class="min-w-full text-sm">
        <thead class="bg-[#ffebed] text-left">
          <tr>
            <th class="px-4 py-3">Nome</th>
            <th class="px-4 py-3">Idade</th>
            <th class="px-4 py-3">Cor</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#ffebed]">
          <tr v-for="gato in gatos" :key="gato.id" class="hover:bg-[#fffafb]">
            <td class="px-4 py-3 text-base font-semibold">{{ gato.nome }}</td>
            <td class="px-4 py-3">{{ gato.idade }} ano(s)</td>
            <td class="px-4 py-3">{{ gato.cor }}</td>
            <td class="px-4 py-3">
              <span class="whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold"
                :class="{
                  'bg-[#a6c9b6]/50 text-[#1f4a3a]': gato.status === 'DISPONIVEL',
                  'bg-[#f6b6b7]/60 text-[#6b2233]': gato.status === 'EM_PROCESSO_ADOCAO',
                  'bg-[#27153d]/10 text-[#27153d]': gato.status === 'ADOTADO'
                }">
                {{ statusLabel[gato.status] }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  class="rounded-full border border-[#3e828e] px-4 py-1.5 text-xs font-semibold text-[#2b5f69] hover:bg-[#a6c9b6]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
                  @click="editar(gato)"
                >
                  Editar
                </button>
                <button
                  type="button"
                  class="rounded-full border border-red-300 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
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
