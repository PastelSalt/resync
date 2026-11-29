// Postgres running inside Node, for the tests. Never part of the deployed function.
import type { PGlite, Transaction } from '@electric-sql/pglite'
import type { Database, Session } from './database.js'

function session(client: PGlite | Transaction): Session {
  return {
    async query<Row>(text: string, values?: unknown[]) {
      return (await client.query<Row>(text, values)).rows
    },
    async exec(sql) {
      await client.exec(sql)
    },
  }
}

export function pgliteDatabase(db: PGlite): Database {
  return {
    ...session(db),
    transaction: <T>(work: (session: Session) => Promise<T>) =>
      db.transaction((transaction) => work(session(transaction))) as Promise<T>,
  }
}
