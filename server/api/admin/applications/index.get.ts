import { and, desc, eq, type SQL } from 'drizzle-orm'
import { applications, cats, clientes, users } from '~~/server/database/schema'
import { applicationQuerySchema } from '~~/server/utils/validacoes'

export default defineAuthorizedHandler(['FUNCIONARIO'], async (event) => {
  const result = await getValidatedQuery(
    event,
    applicationQuerySchema.safeParse
  )

  if (!result.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Filtros inválidos',
      data: result.error.flatten()
    })
  }

  const filtros: SQL[] = []
  if (result.data.status) {
    filtros.push(eq(applications.status, result.data.status))
  }
  if (result.data.tipo) {
    filtros.push(eq(applications.tipo, result.data.tipo))
  }
  if (result.data.gatoId) {
    filtros.push(eq(applications.gatoId, result.data.gatoId))
  }

  return useDb()
    .select({
      id: applications.id,
      tipo: applications.tipo,
      status: applications.status,
      dadosFormulario: applications.dadosFormulario,
      createdAt: applications.createdAt,
      updatedAt: applications.updatedAt,
      cliente: {
        id: clientes.id,
        nome: clientes.nome,
        telefone: clientes.telefone,
        email: users.email
      },
      gato: {
        id: cats.id,
        nome: cats.nome,
        foto: cats.foto,
        status: cats.status
      }
    })
    .from(applications)
    .innerJoin(clientes, eq(clientes.id, applications.clienteId))
    .innerJoin(users, eq(users.id, clientes.userId))
    .innerJoin(cats, eq(cats.id, applications.gatoId))
    .where(filtros.length ? and(...filtros) : undefined)
    .orderBy(desc(applications.createdAt))
})
