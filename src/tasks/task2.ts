export const bindThis = <
  Fn extends (this: any, ...args: any[]) => any,
>(
  fn: Fn,
  thisArg: ThisParameterType<Fn>,
): OmitThisParameter<Fn> => {
  // Runtime implementation: create a wrapper without an explicit `this` usage.
  return ((...args: unknown[]) => fn.apply(thisArg, args)) as OmitThisParameter<Fn>
}

export class AsyncRunner<
  F extends (...args: any[]) => Promise<any>,
> {
  constructor(private readonly fn: F) {}

  async run(...args: Parameters<F>): Promise<Awaited<ReturnType<F>>> {
    // `Awaited` removes the Promise wrapper from `ReturnType<F>` at the type level.
    return await this.fn(...args)
  }
}

