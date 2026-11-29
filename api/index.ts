// The one function of the API. vercel.json sends every /api/… address here.
import { attachDatabasePool } from '@vercel/functions'
import pg from 'pg'
import { strictSsl } from '../server/databaseUrl.js'
import { pgDatabase } from '../server/pg.js'
import { createHandler } from '../server/router.js'

if (!process.env.DATABASE_URL) console.error('DATABASE_URL is not set')

const pool = new pg.Pool({
  connectionString: strictSsl(process.env.DATABASE_URL),
  max: 5,
  // Time enough for a sleeping database to wake.
  connectionTimeoutMillis: 15_000,
  idleTimeoutMillis: 5_000,
})
// A connection lost while idle is replaced by the pool; it must not end the function.
pool.on('error', (error) => console.error('Idle database connection failed', error.message))
// Closes idle connections before Vercel puts the function to sleep.
attachDatabasePool(pool)

export default { fetch: createHandler(pgDatabase(pool)) }
