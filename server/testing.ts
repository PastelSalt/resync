// Helpers for the server's tests. Never part of the deployed function.
import { PGlite } from '@electric-sql/pglite'
import type { Database } from './database.js'
import { migrate } from './migrate.js'
import { pgliteDatabase } from './pglite.js'

const FOLDER = new URL('../db/', import.meta.url)

/** A new database, set up as `npm run db:setup` would. */
export async function testDatabase(): Promise<Database> {
  const db = pgliteDatabase(await PGlite.create())
  await migrate(db, FOLDER)
  return db
}

/** Empties every table and adds the members again. */
export async function freshData(db: Database) {
  await db.exec(
    `TRUNCATE history, task_updates, tasks, milestones, announcements, projects, members
     RESTART IDENTITY CASCADE`,
  )
  await migrate(db, FOLDER)
}

/** The same database, except that a statement matching `match` fails inside a change. */
export function failingOn(db: Database, match: RegExp, after = 0): Database {
  let allowed = after
  return {
    ...db,
    transaction: (work) =>
      db.transaction((session) =>
        work({
          exec: (sql) => session.exec(sql),
          query<Row>(text: string, values?: unknown[]) {
            if (match.test(text) && allowed-- <= 0) return Promise.reject(new Error('Broken on purpose'))
            return session.query<Row>(text, values)
          },
        }),
      ),
  }
}
