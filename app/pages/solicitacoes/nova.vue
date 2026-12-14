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
  <section class="mx-auto max-w-lg space-y-4 text-[#27153d]">
    <h1 class="text-center text-3xl font-bold">Solicitação de {{ tipoLabel }}</h1>

    <div
      v-if="gato"
      class="rounded-3xl border border-[#f6b6b7] bg-[#ffebed] p-5 text-center text-sm"
    >
      <p class="text-[#27153d]/60">Gato selecionado</p>
      <p class="text-xl font-bold">{{ gato.nome }}</p>
      <p class="text-[#27153d]/75">{{ gato.idade }} ano(s) · {{ gato.cor }}</p>
      <p
        v-if="gato.status !== 'DISPONIVEL'"
        class="mt-3 rounded-2xl bg-white px-4 py-3 font-semibold text-[#6b2233]"
      >
        Este gato não está disponível para novas solicitações.
      </p>
    </div>

    <p
      v-if="!gatoValido || (!gato && gatoValido)"
      class="rounded-3xl border-2 border-dashed border-[#f6b6b7] bg-white p-8 text-center"
    >
      Gato não encontrado.
    </p>

    <form
      v-if="gato && gato.status === 'DISPONIVEL'"
      class="space-y-4 rounded-3xl border-2 border-[#f6b6b7] bg-white p-6"
      @submit.prevent="enviar"
    >
      <label class="block text-sm font-semibold">
        Telefone para contato
        <input
          v-model="form.telefone"
          type="tel"
          required
          minlength="8"
          class="mt-1 w-full rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        >
      </label>

      <label class="block text-sm font-semibold">
        Conte um pouco sobre você e por que quer este gato
        <textarea
          v-model="form.mensagem"
          rows="4"
          required
          minlength="10"
          class="mt-1 w-full rounded-xl border border-[#f1cfd3] bg-[#fffafb] px-3 py-2.5 text-base font-normal focus:border-[#3e828e] focus:outline-none focus:ring-4 focus:ring-[#a6c9b6]/50"
        />
      </label>

      <p v-if="erro" class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {{ erro }}
      </p>

      <button
        type="submit"
        :disabled="enviando"
        class="w-full rounded-full bg-[#35727d] px-4 py-2.5 font-semibold text-white hover:bg-[#2b5f69] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3e828e] disabled:opacity-60"
      >
        {{ enviando ? 'Enviando...' : `Solicitar ${tipoLabel.toLowerCase()}` }}
      </button>
    </form>

    <NuxtLink :to="`/gatos/${gatoId}`" class="text-sm font-semibold text-[#2b5f69] hover:underline">
      ← Voltar para o gato
    </NuxtLink>
  </section>
</template>
