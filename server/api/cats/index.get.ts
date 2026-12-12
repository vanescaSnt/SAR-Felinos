import { and, desc, eq, ilike, or, type SQL } from 'drizzle-orm'
import { z } from 'zod'
import { cats } from '~~/server/database/schema'

const querySchema = z.object({
  nome: z.string().trim().optional(),
  cor: z.string().trim().optional()
})

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, querySchema.safeParse)

  if (!query.success) {
    throw createError({ statusCode: 422, statusMessage: 'Filtros inválidos' })
  }

  const filters: SQL[] = []
  if (query.data.nome) filters.push(ilike(cats.nome, `%${query.data.nome}%`))
  if (query.data.cor) filters.push(ilike(cats.cor, `%${query.data.cor}%`))

  return useDb()
    .select()
    .from(cats)
    .where(
      filters.length
        ? and(eq(cats.status, 'DISPONIVEL'), or(...filters))
        : eq(cats.status, 'DISPONIVEL')
    )
    .orderBy(desc(cats.createdAt))
})
