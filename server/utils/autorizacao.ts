import type { H3Event } from 'h3'

export async function requireAuth(event: H3Event) {
  return requireUserSession(event)
}

export async function requireCliente(event: H3Event) {
  const { user } = await requireUserSession(event)
  if (user.tipo !== 'CLIENTE') {
    throw createError({ statusCode: 403, statusMessage: 'Acesso restrito a clientes' })
  }
  return user
}

export async function requireFuncionario(event: H3Event) {
  const { user } = await requireUserSession(event)
  if (user.tipo !== 'FUNCIONARIO') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Acesso restrito a funcionários'
    })
  }
  return user
}

export async function requireAdmin(event: H3Event) {
  const user = await requireFuncionario(event)
  if (!user.admin) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Acesso restrito a administradores'
    })
  }
  return user
}
