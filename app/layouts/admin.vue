<script setup lang="ts">
const { user } = useUserSession()

const links = [
  { to: '/admin', label: 'Visão geral' },
  { to: '/admin/gatos', label: 'Gatos' },
  { to: '/admin/solicitacoes', label: 'Solicitações' },
  { to: '/admin/funcionarios', label: 'Funcionários', adminOnly: true }
]
</script>

<template>
  <div class="min-h-screen bg-[#fff8f9] text-[#27153d]">
    <div class="mx-auto grid max-w-7xl gap-6 p-4 sm:p-6 md:grid-cols-[240px_minmax(0,1fr)] lg:gap-8 lg:p-8">
      <aside class="self-start rounded-3xl border border-[#f6b6b7] bg-white p-4 md:sticky md:top-8">
        <p class="mb-4 rounded-2xl bg-[#ffebed] px-3 py-3 text-center text-sm font-bold">
          <span aria-hidden="true">🐱</span> Painel administrativo
        </p>

        <nav class="flex flex-wrap gap-1 text-sm md:flex-col">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="rounded-full px-4 py-2.5 hover:bg-[#ffebed] focus-visible:outline-2 focus-visible:outline-[#3e828e]"
            exact-active-class="bg-[#a6c9b6]/50 font-semibold"
          >
            {{ link.label }}
            <span v-if="link.adminOnly && !user?.admin" class="text-xs text-[#27153d]/60">(admin)</span>
          </NuxtLink>
        </nav>
      </aside>

      <section class="min-w-0">
        <slot />
      </section>
    </div>
  </div>
</template>
