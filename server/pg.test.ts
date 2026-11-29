import type { Pool } from 'pg'
import { describe, expect, it } from 'vitest'
import { pgDatabase } from './pg.js'

/** A pool that only notes what is asked of it. */
function fakePool(failing: string[] = []) {
  const asked: string[] = []
  const query = async (text: string) => {
    asked.push(text)
    if (failing.includes(text)) throw new Error(`${text} failed`)
    return { rows: [{ text }] }
  }
  const client = { query, release: (broken: boolean) => asked.push(broken ? 'discard' : 'release') }
  const pool = { query, connect: async () => client } as unknown as Pool
  return { db: pgDatabase(pool), asked }
}

describe('the network database', () => {
  it('returns the rows of a query', async () => {
    const { db } = fakePool()
    expect(await db.query('SELECT 1')).toEqual([{ text: 'SELECT 1' }])
  })

  it('saves a change and gives the connection back', async () => {
    const { db, asked } = fakePool()
    expect(await db.transaction(async (session) => (await session.query('WORK')).length)).toBe(1)
    expect(asked).toEqual(['BEGIN', 'WORK', 'COMMIT', 'release'])
  })

  it('undoes a change that fails', async () => {
    const { db, asked } = fakePool(['WORK'])
    await expect(db.transaction((session) => session.exec('WORK'))).rejects.toThrow('WORK failed')
    expect(asked).toEqual(['BEGIN', 'WORK', 'ROLLBACK', 'release'])
  })

  it('throws away a connection that cannot undo', async () => {
    const { db, asked } = fakePool(['WORK', 'ROLLBACK'])
    await expect(db.transaction((session) => session.exec('WORK'))).rejects.toThrow('WORK failed')
    expect(asked).toEqual(['BEGIN', 'WORK', 'ROLLBACK', 'discard'])
  })
})
