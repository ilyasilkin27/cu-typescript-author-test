import { AsyncRunner, bindThis } from '../../src/tasks/task2'
import { expect, it } from 'vitest'

type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
  ? true
  : false

type Assert<T extends true> = T

const logger = {
  log: (msg: string) => {
    void msg
  },
}

const format = function (this: typeof logger, msg: string) {
  this.log(msg)
  return msg.toUpperCase()
}

const bound = bindThis(format, logger)

type _bindThisSignature = Assert<Equals<typeof bound, (msg: string) => string>>

const getNumber = async (id: string) => Number(id) + 1

const runner = new AsyncRunner(getNumber)

type _asyncRunnerReturn = Assert<Equals<Awaited<ReturnType<typeof runner.run>>, number>>

// No runtime assertions: this file is meant to be type-checked via `tsc --noEmit`.

it('type-level assertions compiled', () => {
  expect(true).toBe(true)
})

