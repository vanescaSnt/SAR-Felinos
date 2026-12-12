import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { funcionarios, users } from './schema'
import { closeDb, useDb } from '../utils/db'
import { hashSenha } from '../utils/senha'

const ADMIN_NOME = 'Administrador'
const ADMIN_EMAIL_PADRAO = 'admin@sarfelinos.local'

try {
  process.loadEnvFile()
} catch {
  // .env opcional (variáveis podem vir do ambiente)
}

const schema = z.object({
  email: z.email('ADMIN_EMAIL inválido'),
  senha: z
    .string()
    .min(8, 'ADMIN_PASSWORD deve ter ao menos 8 caracteres')
})

async function seed() {
  const senha = process.env.ADMIN_PASSWORD?.trim() ?? ''

  if (!senha) {
    console.warn(
      '[seed] ADMIN_PASSWORD não definida; nenhum administrador foi criado.'
    )
    return
  }

  const result = schema.safeParse({
    email: (process.env.ADMIN_EMAIL?.trim() || ADMIN_EMAIL_PADRAO).toLowerCase(),
    senha
  })

  if (!result.success) {
    throw new Error(
      `[seed] Configuração inválida: ${result.error.issues
        .map((issue) => issue.message)
        .join('; ')}`
    )
  }

  const { email, senha: senhaValida } = result.data
  const db = useDb()

  const status = await db.transaction(async (tx) => {
    const usuario = await tx.query.users.findFirst({
      where: eq(users.email, email)
    })

    if (!usuario) {
      const [criado] = await tx
        .insert(users)
        .values({
          email,
          senhaHash: await hashSenha(senhaValida),
          tipo: 'FUNCIONARIO'
        })
        .returning()

      await tx.insert(funcionarios).values({
        userId: criado!.id,
        nome: ADMIN_NOME,
        admin: true
      })

      return 'criado'
    }

    if (usuario.tipo !== 'FUNCIONARIO') {
      throw new Error(
        `[seed] O e-mail ${email} já pertence a um usuário do tipo ${usuario.tipo}; ` +
          'não é possível promovê-lo a administrador.'
      )
    }

    const funcionario = await tx.query.funcionarios.findFirst({
      where: eq(funcionarios.userId, usuario.id)
    })

    if (!funcionario) {
      await tx.insert(funcionarios).values({
        userId: usuario.id,
        nome: ADMIN_NOME,
        admin: true
      })

      return 'funcionario-criado'
    }

    if (!funcionario.admin || funcionario.nome !== ADMIN_NOME) {
      await tx
        .update(funcionarios)
        .set({ admin: true, nome: ADMIN_NOME })
        .where(eq(funcionarios.id, funcionario.id))

      return 'atualizado'
    }

    return 'sem-alteracoes'
  })

  const mensagens: Record<typeof status, string> = {
    criado: `[seed] Administrador ${email} criado com sucesso.`,
    'funcionario-criado': `[seed] Funcionário administrador ${email} criado.`,
    atualizado: `[seed] Administrador ${email} atualizado (admin garantido).`,
    'sem-alteracoes': `[seed] Administrador ${email} já existe; nada a fazer.`
  }

  console.log(mensagens[status])
}

seed()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(async () => {
    await closeDb()
  })
