import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from '../database/schema'

let pool: Pool | undefined
let db: NodePgDatabase<typeof schema> | undefined

export function useDb() {
  if (!db) {
    const databaseUrl = process.env.DATABASE_URL
    if (!databaseUrl) {
      throw new Error('DATABASE_URL não está definida')
    }

    pool = new Pool({ connectionString: databaseUrl })
    db = drizzle(pool, { schema })
  }

  return db
}

export async function closeDb() {
  await pool?.end()
  pool = undefined
  db = undefined
}
