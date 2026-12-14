<script setup lang="ts">
const { loggedIn, user, clear } = useUserSession()

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  await navigateTo('/')
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#fff8f9] text-[#27153d]">
    <header class="border-b-2 border-[#f6b6b7] bg-[#ffebed]">
      <div
        class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3"
      >
        <NuxtLink to="/" class="flex items-center gap-2 rounded-full text-xl font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]">
          <span aria-hidden="true" class="flex h-10 w-10 items-center justify-center rounded-full bg-white">🐱</span>
          SAR Felinos
        </NuxtLink>

        <nav class="flex flex-wrap items-center gap-2 text-sm">
          <NuxtLink to="/" class="rounded-full px-4 py-2 font-semibold hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]" exact-active-class="bg-white">Gatos</NuxtLink>

          <template v-if="loggedIn && user">
            <NuxtLink
              v-if="user.tipo === 'CLIENTE'"
              to="/minhas-solicitacoes"
              class="rounded-full px-4 py-2 font-semibold hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
              active-class="bg-white"
            >
              Minhas solicitações
            </NuxtLink>

            <NuxtLink
              v-if="user.tipo === 'FUNCIONARIO'"
              to="/admin"
              class="rounded-full px-4 py-2 font-semibold hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
              active-class="bg-white"
            >
              Painel
            </NuxtLink>

            <span class="px-2 text-[#27153d]/70">{{ user.nome }}</span>

            <button
              type="button"
              class="rounded-full border-2 border-[#27153d] px-5 py-1.5 font-semibold hover:bg-[#27153d] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
              @click="logout"
            >
              Sair
            </button>
          </template>

          <template v-else>
            <NuxtLink to="/login" class="rounded-full px-4 py-2 font-semibold hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]" active-class="bg-white">Entrar</NuxtLink>
            <NuxtLink
              to="/cadastro"
              class="rounded-full bg-[#35727d] px-5 py-2 font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
            >
              Cadastrar
            </NuxtLink>
          </template>
        </nav>
      </div>
    </header>

    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <slot />
    </main>

    <footer class="border-t-2 border-[#f6b6b7] bg-[#ffebed]">
      <div class="mx-auto w-full max-w-5xl p-4 md:flex md:items-center md:justify-between">
        <span class="block text-sm text-[#27153d]/70 sm:text-center">
          © 2026 <NuxtLink to="/" class="hover:underline">SAR Felinos</NuxtLink>. Sistema de gestão e adoção de gatos.
        </span>

        <ul class="mt-3 flex flex-wrap items-center gap-4 text-sm font-medium text-[#27153d]/70 sm:justify-center md:mt-0 md:gap-6">
          <li>
            <NuxtLink to="/" class="hover:underline">Gatos</NuxtLink>
          </li>

          <li v-if="loggedIn && user?.tipo === 'CLIENTE'">
            <NuxtLink to="/minhas-solicitacoes" class="hover:underline">Minhas solicitações</NuxtLink>
          </li>
          <li v-if="loggedIn && user?.tipo === 'FUNCIONARIO'">
            <NuxtLink to="/admin" class="hover:underline">Painel</NuxtLink>
          </li>

          <template v-if="!loggedIn">
            <li>
              <NuxtLink to="/login" class="hover:underline">Entrar</NuxtLink>
            </li>
            <li>
              <NuxtLink to="/cadastro" class="hover:underline">Cadastrar</NuxtLink>
            </li>
          </template>
        </ul>
      </div>
    </footer>
  </div>
</template>