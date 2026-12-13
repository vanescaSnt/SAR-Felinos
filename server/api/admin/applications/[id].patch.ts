import { eq } from 'drizzle-orm'
import { applications, cats } from '~~/server/database/schema'
import { applicationUpdateSchema } from '~~/server/utils/validacoes'

export default defineAuthorizedHandler(['FUNCIONARIO'], async (event) => {
  const id = obterIdRota(event)
  const result = await readValidatedBody(
    event,
    applicationUpdateSchema.safeParse
  )

  if (!result.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Dados inválidos',
      data: result.error.flatten()
    })
  }

  return useDb().transaction(async (tx) => {
    const solicitacao = await tx.query.applications.findFirst({
      where: eq(applications.id, id)
    })

    if (!solicitacao) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Solicitação não encontrada'
      })
    }

    const [atualizada] = await tx
      .update(applications)
      .set({ status: result.data.status, updatedAt: new Date() })
      .where(eq(applications.id, id))
      .returning()

    if (solicitacao.tipo === 'ADOCAO') {
      const adocoes = await tx.query.applications.findMany({
        where: eq(applications.gatoId, solicitacao.gatoId)
      })

      const statusGato = adocoes.some(
        (adocao) => adocao.tipo === 'ADOCAO' && adocao.status === 'APROVADA'
      )
        ? 'ADOTADO'
        : adocoes.some(
              (adocao) =>
                adocao.tipo === 'ADOCAO' && adocao.status === 'EM_ANALISE'
            )
          ? 'EM_PROCESSO_ADOCAO'
          : 'DISPONIVEL'

      await tx
        .update(cats)
        .set({ status: statusGato, updatedAt: new Date() })
        .where(eq(cats.id, solicitacao.gatoId))
    }

    return atualizada
  })
})
