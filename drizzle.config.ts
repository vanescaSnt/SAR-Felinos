import { defineConfig } from 'drizzle-kit'

try {
  process.loadEnvFile()
} catch {
  // .env opcional (variáveis podem vir do ambiente)
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './server/database/schema.ts',
  out: './server/database/migrations',
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      'postgresql://sar_felinos_user:sar_felinos_pass@localhost:5432/sar_felinos'
  },
  verbose: true,
  strict: true
})
