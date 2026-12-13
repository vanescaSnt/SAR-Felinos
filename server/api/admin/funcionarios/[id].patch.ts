import { and, count, eq, ne } from 'drizzle-orm'
import { funcionarios, users } from '~~/server/database/schema'
import { ehViolacaoUnica } from '~~/server/utils/erros'
import { funcionarioUpdateSchema } from '~~/server/utils/validacoes'

export default defineAuthorizedHandler(
  ['FUNCIONARIO'],
  async (event, atual) => {
    const id = obterIdRota(event)
    const result = await readValidatedBody(
      event,
      funcionarioUpdateSchema.safeParse
    )

    if (!result.success) {
      throw createError({
        statusCode: 422,
        statusMessage: 'Dados inválidos',
        data: result.error.flatten()
      })
    }

    const dados = result.data

    try {
      return await useDb().transaction(async (tx) => {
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

        if (dados.admin === false) {
          if (id === atual.id) {
            throw createError({
              statusCode: 409,
              statusMessage:
                'Você não pode remover seu próprio acesso de administrador'
            })
          }

          if (funcionario.admin) {
            const [restantes] = await tx
              .select({ total: count() })
              .from(funcionarios)
              .where(
                and(
                  eq(funcionarios.admin, true),
                  ne(funcionarios.userId, id)
                )
              )

            if (!restantes || restantes.total === 0) {
              throw createError({
                statusCode: 409,
                statusMessage:
                  'Não é possível remover o último administrador'
              })
            }
          }
        }

        const dadosUsuario: { email?: string; senhaHash?: string } = {}
        if (dados.email) dadosUsuario.email = dados.email.toLowerCase()
        if (dados.senha) dadosUsuario.senhaHash = await hashSenha(dados.senha)

        if (Object.keys(dadosUsuario).length) {
          await tx.update(users).set(dadosUsuario).where(eq(users.id, id))
        }

        const dadosFuncionario: { nome?: string; admin?: boolean } = {}
        if (dados.nome !== undefined) dadosFuncionario.nome = dados.nome
        if (dados.admin !== undefined) dadosFuncionario.admin = dados.admin

        if (Object.keys(dadosFuncionario).length) {
          await tx
            .update(funcionarios)
            .set(dadosFuncionario)
            .where(eq(funcionarios.id, funcionario.id))
        }

        return {
          id,
          email: dadosUsuario.email ?? alvo.email,
          nome: dadosFuncionario.nome ?? funcionario.nome,
          admin: dadosFuncionario.admin ?? funcionario.admin,
          createdAt: funcionario.createdAt
        }
      })
    } catch (error) {
      if (ehViolacaoUnica(error)) {
        throw createError({
          statusCode: 409,
          statusMessage: 'Este e-mail já está cadastrado'
        })
      }
      throw error
    }
  },
  { somenteAdmin: true }
)
