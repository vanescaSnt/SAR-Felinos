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
  <div class="grid gap-6 md:grid-cols-[220px_1fr]">
    <aside class="rounded-lg border border-gray-200 bg-white p-4">
      <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
        Painel administrativo
      </p>

      <nav class="flex flex-col gap-1 text-sm">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="rounded-md px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700"
          active-class="bg-emerald-100 font-medium text-emerald-800"
        >
          {{ link.label }}
          <span v-if="link.adminOnly && !user?.admin" class="text-xs text-gray-400">(admin)</span>
        </NuxtLink>
      </nav>
    </aside>

    <section>
      <slot />
    </section>
  </div>
</template>
