<script setup lang="ts">
const { fetch: fetchSession } = useUserSession()

const form = reactive({ nome: '', email: '', telefone: '', senha: '' })
const erro = ref('')
const carregando = ref(false)

async function cadastrar() {
  erro.value = ''
  carregando.value = true

  try {
    await $fetch('/api/auth/register', { method: 'POST', body: form })
    await fetchSession()
    await navigateTo('/')
  } catch (error: any) {
    erro.value = error?.data?.statusMessage || 'Não foi possível cadastrar'
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-md">
    <h1 class="mb-6 text-2xl font-bold">Criar conta</h1>

    <form class="space-y-4 rounded-lg border border-gray-200 bg-white p-6" @submit.prevent="cadastrar">
      <label class="block text-sm">
        Nome
        <input
          v-model="form.nome"
          type="text"
          required
          class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        >
      </label>

      <label class="block text-sm">
        E-mail
        <input
          v-model="form.email"
          type="email"
          required
          class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        >
      </label>

      <label class="block text-sm">
        Telefone
        <input
          v-model="form.telefone"
          type="tel"
          required
          class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        >
      </label>

      <label class="block text-sm">
        Senha
        <input
          v-model="form.senha"
          type="password"
          minlength="8"
          required
          class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        >
      </label>

      <p v-if="erro" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {{ erro }}
      </p>

      <button
        type="submit"
        :disabled="carregando"
        class="w-full rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {{ carregando ? 'Cadastrando...' : 'Cadastrar' }}
      </button>
    </form>

    <p class="mt-4 text-center text-sm text-gray-600">
      Já tem conta?
      <NuxtLink to="/login" class="text-emerald-700 hover:underline">Entrar</NuxtLink>
    </p>
  </section>
</template>
