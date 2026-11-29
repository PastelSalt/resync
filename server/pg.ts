// The database over the network, through a `pg` pool.
// Only types are imported, so scripts/ can load this file with plain Node.
import type { Pool, PoolClient, QueryResult } from 'pg'
import type { Database, Session } from './database.js'

function session(client: Pool | PoolClient): Session {
  return {
    async query<Row>(text: string, values?: unknown[]) {
      const result: QueryResult = await client.query(text, values)
      return result.rows as Row[]
    },
    async exec(sql) {
      await client.query(sql)
    },
  }
}

export function pgDatabase(pool: Pool): Database {
  return {
    ...session(pool),
    async transaction(work) {
      const client = await pool.connect()
      // A connection that cannot even roll back is thrown away, not reused.
      let broken = false
      try {
        await client.query('BEGIN')
        const result = await work(session(client))
        await client.query('COMMIT')
        return result
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {
          broken = true
        })
        throw error
      } finally {
        client.release(broken)
      }
    },
  }
}
