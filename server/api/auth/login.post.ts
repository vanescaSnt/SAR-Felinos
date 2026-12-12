import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { clientes, funcionarios, users } from '~~/server/database/schema'

const schema = z.object({
  email: z.email('E-mail inválido'),
  senha: z.string().min(1, 'Informe a senha')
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

  const { email, senha } = result.data
  const db = useDb()

  const user = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase())
  })

  if (!user || !(await verificarSenha(user.senhaHash, senha))) {
    throw createError({
      statusCode: 401,
      statusMessage: 'E-mail ou senha inválidos'
    })
  }

  let nome = ''
  let admin = false

  if (user.tipo === 'CLIENTE') {
    const cliente = await db.query.clientes.findFirst({
      where: eq(clientes.userId, user.id)
    })
    nome = cliente?.nome ?? ''
  } else {
    const funcionario = await db.query.funcionarios.findFirst({
      where: eq(funcionarios.userId, user.id)
    })
    nome = funcionario?.nome ?? ''
    admin = funcionario?.admin ?? false
  }

  await setUserSession(event, {
    user: {
      id: user.id,
      email: user.email,
      tipo: user.tipo,
      nome,
      admin
    }
  })

  return { id: user.id, email: user.email, tipo: user.tipo, nome, admin }
})
