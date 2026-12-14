<script setup lang="ts">
const route = useRoute()
const { loggedIn, user } = useUserSession()

const { data: gato } = await useFetch(`/api/cats/${route.params.id}`)

const isCliente = computed(() => loggedIn.value && user.value?.tipo === 'CLIENTE')
const disponivel = computed(() => gato.value?.status === 'DISPONIVEL')

const statusLabel: Record<string, string> = {
  DISPONIVEL: 'Disponível',
  EM_PROCESSO_ADOCAO: 'Em processo de adoção',
  ADOTADO: 'Adotado'
}
</script>

<template>
  <article v-if="gato" class="mx-auto max-w-3xl space-y-6 text-[#27153d]">
    <NuxtLink to="/" class="text-sm mb-2 font-semibold text-[#2b5f69] hover:underline">
      ← Voltar para a listagem
    </NuxtLink>

    <div class="overflow-hidden rounded-3xl border border-[#f6b6b7] bg-white">
      <img
        v-if="gato.foto"
        :src="gato.foto"
        :alt="`Foto de ${gato.nome}`"
        class="h-56 w-full object-cover sm:h-72"
      >
      <div v-else class="flex h-56 items-center justify-center bg-[#ffebed] text-6xl">
        🐈
      </div>

      <div class="space-y-4 p-6">
        <div class="flex items-start justify-between gap-4">
          <h1 class="text-3xl font-bold">{{ gato.nome }}</h1>
          <span class="rounded-full bg-[#a6c9b6]/50 px-3 py-1 text-xs font-semibold">
            {{ statusLabel[gato.status] ?? gato.status }}
          </span>
        </div>

        <dl class="grid gap-3 rounded-2xl bg-[#fff8f9] p-4 text-sm sm:grid-cols-2">
          <div>
            <dt class="font-semibold text-[#35727d]">Idade</dt>
            <dd>{{ gato.idade }} ano(s)</dd>
          </div>
          <div>
            <dt class="font-semibold text-[#35727d]">Cor</dt>
            <dd>{{ gato.cor }}</dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="font-semibold text-[#35727d]">Vacinas</dt>
            <dd>{{ gato.vacinas || 'Não informado' }}</dd>
          </div>
        </dl>

        <p class="whitespace-pre-line">{{ gato.descricao }}</p>

        <div class="flex flex-wrap gap-3 border-t border-[#ffebed] pt-4">
          <template v-if="isCliente && disponivel">
            <NuxtLink
              :to="`/solicitacoes/nova?gato=${gato.id}&tipo=ADOCAO`"
              class="rounded-full bg-[#35727d] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
            >
              Solicitar adoção
            </NuxtLink>
            <NuxtLink
              :to="`/solicitacoes/nova?gato=${gato.id}&tipo=APADRINHAMENTO`"
              class="rounded-full border-2 border-[#35727d] px-6 py-2 text-sm font-semibold text-[#2b5f69] hover:bg-[#a6c9b6]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
            >
              Apadrinhar
            </NuxtLink>
          </template>

          <p
            v-else-if="isCliente && !disponivel"
            class="rounded-2xl bg-[#ffebed] px-4 py-3 text-sm"
          >
            Este gato não está disponível para novas solicitações.
          </p>

          <NuxtLink
            v-else-if="!loggedIn"
            :to="`/login?redirect=/gatos/${gato.id}`"
            class="rounded-full bg-[#35727d] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
          >
            Entre para solicitar
          </NuxtLink>

          <NuxtLink
            v-else
            to="/admin/gatos"
            class="rounded-full border-2 border-[#35727d] px-6 py-2 text-sm font-semibold text-[#2b5f69] hover:bg-[#a6c9b6]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e]"
          >
            Gerenciar no painel
          </NuxtLink>
        </div>
      </div>
    </div>
  </article>
</template>