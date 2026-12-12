import type { H3Event } from 'h3'

export function obterIdRota(event: H3Event) {
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'ID inválido' })
  }

  return id
}
