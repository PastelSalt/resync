// Brings a database up to date. Only types are imported from this project,
// so scripts/ can load this file with plain Node.
import { readdir, readFile } from 'node:fs/promises'
import type { Database } from './database.js'

/**
 * Runs the files in `migrations/` that have not run yet, in order, then the seed.
 * `folder` is the db/ folder. Returns the names of the files that ran.
 */
export async function migrate(db: Database, folder: URL): Promise<string[]> {
  await db.exec(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       name text PRIMARY KEY,
       applied_at timestamptz NOT NULL DEFAULT now()
     )`,
  )
  const files = (await readdir(new URL('migrations/', folder))).filter((name) => name.endsWith('.sql')).sort()
  const applied = await db.query<{ name: string }>('SELECT name FROM schema_migrations')
  const done = new Set(applied.map((row) => row.name))

  const ran: string[] = []
  for (const name of files) {
    if (done.has(name)) continue
    const sql = await readFile(new URL(`migrations/${name}`, folder), 'utf8')
    // A file that fails part way leaves nothing behind.
    await db.transaction(async (session) => {
      await session.exec(sql)
      await session.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name])
    })
    ran.push(name)
  }

  await db.exec(await readFile(new URL('seed.sql', folder), 'utf8'))
  return ran
}
