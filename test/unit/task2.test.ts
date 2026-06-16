import { describe, expect, it, vi } from 'vitest'
import { AsyncRunner, bindThis } from '../../src/tasks/task2'

describe('task2.bindThis', () => {
  it('binds this and preserves arguments/return type', () => {
    type Logger = { log: (msg: string) => void }
    const logger: Logger = { log: vi.fn() }

    const format = function (this: Logger, msg: string) {
      this.log(msg)
      return msg.toUpperCase()
    }

    const bound = bindThis(format, logger)

    expect(bound('hello')).toBe('HELLO')
    expect(logger.log).toHaveBeenCalledWith('hello')
  })
})

describe('task2.AsyncRunner', () => {
  it('awaits return type and keeps parameter types', async () => {
    const getNumber = async (id: string) => Number(id) + 1

    const runner = new AsyncRunner(getNumber)

    await expect(runner.run('41')).resolves.toBe(42)
  })
})

