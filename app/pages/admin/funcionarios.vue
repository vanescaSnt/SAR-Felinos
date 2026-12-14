<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'auth', role: 'ADMIN' })

interface Funcionario {
  id: number
  email: string
  nome: string
  admin: boolean
  createdAt: string
}

const { user } = useUserSession()
const { data: funcionarios, refresh, pending } = await useFetch<Funcionario[]>(
  '/api/admin/funcionarios',
  { default: () => [] }
)

const mostrarForm = ref(false)
const salvando = ref(false)
const erro = ref('')

const form = reactive({
  id: null as number | null,
  nome: '',
  email: '',
  senha: '',
  admin: false
})

const editandoProprioUsuario = computed(
  () => form.id !== null && form.id === user.value?.id
)

function limparForm() {
  Object.assign(form, {
    id: null,
    nome: '',
    email: '',
    senha: '',
    admin: false
  })
}

function novo() {
  limparForm()
  erro.value = ''
  mostrarForm.value = true
}

function editar(funcionario: Funcionario) {
  Object.assign(form, {
    id: funcionario.id,
    nome: funcionario.nome,
    email: funcionario.email,
    senha: '',
    admin: funcionario.admin
  })
  erro.value = ''
  mostrarForm.value = true
}

async function salvar() {
  salvando.value = true
  erro.value = ''

  const body: Record<string, unknown> = {
    nome: form.nome,
    email: form.email,
    admin: form.admin
  }

  if (form.senha) {
    body.senha = form.senha
  }

  try {
    if (form.id) {
      await $fetch(`/api/admin/funcionarios/${form.id}`, {
        method: 'PATCH',
        body
      })
    } else {
      await $fetch('/api/admin/funcionarios', {
        method: 'POST',
        body
      })
    }
    mostrarForm.value = false
    await refresh()
  } catch (error: any) {
    erro.value =
      error?.data?.statusMessage || 'Não foi possível salvar o funcionário'
  } finally {
    salvando.value = false
  }
}

async function excluir(funcionario: Funcionario) {
  if (!confirm(`Excluir o funcionário ${funcionario.nome}?`)) {
    return
  }

  erro.value = ''

  try {
    await $fetch(`/api/admin/funcionarios/${funcionario.id}`, {
      method: 'DELETE'
    })
    await refresh()
  } catch (error: any) {
    erro.value =
      error?.data?.statusMessage || 'Não foi possível excluir o funcionário'
  }
}
</script>

<template>
  <div class="space-y-5 text-[#27153d]">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl font-bold">Funcionários</h1>
      <button
        type="button"
        class="rounded-full bg-[#35727d] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
        @click="novo"
      >
        Novo funcionário
      </button>
    </div>

    <p v-if="erro" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      {{ erro }}
    </p>

    <form
      v-if="mostrarForm"
      class="mx-auto max-w-2xl space-y-4 rounded-3xl border-2 border-[#f6b6b7] bg-white p-5"
      @submit.prevent="salvar"
    >
      <h2 class="rounded-2xl bg-[#ffebed] px-4 py-3 text-center text-xl font-bold">
        {{ form.id ? 'Editar funcionário' : 'Cadastrar funcionário' }}
      </h2>

      <div class="grid gap-4 sm:grid-cols-2">
        <label class="flex flex-col text-sm font-semibold">
          Nome
          <input
            v-model="form.nome"
            type="text"
            required
            class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <label class="flex flex-col text-sm font-semibold">
          E-mail
          <input
            v-model="form.email"
            type="email"
            required
            class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <label class="flex flex-col text-sm font-semibold sm:col-span-2">
          {{ form.id ? 'Nova senha (opcional)' : 'Senha' }}
          <input
            v-model="form.senha"
            type="password"
            :required="!form.id"
            minlength="8"
            class="mt-1 rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
          >
        </label>
        <label class="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            v-model="form.admin"
            type="checkbox"
            :disabled="editandoProprioUsuario"
            class="h-4 w-4 accent-[#35727d]"
          >
          Administrador
          <span v-if="editandoProprioUsuario" class="text-xs text-gray-500">
            (você não pode remover seu próprio acesso)
          </span>
        </label>
      </div>

      <div class="flex gap-2">
        <button
          type="submit"
          :disabled="salvando"
          class="rounded-full bg-[#35727d] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e] disabled:opacity-60"
        >
          {{ salvando ? 'Salvando...' : 'Salvar' }}
        </button>
        <button
          type="button"
          class="rounded-full border border-[#f6b6b7] px-6 py-2.5 text-sm font-semibold hover:bg-[#ffebed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
          @click="mostrarForm = false"
        >
          Cancelar
        </button>
      </div>
    </form>

    <p
      v-if="!funcionarios.length && !pending"
      class="rounded-3xl border-2 border-dashed border-[#f6b6b7] bg-white p-8 text-center"
    >
      Nenhum funcionário cadastrado.
    </p>

    <div v-else class="overflow-x-auto rounded-3xl border border-[#f6b6b7] bg-white">
      <table class="min-w-full text-sm">
        <thead class="bg-[#ffebed] text-left">
          <tr>
            <th class="px-4 py-3">Nome</th>
            <th class="px-4 py-3">E-mail</th>
            <th class="px-4 py-3">Perfil</th>
            <th class="px-4 py-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#ffebed]">
          <tr v-for="funcionario in funcionarios" :key="funcionario.id" class="hover:bg-[#fffafb]">
            <td class="px-4 py-3 text-base font-semibold">
              {{ funcionario.nome }}
              <span
                v-if="funcionario.id === user?.id"
                class="ml-1 text-xs text-gray-500"
              >
                (você)
              </span>
            </td>
            <td class="px-4 py-3">{{ funcionario.email }}</td>
            <td class="px-4 py-3">
              <span
                :class="
                  funcionario.admin
                    ? 'bg-[#a6c9b6]/50 text-[#1f4a3a]'
                    : 'bg-[#27153d]/10'
                "
                class="rounded-full px-3 py-1 text-xs font-semibold"
              >
                {{ funcionario.admin ? 'Administrador' : 'Funcionário' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  class="rounded-full border border-[#3e828e] px-4 py-1.5 text-xs font-semibold text-[#2b5f69] hover:bg-[#a6c9b6]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
                  @click="editar(funcionario)"
                >
                  Editar
                </button>
                <button
                  type="button"
                  :disabled="funcionario.id === user?.id"
                  class="rounded-full border border-red-300 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                  @click="excluir(funcionario)"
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
