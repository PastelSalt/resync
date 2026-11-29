/**
 * Whether this is a database address. An empty or leftover value is not one, so
 * development keeps using sample data instead of failing against it.
 */
export const isDatabaseUrl = (value: string | undefined) => /^postgres(ql)?:\/\//i.test(value ?? '')
