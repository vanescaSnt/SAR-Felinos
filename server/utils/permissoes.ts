export type Perfil = 'CLIENTE' | 'FUNCIONARIO'

export interface UsuarioAutorizado {
  id: number
  email: string
  tipo: Perfil
  nome: string
  admin: boolean
  perfilId: number
}

export function perfilAtende(
  user: Pick<UsuarioAutorizado, 'tipo' | 'admin'>,
  roles: Perfil[],
  somenteAdmin = false
) {
  if (!roles.includes(user.tipo)) {
    return false
  }

  if (somenteAdmin && !user.admin) {
    return false
  }

  return true
}
