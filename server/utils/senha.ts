import { hash, verify } from '@node-rs/argon2'

export function hashSenha(senha: string) {
  return hash(senha)
}

export function verificarSenha(senhaHash: string, senha: string) {
  return verify(senhaHash, senha)
}
