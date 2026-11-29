import pg from 'pg'
import { describe, expect, it, vi } from 'vitest'
import { isDatabaseUrl, strictSsl } from './databaseUrl.js'

const address = (query: string) => `postgresql://name:p%40ss@host.example/db${query}`

describe('a database address', () => {
  it('is recognized by how it starts', () => {
    expect(isDatabaseUrl(address(''))).toBe(true)
    expect(isDatabaseUrl('postgres://host/db')).toBe(true)
    for (const value of [undefined, '', 'undefined', 'https://host/db']) {
      expect(isDatabaseUrl(value)).toBe(false)
    }
  })

  it('asks for the full certificate check by name', () => {
    expect(strictSsl(address('?sslmode=require&channel_binding=require'))).toBe(
      address('?sslmode=verify-full&channel_binding=require'),
    )
    expect(strictSsl(address('?channel_binding=require&sslmode=prefer'))).toBe(
      address('?channel_binding=require&sslmode=verify-full'),
    )
  })

  it('leaves other addresses as they are', () => {
    for (const query of ['', '?sslmode=verify-full', '?sslmode=disable', '?uselibpqcompat=true&sslmode=require']) {
      expect(strictSsl(address(query))).toBe(address(query))
    }
    expect(strictSsl(undefined)).toBeUndefined()
  })

  it('no longer makes the driver warn', () => {
    const warn = vi.spyOn(process, 'emitWarning').mockImplementation(() => {})
    // Reading the address is when the driver warns. Nothing connects.
    const client = new pg.Client({ connectionString: strictSsl(address('?sslmode=require')) })
    expect(client.ssl).toBeTruthy()
    expect(warn).not.toHaveBeenCalled()
    new pg.Client({ connectionString: address('?sslmode=require') })
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('SSL modes'))
    warn.mockRestore()
  })
})
