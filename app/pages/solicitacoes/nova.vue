<script setup lang="ts">
definePageMeta({ middleware: 'auth', role: 'CLIENTE' })

interface Gato {
  id: number
  nome: string
  idade: number
  cor: string
  foto: string | null
  status: 'DISPONIVEL' | 'EM_PROCESSO_ADOCAO' | 'ADOTADO'
}

const route = useRoute()

const gatoId = Number(route.query.gato)
const gatoValido = Number.isInteger(gatoId) && gatoId > 0
const tipo = computed(() =>
  route.query.tipo === 'APADRINHAMENTO' ? 'APADRINHAMENTO' : 'ADOCAO'
)
const tipoLabel = computed(() =>
  tipo.value === 'APADRINHAMENTO' ? 'Apadrinhamento' : 'Adoção'
)

const { data: gato } = await useFetch<Gato>(`/api/cats/${gatoId}`, {
  immediate: gatoValido
})

const form = reactive({ telefone: '', mensagem: '' })
const erro = ref('')
const enviando = ref(false)

async function enviar() {
  erro.value = ''

  if (!gato.value) {
    erro.value = 'Gato não encontrado'
    return
  }

  enviando.value = true

  try {
    await $fetch('/api/applications', {
      method: 'POST',
      body: {
        gatoId: gato.value.id,
        tipo: tipo.value,
        dadosFormulario: {
          telefone: form.telefone,
          mensagem: form.mensagem
        }
      }
    })

    await navigateTo('/minhas-solicitacoes')
  } catch (error: any) {
    erro.value =
      error?.data?.statusMessage || 'Não foi possível registrar a solicitação'
  } finally {
    enviando.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-lg space-y-4">
    <h1 class="text-2xl font-bold">Solicitação de {{ tipoLabel }}</h1>

    <div
      v-if="gato"
      class="rounded-lg border border-gray-200 bg-white p-4 text-sm"
    >
      <p class="text-gray-500">Gato selecionado</p>
      <p class="text-lg font-semibold">{{ gato.nome }}</p>
      <p class="text-gray-600">{{ gato.idade }} ano(s) · {{ gato.cor }}</p>
      <p
        v-if="gato.status !== 'DISPONIVEL'"
        class="mt-2 rounded-md bg-amber-50 px-3 py-2 text-amber-800"
      >
        Este gato não está disponível para novas solicitações.
      </p>
    </div>

    <p
      v-if="!gatoValido || (!gato && gatoValido)"
      class="rounded-md border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600"
    >
      Gato não encontrado.
    </p>

    <form
      v-if="gato && gato.status === 'DISPONIVEL'"
      class="space-y-4 rounded-lg border border-gray-200 bg-white p-6"
      @submit.prevent="enviar"
    >
      <label class="block text-sm">
        Telefone para contato
        <input
          v-model="form.telefone"
          type="tel"
          required
          minlength="8"
          class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        >
      </label>

      <label class="block text-sm">
        Conte um pouco sobre você e por que quer este gato
        <textarea
          v-model="form.mensagem"
          rows="4"
          required
          minlength="10"
          class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </label>

      <p v-if="erro" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {{ erro }}
      </p>

      <button
        type="submit"
        :disabled="enviando"
        class="w-full rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60"
      >
        {{ enviando ? 'Enviando...' : `Solicitar ${tipoLabel.toLowerCase()}` }}
      </button>
    </form>

    <NuxtLink :to="`/gatos/${gatoId}`" class="text-sm text-emerald-700 hover:underline">
      ← Voltar para o gato
    </NuxtLink>
  </section>
</template>
