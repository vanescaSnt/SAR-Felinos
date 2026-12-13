import { and, eq, inArray } from 'drizzle-orm'
import { applications, cats } from '~~/server/database/schema'
import { applicationCreateSchema } from '~~/server/utils/validacoes'

export default defineAuthorizedHandler(
  ['CLIENTE'],
  async (event, cliente) => {
    const result = await readValidatedBody(
      event,
      applicationCreateSchema.safeParse
    )

    if (!result.success) {
      throw createError({
        statusCode: 422,
        statusMessage: 'Dados inválidos',
        data: result.error.flatten()
      })
    }

    const { gatoId, tipo, dadosFormulario } = result.data

    return useDb().transaction(async (tx) => {
      const gato = await tx.query.cats.findFirst({
        where: eq(cats.id, gatoId)
      })

      if (!gato) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Gato não encontrado'
        })
      }

      if (gato.status !== 'DISPONIVEL') {
        throw createError({
          statusCode: 409,
          statusMessage: 'Gato indisponível para solicitações'
        })
      }

      const existente = await tx.query.applications.findFirst({
        where: and(
          eq(applications.clienteId, cliente.perfilId),
          eq(applications.gatoId, gatoId),
          eq(applications.tipo, tipo),
          inArray(applications.status, ['PENDENTE', 'EM_ANALISE', 'APROVADA'])
        )
      })

      if (existente) {
        throw createError({
          statusCode: 409,
          statusMessage: 'Já existe uma solicitação ativa para este gato'
        })
      }

      const [criada] = await tx
        .insert(applications)
        .values({
          clienteId: cliente.perfilId,
          gatoId,
          tipo,
          status: 'PENDENTE',
          dadosFormulario
        })
        .returning()

      return criada
    })
  }
)
