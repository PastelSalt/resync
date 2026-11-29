// The app's HTTP client talking to the function: everything between a screen and
// the database, apart from the network itself.
import { beforeAll, describe, expect, it } from 'vitest'
import { createHttpApi } from '../src/lib/api/http.js'
import { describeApi } from '../tests/apiContract.js'
import type { Database } from './database.js'
import { createHandler } from './router.js'
import { freshData, testDatabase } from './testing.js'

let db: Database
beforeAll(async () => {
  db = await testDatabase()
}, 60_000)

describeApi('HTTP client with the server', async () => {
  await freshData(db)
  const handle = createHandler(db)
  let actor: string | null = 'kyle'
  const api = createHttpApi({
    getActorId: () => actor,
    base: 'https://resync.test',
    send: (input, init) => handle(new Request(input, init)),
  })
  return { api, actAs: (id) => void (actor = id) }
})

describe('the HTTP client', () => {
  /** A client whose every request gets this answer, and the requests it made. */
  function answering(answer: () => Response) {
    const sent: Request[] = []
    const api = createHttpApi({
      getActorId: () => 'mark',
      base: 'https://resync.test',
      send: async (input, init) => {
        sent.push(new Request(input, init))
        return answer()
      },
    })
    return { api, sent }
  }

  const failure = (code: string) => expect.objectContaining({ code })

  it('says who is asking only with a change', async () => {
    const { api, sent } = answering(() => Response.json({}))
    await api.getMembers()
    await api.setMemberColor('mark', 'sage')
    await api.deleteTask('a task/1')
    expect(sent.map((request) => [request.method, request.headers.get('x-member-id')])).toEqual([
      ['GET', null],
      ['PATCH', 'mark'],
      ['DELETE', 'mark'],
    ])
    expect(sent.map((request) => request.headers.get('content-type'))).toEqual([null, 'application/json', null])
    expect(sent[2].url).toBe('https://resync.test/api/tasks/a%20task%2F1')
  })

  it('passes on the error and the fields the server names', async () => {
    const error = { code: 'validation_failed', fields: { name: 'Enter a project name' } }
    const { api } = answering(() => Response.json({ error }, { status: 400 }))
    await expect(api.createProject({ name: '' })).rejects.toMatchObject(error)
  })

  it('gives a general error for an unreachable server', async () => {
    const { api } = answering(() => {
      throw new TypeError('fetch failed')
    })
    await expect(api.getMembers()).rejects.toEqual(failure('server_error'))
  })

  it('gives a general error for answers that are not the server’s', async () => {
    for (const answer of [
      () => new Response('<!doctype html>', { status: 200 }),
      () => new Response('Not Found', { status: 404 }),
      () => Response.json({ error: { code: 'something_new' } }, { status: 418 }),
      () => Response.json(null, { status: 502 }),
    ]) {
      await expect(answering(answer).api.getMembers()).rejects.toEqual(failure('server_error'))
    }
  })

  it('refuses a download that is not a file', async () => {
    const { api } = answering(() => Response.json({}))
    await expect(api.exportBackup('2026-12-01')).rejects.toEqual(failure('server_error'))
  })
})
