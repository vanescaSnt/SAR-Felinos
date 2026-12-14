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
  <section class="mx-auto max-w-md text-[#27153d]">
    <h1 class="mb-10 text-center text-3xl font-bold">Criar conta</h1>

    <form class="relative space-y-4 rounded-3xl border-2 border-[#f6b6b7] bg-white p-6" @submit.prevent="cadastrar">

      <span aria-hidden="true" class="absolute -top-[30px] left-8 -rotate-6 h-8 w-12 bg-[#f6b6b7] [clip-path:polygon(20%_0,100%_100%,0_100%)]" />
      <span aria-hidden="true" class="absolute -top-[30px] right-8 rotate-6 h-8 w-12 bg-[#f6b6b7] [clip-path:polygon(80%_0,100%_100%,0_100%)]" />

      <label class="block text-sm font-semibold">
        Nome
        <input
          v-model="form.nome"
          type="text"
          required
          class="mt-1 w-full rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
      </label>

      <label class="block text-sm font-semibold">
        E-mail
        <input
          v-model="form.email"
          type="email"
          required
          class="mt-1 w-full rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
      </label>

      <label class="block text-sm font-semibold">
        Telefone
        <input
          v-model="form.telefone"
          type="tel"
          required
          class="mt-1 w-full rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
      </label>

      <label class="block text-sm font-semibold">
        Senha
        <input
          v-model="form.senha"
          type="password"
          minlength="8"
          required
          class="mt-1 w-full rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
      </label>

      <p v-if="erro" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {{ erro }}
      </p>

      <button
        type="submit"
        :disabled="carregando"
        class="w-full rounded-full bg-[#35727d] px-4 py-2.5 font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e] disabled:opacity-60"
      >
        {{ carregando ? 'Cadastrando...' : 'Cadastrar' }}
      </button>
    </form>

    <p class="mt-4 text-center text-sm text-[#27153d]/70">
      Já tem conta?
      <NuxtLink to="/login" class="font-semibold text-[#2b5f69] hover:underline">Entrar</NuxtLink>
    </p>
  </section>
</template>
