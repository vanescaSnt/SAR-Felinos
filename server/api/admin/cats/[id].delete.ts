import { eq } from 'drizzle-orm'
import { cats } from '~~/server/database/schema'

export default defineAuthorizedHandler(['FUNCIONARIO'], async (event) => {
  const id = obterIdRota(event)

  const [removido] = await useDb()
    .delete(cats)
    .where(eq(cats.id, id))
    .returning()

  if (!removido) {
    throw createError({ statusCode: 404, statusMessage: 'Gato não encontrado' })
  }

  return { ok: true }
})
