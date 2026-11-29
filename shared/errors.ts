// The errors of the API contract, used by the app and the server.
import type { ErrorCode } from './types.js'
import type { FieldErrors } from './validate.js'

const STATUS: Record<ErrorCode, number> = {
  validation_failed: 400,
  actor_required: 400,
  forbidden: 403,
  not_found: 404,
  method_not_allowed: 405,
  color_taken: 409,
  project_archived: 409,
  project_in_trash: 409,
  announcement_archived: 409,
  server_error: 500,
}

const MESSAGES: Record<ErrorCode, string> = {
  validation_failed: 'Please check the highlighted fields.',
  actor_required: 'Pick your name first.',
  forbidden: 'You can only change your own color.',
  not_found: 'This item no longer exists or is in the trash.',
  method_not_allowed: 'That action is not available.',
  color_taken: 'Someone else already has that color.',
  project_archived: 'This project is archived. Unarchive it first.',
  project_in_trash: 'Restore the project first.',
  announcement_archived: 'This announcement is archived. Unarchive it first.',
  server_error: 'Something went wrong. Please try again.',
}

export class ApiError extends Error {
  readonly code: ErrorCode
  readonly status: number
  readonly fields?: FieldErrors

  constructor(code: ErrorCode, fields?: FieldErrors) {
    super(MESSAGES[code])
    this.name = 'ApiError'
    this.code = code
    this.status = STATUS[code]
    this.fields = fields
  }
}

export const isErrorCode = (value: unknown): value is ErrorCode =>
  typeof value === 'string' && Object.hasOwn(STATUS, value)

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : MESSAGES.server_error
}
