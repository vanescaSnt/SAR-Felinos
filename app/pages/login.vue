<script setup lang="ts">
const route = useRoute()
const { fetch: fetchSession } = useUserSession()

const form = reactive({ email: '', senha: '' })
const erro = ref('')
const carregando = ref(false)

async function entrar() {
  erro.value = ''
  carregando.value = true

  try {
    await $fetch('/api/auth/login', { method: 'POST', body: form })
    await fetchSession()
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await navigateTo(redirect)
  } catch (error: any) {
    erro.value = error?.data?.statusMessage || 'Não foi possível entrar'
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-md">
    <h1 class="mb-6 text-2xl font-bold">Entrar</h1>

    <form class="space-y-4 rounded-lg border border-gray-200 bg-white p-6" @submit.prevent="entrar">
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
        Senha
        <input
          v-model="form.senha"
          type="password"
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
        {{ carregando ? 'Entrando...' : 'Entrar' }}
      </button>
    </form>

    <p class="mt-4 text-center text-sm text-gray-600">
      Não tem conta?
      <NuxtLink to="/cadastro" class="text-emerald-700 hover:underline">Cadastre-se</NuxtLink>
    </p>
  </section>
</template>
