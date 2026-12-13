import { eq } from 'drizzle-orm'
import { cats } from '~~/server/database/schema'
import { catUpdateSchema } from '~~/server/utils/validacoes'

export default defineAuthorizedHandler(['FUNCIONARIO'], async (event) => {
  const id = obterIdRota(event)
  const result = await readValidatedBody(event, catUpdateSchema.safeParse)

  if (!result.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Dados inválidos',
      data: result.error.flatten()
    })
  }

  const [atualizado] = await useDb()
    .update(cats)
    .set({ ...result.data, updatedAt: new Date() })
    .where(eq(cats.id, id))
    .returning()

  if (!atualizado) {
    throw createError({ statusCode: 404, statusMessage: 'Gato não encontrado' })
  }

  return atualizado
})
