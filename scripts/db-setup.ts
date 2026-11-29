// Creates or updates the database named by DATABASE_URL: `npm run db:setup`.
import pg from 'pg'
import { strictSsl } from '../server/databaseUrl.ts'
import { migrate } from '../server/migrate.ts'
import { pgDatabase } from '../server/pg.ts'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL is not set. Put it in .env.local.')
  process.exit(1)
}

const pool = new pg.Pool({ connectionString: strictSsl(url), max: 1 })
try {
  // The host shows which database this is, without the password.
  console.log(`Database: ${new URL(url).host}`)
  const ran = await migrate(pgDatabase(pool), new URL('../db/', import.meta.url))
  console.log(ran.length > 0 ? `Applied: ${ran.join(', ')}` : 'Already up to date.')
} finally {
  await pool.end()
}
