// What the server needs from a database. Postgres over the network implements it
// when deployed (pg.ts), and Postgres inside Node in the tests (pglite.ts).

export interface Session {
  /** One statement, with its values as $1, $2 and so on. */
  query<Row>(text: string, values?: unknown[]): Promise<Row[]>
  /** Several statements without values, such as a migration file. */
  exec(sql: string): Promise<void>
}

export interface Database extends Session {
  /** Saves everything the work did, or nothing if it throws. */
  transaction<T>(work: (session: Session) => Promise<T>): Promise<T>
}
