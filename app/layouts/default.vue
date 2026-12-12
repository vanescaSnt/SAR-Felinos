<script setup lang="ts">
const { loggedIn, user, clear } = useUserSession()

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  await navigateTo('/')
}
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header class="border-b border-gray-200 bg-white">
      <div
        class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4"
      >
        <NuxtLink to="/" class="text-lg font-bold text-emerald-700">
          🐱 SAR Felinos
        </NuxtLink>

        <nav class="flex flex-wrap items-center gap-4 text-sm">
          <NuxtLink to="/" class="hover:text-emerald-700">Gatos</NuxtLink>

          <template v-if="loggedIn && user">
            <NuxtLink
              v-if="user.tipo === 'CLIENTE'"
              to="/minhas-solicitacoes"
              class="hover:text-emerald-700"
            >
              Minhas solicitações
            </NuxtLink>

            <NuxtLink
              v-if="user.tipo === 'FUNCIONARIO'"
              to="/admin"
              class="hover:text-emerald-700"
            >
              Painel
            </NuxtLink>

            <span class="text-gray-500">{{ user.nome }}</span>

            <button
              type="button"
              class="rounded-md bg-gray-900 px-3 py-1.5 text-white hover:bg-gray-700"
              @click="logout"
            >
              Sair
            </button>
          </template>

          <template v-else>
            <NuxtLink to="/login" class="hover:text-emerald-700">Entrar</NuxtLink>
            <NuxtLink
              to="/cadastro"
              class="rounded-md bg-emerald-600 px-3 py-1.5 text-white hover:bg-emerald-700"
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

    <footer class="border-t border-gray-200 bg-white py-4 text-center text-sm text-gray-500">
      SAR Felinos — Sistema de gestão e adoção de gatos
    </footer>
  </div>
</template>
