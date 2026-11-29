// Loads a JSON backup into the empty database named by DATABASE_URL:
// `npm run db:restore -- path/to/resync-backup.json`.
import { readFile } from 'node:fs/promises'
import pg from 'pg'
import { strictSsl } from '../server/databaseUrl.ts'
import { migrate } from '../server/migrate.ts'
import { pgDatabase } from '../server/pg.ts'
import { restore } from '../server/restore.ts'

const url = process.env.DATABASE_URL
const file = process.argv[2]
if (!url || !file) {
  console.error(
    url
      ? 'Name the backup file: npm run db:restore -- path/to/resync-backup.json'
      : 'DATABASE_URL is not set. Put it in .env.local.',
  )
  process.exit(1)
}

const pool = new pg.Pool({ connectionString: strictSsl(url), max: 1 })
try {
  const text = await readFile(file, 'utf8')
  // The host shows which database this is, without the password.
  console.log(`Database: ${new URL(url).host}`)
  const db = pgDatabase(pool)
  await migrate(db, new URL('../db/', import.meta.url))
  const loaded = await restore(db, text)
  console.log(
    `Restored ${Object.entries(loaded)
      .map(([name, count]) => `${count} ${name}`)
      .join(', ')}.`,
  )
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await pool.end()
}
