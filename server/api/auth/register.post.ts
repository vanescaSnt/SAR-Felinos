import { z } from 'zod'
import { clientes, users } from '~~/server/database/schema'

const schema = z.object({
  nome: z.string().trim().min(3, 'Informe seu nome'),
  email: z.email('E-mail inválido'),
  telefone: z.string().trim().min(8, 'Informe um telefone válido'),
  senha: z.string().min(8, 'A senha deve ter ao menos 8 caracteres')
})

export default defineEventHandler(async (event) => {
  const result = await readValidatedBody(event, schema.safeParse)

  if (!result.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Dados inválidos',
      data: result.error.flatten()
    })
  }

  const { nome, email, telefone, senha } = result.data
  const db = useDb()

  try {
    const user = await db.transaction(async (tx) => {
      const [createdUser] = await tx
        .insert(users)
        .values({
          email: email.toLowerCase(),
          senhaHash: await hashSenha(senha),
          tipo: 'CLIENTE'
        })
        .returning()

      await tx.insert(clientes).values({
        userId: createdUser!.id,
        nome,
        telefone
      })

      return createdUser!
    })

    await setUserSession(event, {
      user: {
        id: user.id,
        email: user.email,
        tipo: 'CLIENTE',
        nome,
        admin: false
      }
    })

    return { id: user.id, email: user.email, tipo: user.tipo, nome }
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === '23505'
    ) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Este e-mail já está cadastrado'
      })
    }
    throw error
  }
})
