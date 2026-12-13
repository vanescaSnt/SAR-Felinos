import { cats } from '~~/server/database/schema'
import { catCreateSchema } from '~~/server/utils/validacoes'

export default defineAuthorizedHandler(['FUNCIONARIO'], async (event) => {
  const result = await readValidatedBody(event, catCreateSchema.safeParse)

  if (!result.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Dados inválidos',
      data: result.error.flatten()
    })
  }

  const [criado] = await useDb().insert(cats).values(result.data).returning()

  return criado
})
