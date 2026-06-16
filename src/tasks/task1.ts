export type Result<T, E> =
  | { type: 'ok'; value: T }
  | { type: 'error'; error: E }

export interface LoginPayload {
  username: string
  password: string
}

export interface ValidationError {
  message: string
  field?: keyof LoginPayload
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

export const parseLoginPayload = (input: unknown): Result<LoginPayload, ValidationError> => {
  if (!isRecord(input)) {
    return {
      type: 'error',
      error: { message: 'Input must be an object' },
    }
  }

  const username = input.username
  const password = input.password

  if (!isNonEmptyString(username)) {
    return {
      type: 'error',
      error: {
        message: 'username is required and must be a non-empty string',
        field: 'username',
      },
    }
  }

  if (!isNonEmptyString(password)) {
    return {
      type: 'error',
      error: {
        message: 'password is required and must be a non-empty string',
        field: 'password',
      },
    }
  }

  return {
    type: 'ok',
    value: {
      username,
      password,
    },
  }
}

