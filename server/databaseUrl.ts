/**
 * Whether this is a database address. An empty or leftover value is not one, so
 * development keeps using sample data instead of failing against it.
 */
export const isDatabaseUrl = (value: string | undefined) => /^postgres(ql)?:\/\//i.test(value ?? '')

/**
 * Asks for the full certificate check by name. Neon's addresses say
 * `sslmode=require`, which `pg` checks fully today, warns about, and will check
 * less in version 9. An address that asks for those weaker rules is left alone.
 */
export function strictSsl(url: string | undefined) {
  if (url === undefined || /[?&]uselibpqcompat=true(&|$)/i.test(url)) return url
  return url.replace(/([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/i, '$1verify-full')
}
