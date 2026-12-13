import { desc, eq } from 'drizzle-orm'
import { funcionarios, users } from '~~/server/database/schema'

export default defineAuthorizedHandler(
  ['FUNCIONARIO'],
  async () => {
    return useDb()
      .select({
        id: users.id,
        email: users.email,
        nome: funcionarios.nome,
        admin: funcionarios.admin,
        createdAt: funcionarios.createdAt
      })
      .from(users)
      .innerJoin(funcionarios, eq(funcionarios.userId, users.id))
      .orderBy(desc(funcionarios.createdAt))
  },
  { somenteAdmin: true }
)
