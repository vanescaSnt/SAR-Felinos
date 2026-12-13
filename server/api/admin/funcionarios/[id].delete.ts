import { and, count, eq, ne } from 'drizzle-orm'
import { funcionarios, users } from '~~/server/database/schema'

export default defineAuthorizedHandler(
  ['FUNCIONARIO'],
  async (event, atual) => {
    const id = obterIdRota(event)

    await useDb().transaction(async (tx) => {
      const alvo = await tx.query.users.findFirst({
        where: eq(users.id, id)
      })

      if (!alvo || alvo.tipo !== 'FUNCIONARIO') {
        throw createError({
          statusCode: 404,
          statusMessage: 'Funcionário não encontrado'
        })
      }

      const funcionario = await tx.query.funcionarios.findFirst({
        where: eq(funcionarios.userId, id)
      })

      if (!funcionario) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Funcionário não encontrado'
        })
      }

      if (id === atual.id) {
        throw createError({
          statusCode: 409,
          statusMessage: 'Você não pode excluir sua própria conta'
        })
      }

      if (funcionario.admin) {
        const [restantes] = await tx
          .select({ total: count() })
          .from(funcionarios)
          .where(
            and(eq(funcionarios.admin, true), ne(funcionarios.userId, id))
          )

        if (!restantes || restantes.total === 0) {
          throw createError({
            statusCode: 409,
            statusMessage: 'Não é possível excluir o último administrador'
          })
        }
      }

      await tx.delete(users).where(eq(users.id, id))
    })

    return { ok: true }
  },
  { somenteAdmin: true }
)
