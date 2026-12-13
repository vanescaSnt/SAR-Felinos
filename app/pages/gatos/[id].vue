<script setup lang="ts">
const route = useRoute()
const { loggedIn, user } = useUserSession()

const { data: gato } = await useFetch(`/api/cats/${route.params.id}`)

const isCliente = computed(() => loggedIn.value && user.value?.tipo === 'CLIENTE')
const disponivel = computed(() => gato.value?.status === 'DISPONIVEL')
</script>

<template>
  <article v-if="gato" class="mx-auto max-w-3xl space-y-6">
    <NuxtLink to="/" class="text-sm text-emerald-700 hover:underline">
      ← Voltar para a listagem
    </NuxtLink>

    <div class="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div class="flex h-56 items-center justify-center bg-gray-100 text-6xl">
        🐈
      </div>

      <div class="space-y-4 p-6">
        <div class="flex items-start justify-between gap-4">
          <h1 class="text-2xl font-bold">{{ gato.nome }}</h1>
          <span class="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-800">
            {{ gato.status }}
          </span>
        </div>

        <dl class="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt class="font-medium text-gray-500">Idade</dt>
            <dd>{{ gato.idade }} ano(s)</dd>
          </div>
          <div>
            <dt class="font-medium text-gray-500">Cor</dt>
            <dd>{{ gato.cor }}</dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="font-medium text-gray-500">Vacinas</dt>
            <dd>{{ gato.vacinas || 'Não informado' }}</dd>
          </div>
        </dl>

        <p class="text-gray-700">{{ gato.descricao }}</p>

        <div class="flex flex-wrap gap-3 border-t border-gray-100 pt-4">
          <template v-if="isCliente && disponivel">
            <NuxtLink
              :to="`/solicitacoes/nova?gato=${gato.id}&tipo=ADOCAO`"
              class="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
            >
              Solicitar adoção
            </NuxtLink>
            <NuxtLink
              :to="`/solicitacoes/nova?gato=${gato.id}&tipo=APADRINHAMENTO`"
              class="rounded-md border border-emerald-600 px-4 py-2 text-emerald-700 hover:bg-emerald-50"
            >
              Apadrinhar
            </NuxtLink>
          </template>

          <p
            v-else-if="isCliente && !disponivel"
            class="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800"
          >
            Este gato não está disponível para novas solicitações.
          </p>

          <NuxtLink
            v-else-if="!loggedIn"
            :to="`/login?redirect=/gatos/${gato.id}`"
            class="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
          >
            Entre para solicitar
          </NuxtLink>

          <NuxtLink
            v-else
            to="/admin/gatos"
            class="rounded-md border border-emerald-600 px-4 py-2 text-emerald-700 hover:bg-emerald-50"
          >
            Gerenciar no painel
          </NuxtLink>
        </div>
      </div>
    </div>
  </article>
</template>
