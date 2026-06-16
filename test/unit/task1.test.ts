import { describe, expect, it } from 'vitest'
import { parseLoginPayload } from '../../src/tasks/task1'

describe('task1.parseLoginPayload', () => {
  it('returns ok for valid input', () => {
    const res = parseLoginPayload({
      username: 'alice',
      password: 'secret123',
    })

    expect(res).toEqual({
      type: 'ok',
      value: { username: 'alice', password: 'secret123' },
    })
  })

  it('returns error when username is missing', () => {
    const res = parseLoginPayload({
      password: 'secret123',
    })

    expect(res.type).toBe('error')
    if (res.type === 'error') {
      expect(res.error.field).toBe('username')
      expect(res.error.message).toMatch(/username/i)
    }
  })

  it('returns error when password is empty', () => {
    const res = parseLoginPayload({
      username: 'alice',
      password: '',
    })

    expect(res.type).toBe('error')
    if (res.type === 'error') {
      expect(res.error.field).toBe('password')
      expect(res.error.message).toMatch(/password/i)
    }
  })
})

