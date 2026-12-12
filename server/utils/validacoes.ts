import { z } from 'zod'

const statusGato = z.enum([
  'DISPONIVEL',
  'EM_PROCESSO_ADOCAO',
  'ADOTADO'
])

const statusSolicitacao = z.enum([
  'PENDENTE',
  'EM_ANALISE',
  'APROVADA',
  'RECUSADA'
])

const tipoSolicitacao = z.enum(['ADOCAO', 'APADRINHAMENTO'])

const textoOpcional = z
  .string()
  .trim()
  .max(2000)
  .nullish()
  .transform((valor) => (valor === '' ? null : valor))

const camposGato = {
  nome: z.string().trim().min(1, 'Informe o nome').max(255),
  idade: z.coerce.number().int().min(0, 'Idade inválida').max(100),
  vacinas: textoOpcional,
  descricao: textoOpcional,
  cor: z.string().trim().min(1, 'Informe a cor').max(100),
  foto: textoOpcional,
  status: statusGato
}

export const catCreateSchema = z.object({
  ...camposGato,
  status: statusGato.default('DISPONIVEL')
})

export const catUpdateSchema = z
  .object(camposGato)
  .partial()
  .refine((dados) => Object.keys(dados).length > 0, {
    message: 'Informe ao menos um campo'
  })

export const applicationCreateSchema = z.object({
  gatoId: z.coerce.number().int().positive('Gato inválido'),
  tipo: tipoSolicitacao,
  dadosFormulario: z.object({
    telefone: z.string().trim().min(8, 'Informe um telefone válido').max(30),
    mensagem: z
      .string()
      .trim()
      .min(10, 'Escreva ao menos 10 caracteres')
      .max(1000, 'Mensagem muito longa')
  })
})

export const applicationUpdateSchema = z.object({
  status: statusSolicitacao
})

export const applicationQuerySchema = z.object({
  status: statusSolicitacao
    .optional()
    .or(z.literal(''))
    .transform((valor) => valor || undefined),
  tipo: tipoSolicitacao
    .optional()
    .or(z.literal(''))
    .transform((valor) => valor || undefined),
  gatoId: z.preprocess(
    (valor) => (valor === '' || valor === undefined ? undefined : Number(valor)),
    z.number().int().positive().optional()
  )
})

export const catQuerySchema = z.object({
  nome: z.string().trim().optional(),
  cor: z.string().trim().optional(),
  status: statusGato
    .optional()
    .or(z.literal(''))
    .transform((valor) => valor || undefined)
})

export const funcionarioCreateSchema = z.object({
  nome: z.string().trim().min(3, 'Informe o nome').max(255),
  email: z.email('E-mail inválido'),
  senha: z.string().min(8, 'A senha deve ter ao menos 8 caracteres'),
  admin: z.boolean().default(false)
})

export const funcionarioUpdateSchema = z
  .object({
    nome: z.string().trim().min(3, 'Informe o nome').max(255).optional(),
    email: z.email('E-mail inválido').optional(),
    senha: z.string().min(8, 'A senha deve ter ao menos 8 caracteres').optional(),
    admin: z.boolean().optional()
  })
  .refine((dados) => Object.keys(dados).length > 0, {
    message: 'Informe ao menos um campo'
  })
