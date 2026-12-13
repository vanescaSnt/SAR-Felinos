import { funcionarios, users } from '~~/server/database/schema'
import { ehViolacaoUnica } from '~~/server/utils/erros'
import { funcionarioCreateSchema } from '~~/server/utils/validacoes'

export default defineAuthorizedHandler(
  ['FUNCIONARIO'],
  async (event) => {
    const result = await readValidatedBody(
      event,
      funcionarioCreateSchema.safeParse
    )

    if (!result.success) {
      throw createError({
        statusCode: 422,
        statusMessage: 'Dados inválidos',
        data: result.error.flatten()
      })
    }

    const { nome, email, senha, admin } = result.data

    try {
      return await useDb().transaction(async (tx) => {
        const [usuario] = await tx
          .insert(users)
          .values({
            email: email.toLowerCase(),
            senhaHash: await hashSenha(senha),
            tipo: 'FUNCIONARIO'
          })
          .returning()

        const [funcionario] = await tx
          .insert(funcionarios)
          .values({
            userId: usuario!.id,
            nome,
            admin
          })
          .returning()

        return {
          id: usuario!.id,
          email: usuario!.email,
          nome: funcionario!.nome,
          admin: funcionario!.admin,
          createdAt: funcionario!.createdAt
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
