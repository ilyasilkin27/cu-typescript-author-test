import { describe, expect, it, vi } from 'vitest'
import { parseLoginPayload } from '../../src/tasks/task1'
import { AsyncRunner } from '../../src/tasks/task2'

describe('feature: parseLoginPayload -> AsyncRunner', () => {
  it('calls async function only for ok branch', async () => {
    const fetchProfile = vi.fn(async (username: string) => ({
      username,
      tokenTtlSeconds: username.length * 10,
    }))

    const runner = new AsyncRunner(fetchProfile)

    const res = parseLoginPayload({ username: 'alice', password: 'secret123' })
    expect(res.type).toBe('ok')
    if (res.type !== 'ok') return

    const profile = await runner.run(res.value.username)

    expect(fetchProfile).toHaveBeenCalledWith('alice')
    expect(profile).toEqual({ username: 'alice', tokenTtlSeconds: 50 })
  })

  it('does not call async function for error branch', async () => {
    const fetchProfile = vi.fn(async (_username: string) => ({
      username: 'n/a',
      tokenTtlSeconds: 0,
    }))

    const runner = new AsyncRunner(fetchProfile)

    const res = parseLoginPayload({ password: 'secret123' })
    expect(res.type).toBe('error')
    if (res.type === 'ok') return

    // simulates a "do nothing" flow on validation error
    expect(fetchProfile).not.toHaveBeenCalled()
  })
})

