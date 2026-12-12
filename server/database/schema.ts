import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar
} from 'drizzle-orm/pg-core'

export const userTypeEnum = pgEnum('user_type', ['CLIENTE', 'FUNCIONARIO'])

export const catStatusEnum = pgEnum('cat_status', [
  'DISPONIVEL',
  'EM_PROCESSO_ADOCAO',
  'ADOTADO'
])

export const applicationTypeEnum = pgEnum('application_type', [
  'ADOCAO',
  'APADRINHAMENTO'
])

export const applicationStatusEnum = pgEnum('application_status', [
  'PENDENTE',
  'EM_ANALISE',
  'APROVADA',
  'RECUSADA'
])

export const users = pgTable('users', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  senhaHash: text('senha_hash').notNull(),
  tipo: userTypeEnum('tipo').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

export const clientes = pgTable('clientes', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' })
    .unique(),
  nome: varchar('nome', { length: 255 }).notNull(),
  telefone: varchar('telefone', { length: 30 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

export const funcionarios = pgTable('funcionarios', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' })
    .unique(),
  nome: varchar('nome', { length: 255 }).notNull(),
  admin: boolean('admin').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
})

export const cats = pgTable('cats', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  nome: varchar('nome', { length: 255 }).notNull(),
  idade: integer('idade').notNull(),
  vacinas: text('vacinas'),
  descricao: text('descricao'),
  cor: varchar('cor', { length: 100 }).notNull(),
  foto: text('foto'),
  status: catStatusEnum('status').notNull().default('DISPONIVEL'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

export const applications = pgTable('applications', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  clienteId: integer('cliente_id')
    .notNull()
    .references(() => clientes.id, { onDelete: 'cascade' }),
  gatoId: integer('gato_id')
    .notNull()
    .references(() => cats.id, { onDelete: 'cascade' }),
  tipo: applicationTypeEnum('tipo').notNull(),
  status: applicationStatusEnum('status').notNull().default('PENDENTE'),
  dadosFormulario: jsonb('dados_formulario'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
})

export type User = typeof users.$inferSelect
export type Cliente = typeof clientes.$inferSelect
export type Funcionario = typeof funcionarios.$inferSelect
export type Cat = typeof cats.$inferSelect
export type Application = typeof applications.$inferSelect
