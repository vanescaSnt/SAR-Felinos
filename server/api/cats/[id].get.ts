import { eq } from 'drizzle-orm'
import { cats } from '~~/server/database/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id)) {
    throw createError({ statusCode: 400, statusMessage: 'ID inválido' })
  }

  const cat = await useDb().query.cats.findFirst({
    where: eq(cats.id, id)
  })

  if (!cat) {
    throw createError({ statusCode: 404, statusMessage: 'Gato não encontrado' })
  }

  return cat
})
