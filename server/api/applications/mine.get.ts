import { desc, eq } from 'drizzle-orm'
import { applications, cats } from '~~/server/database/schema'

export default defineAuthorizedHandler(
  ['CLIENTE'],
  async (_event, cliente) => {
    return useDb()
      .select({
        id: applications.id,
        tipo: applications.tipo,
        status: applications.status,
        dadosFormulario: applications.dadosFormulario,
        createdAt: applications.createdAt,
        updatedAt: applications.updatedAt,
        gato: {
          id: cats.id,
          nome: cats.nome,
          foto: cats.foto,
          cor: cats.cor,
          status: cats.status
        }
      })
      .from(applications)
      .innerJoin(cats, eq(cats.id, applications.gatoId))
      .where(eq(applications.clienteId, cliente.perfilId))
      .orderBy(desc(applications.createdAt))
  }
)
