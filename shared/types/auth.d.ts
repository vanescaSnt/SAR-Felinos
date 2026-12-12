export {}

declare module '#auth-utils' {
  interface User {
    id: number
    email: string
    tipo: 'CLIENTE' | 'FUNCIONARIO'
    nome: string
    admin: boolean
  }
}

declare module 'nuxt/schema' {
  interface PageMeta {
    role?: 'CLIENTE' | 'FUNCIONARIO' | 'ADMIN'
  }
}
