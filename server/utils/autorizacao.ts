import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import { clientes, funcionarios, users } from '../database/schema'
import {
  perfilAtende,
  type Perfil,
  type UsuarioAutorizado
} from './permissoes'

async function carregarUsuario(event: H3Event): Promise<UsuarioAutorizado> {
  const { user } = await requireUserSession(event)
  const db = useDb()

  const usuario = await db.query.users.findFirst({
    where: eq(users.id, user.id)
  })

  if (!usuario) {
    await clearUserSession(event)
    throw createError({ statusCode: 401, statusMessage: 'Sessão inválida' })
  }

  if (usuario.tipo === 'CLIENTE') {
    const cliente = await db.query.clientes.findFirst({
      where: eq(clientes.userId, usuario.id)
    })

    if (!cliente) {
      await clearUserSession(event)
      throw createError({ statusCode: 401, statusMessage: 'Sessão inválida' })
    }

    return {
      id: usuario.id,
      email: usuario.email,
      tipo: 'CLIENTE',
      nome: cliente.nome,
      admin: false,
      perfilId: cliente.id
    }
  }

  const funcionario = await db.query.funcionarios.findFirst({
    where: eq(funcionarios.userId, usuario.id)
  })

  if (!funcionario) {
    await clearUserSession(event)
    throw createError({ statusCode: 401, statusMessage: 'Sessão inválida' })
  }

  return {
    id: usuario.id,
    email: usuario.email,
    tipo: 'FUNCIONARIO',
    nome: funcionario.nome,
    admin: funcionario.admin,
    perfilId: funcionario.id
  }
}

export async function requireAuth(event: H3Event) {
  return carregarUsuario(event)
}

export async function requireRole(
  event: H3Event,
  roles: Perfil[],
  opts: { somenteAdmin?: boolean } = {}
) {
  const user = await carregarUsuario(event)

  if (!perfilAtende(user, roles, opts.somenteAdmin)) {
    throw createError({ statusCode: 403, statusMessage: 'Acesso negado' })
  }

  return user
}

export async function requireCliente(event: H3Event) {
  const user = await carregarUsuario(event)

  if (user.tipo !== 'CLIENTE') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Acesso restrito a clientes'
    })
  }

  return user
}

export async function requireFuncionario(event: H3Event) {
  const user = await carregarUsuario(event)

  if (user.tipo !== 'FUNCIONARIO') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Acesso restrito a funcionários'
    })
  }

  return user
}

export async function requireAdmin(event: H3Event) {
  const user = await carregarUsuario(event)

  if (user.tipo !== 'FUNCIONARIO') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Acesso restrito a funcionários'
    })
  }

  if (!user.admin) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Acesso restrito a administradores'
    })
  }

  return user
}

type AuthorizedHandler<T> = (
  event: H3Event,
  user: UsuarioAutorizado
) => T | Promise<T>

export function defineAuthorizedHandler<T>(
  roles: Perfil[],
  handler: AuthorizedHandler<T>,
  opts: { somenteAdmin?: boolean } = {}
) {
  return defineEventHandler(async (event) => {
    const user = await requireRole(event, roles, opts)
    return handler(event, user)
  })
}
