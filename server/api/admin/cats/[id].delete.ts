import { eq } from 'drizzle-orm'
import { cats } from '~~/server/database/schema'

export default defineAuthorizedHandler(['FUNCIONARIO'], async (event) => {
  const id = obterIdRota(event)
  const db = useDb()

  const [removido] = await db
    .delete(cats)
    .where(eq(cats.id, id))
    .returning()

  if (!removido) {
    throw createError({ statusCode: 404, statusMessage: 'Gato não encontrado' })
  }

  if (removido.foto) {
    const emUso = await db.query.cats.findFirst({
      where: eq(cats.foto, removido.foto)
    })

    if (!emUso) {
      await removerArquivoUpload(removido.foto)
    }
  }

  return { ok: true }
})
