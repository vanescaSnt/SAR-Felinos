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

  const db = useDb()
  const anterior = await db.query.cats.findFirst({
    where: eq(cats.id, id)
  })

  if (!anterior) {
    throw createError({ statusCode: 404, statusMessage: 'Gato não encontrado' })
  }

  const [atualizado] = await db
    .update(cats)
    .set({ ...result.data, updatedAt: new Date() })
    .where(eq(cats.id, id))
    .returning()

  if (!atualizado) {
    throw createError({ statusCode: 404, statusMessage: 'Gato não encontrado' })
  }

  if (anterior.foto && anterior.foto !== atualizado.foto) {
    const emUso = await db.query.cats.findFirst({
      where: eq(cats.foto, anterior.foto)
    })

    if (!emUso) {
      await removerArquivoUpload(anterior.foto)
    }
  }

  return atualizado
})
