import { and, desc, eq, ilike, type SQL } from 'drizzle-orm'
import { cats } from '~~/server/database/schema'
import { catQuerySchema } from '~~/server/utils/validacoes'

export default defineAuthorizedHandler(['FUNCIONARIO'], async (event) => {
  const result = await getValidatedQuery(event, catQuerySchema.safeParse)

  if (!result.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Filtros inválidos',
      data: result.error.flatten()
    })
  }

  const filtros: SQL[] = []
  if (result.data.nome) filtros.push(ilike(cats.nome, `%${result.data.nome}%`))
  if (result.data.cor) filtros.push(ilike(cats.cor, `%${result.data.cor}%`))
  if (result.data.status) filtros.push(eq(cats.status, result.data.status))

  return useDb()
    .select()
    .from(cats)
    .where(filtros.length ? and(...filtros) : undefined)
    .orderBy(desc(cats.createdAt))
})
