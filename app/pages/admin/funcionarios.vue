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
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-2xl font-bold">Funcionários</h1>
      <button
        type="button"
        class="rounded-md bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700"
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
      class="space-y-4 rounded-lg border border-gray-200 bg-white p-4"
      @submit.prevent="salvar"
    >
      <h2 class="text-lg font-semibold">
        {{ form.id ? 'Editar funcionário' : 'Cadastrar funcionário' }}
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
          E-mail
          <input
            v-model="form.email"
            type="email"
            required
            class="mt-1 rounded-md border border-gray-300 px-3 py-2"
          >
        </label>
        <label class="flex flex-col text-sm sm:col-span-2">
          {{ form.id ? 'Nova senha (opcional)' : 'Senha' }}
          <input
            v-model="form.senha"
            type="password"
            :required="!form.id"
            minlength="8"
            class="mt-1 rounded-md border border-gray-300 px-3 py-2"
          >
        </label>
        <label class="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            v-model="form.admin"
            type="checkbox"
            :disabled="editandoProprioUsuario"
            class="h-4 w-4 rounded border-gray-300"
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
      v-if="!funcionarios.length && !pending"
      class="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600"
    >
      Nenhum funcionário cadastrado.
    </p>

    <div v-else class="overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table class="min-w-full divide-y divide-gray-200 text-sm">
        <thead class="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th class="px-4 py-3">Nome</th>
            <th class="px-4 py-3">E-mail</th>
            <th class="px-4 py-3">Perfil</th>
            <th class="px-4 py-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="funcionario in funcionarios" :key="funcionario.id">
            <td class="px-4 py-3 font-medium">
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
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-gray-100 text-gray-700'
                "
                class="rounded-full px-2 py-0.5 text-xs"
              >
                {{ funcionario.admin ? 'Administrador' : 'Funcionário' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex justify-end gap-2">
                <button
                  type="button"
                  class="rounded-md border border-gray-300 px-3 py-1 text-xs hover:bg-gray-50"
                  @click="editar(funcionario)"
                >
                  Editar
                </button>
                <button
                  type="button"
                  :disabled="funcionario.id === user?.id"
                  class="rounded-md border border-red-300 px-3 py-1 text-xs text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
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
