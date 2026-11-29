import type { ColorKey } from './palette.js'

export type MemberId = 'kyle' | 'yhvhan' | 'carlos' | 'harry' | 'bruce' | 'mark'

interface MemberSeed {
  id: MemberId
  name: string
  shortName: string
  defaultColor: ColorKey
}

export const MEMBERS: readonly MemberSeed[] = [
  { id: 'kyle', name: 'Kyle Zoleta', shortName: 'Kyle', defaultColor: 'mint' },
  { id: 'yhvhan', name: 'Yhvhan Suba', shortName: 'Yhvhan', defaultColor: 'sky' },
  { id: 'carlos', name: 'Carlos David Jamandre', shortName: 'Carlos', defaultColor: 'butter' },
  { id: 'harry', name: 'Harry Nielsen Lagto', shortName: 'Harry', defaultColor: 'lavender' },
  { id: 'bruce', name: 'Bruce Wilhem Cuevas', shortName: 'Bruce', defaultColor: 'apricot' },
  { id: 'mark', name: 'Mark Dwayne Dela Cruz', shortName: 'Mark', defaultColor: 'rose' },
]

export function isMemberId(value: unknown): value is MemberId {
  return MEMBERS.some((member) => member.id === value)
}

/**
 * The ids once each, in the team's order. Anything unknown stays, at the front,
 * for the checks to refuse.
 */
export function inTeamOrder<Id extends string>(ids: readonly Id[]): Id[] {
  const place = (id: string) => MEMBERS.findIndex((member) => member.id === id)
  return [...new Set(ids)].sort((a, b) => place(a) - place(b))
}

export function memberSeed(id: MemberId): MemberSeed {
  return MEMBERS.find((member) => member.id === id) ?? MEMBERS[0]
}
