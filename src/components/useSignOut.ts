import { useNavigate } from 'react-router'
import type { MemberId } from '../../shared/members.js'
import { clearSetting, DEVICE_KEYS } from '../lib/device.ts'
import { useMemberLookup } from '../lib/queries.ts'
import { signOutQuestion } from '../lib/questions.ts'
import { useConfirm } from './useConfirm.ts'

let signedOut = false

/** True once after a sign out here, so that the next person starts at Home. */
export function takeSignOut() {
  const value = signedOut
  signedOut = false
  return value
}

/** Signs this device out after asking. */
export function useSignOut(memberId: MemberId) {
  const ask = useConfirm()
  const navigate = useNavigate()
  const member = useMemberLookup()(memberId)

  return async () => {
    if (!(await ask(signOutQuestion(member.name)))) return
    await navigate('/', { replace: true })
    signedOut = true
    clearSetting(DEVICE_KEYS.memberId)
  }
}
