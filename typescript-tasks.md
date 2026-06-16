# TypeScript — практические задачи (2 шт.) + эталонные решения

Нотации:
- **Входные данные** — что приходит в функцию/класс.
- **Выходные данные** — что должно вернуться.
- Все примеры и названия типов/функций ниже используются в эталонных решениях и автопроверке.

---

## Задача 1. Парсинг и валидация входных данных (интерфейсы + юнионы + `unknown`)

### Условие
Реализуйте функцию:

```ts
export const parseLoginPayload = (
  input: unknown,
): Result<LoginPayload, ValidationError>
```

Также объявите типы/интерфейсы:

```ts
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
```

### Входные данные
- `input: unknown`

Ожидаемая форма (если валидация проходит):
- объект вида `{ username: string, password: string }`

### Логика работы кода (строго)
1. Если `input` **не** является “обычным объектом” (то есть `typeof input !== 'object'` или `input === null` или `Array.isArray(input)`), вернуть:
   ```ts
   { type: 'error', error: { message: 'Input must be an object' } }
   ```
2. Если `username` не является непустой строкой (строка после `trim()` имеет длину 0), вернуть:
   ```ts
   {
     type: 'error',
     error: {
       message: 'username is required and must be a non-empty string',
       field: 'username'
     }
   }
   ```
3. Если `password` не является непустой строкой (после `trim()` длина 0), вернуть:
   ```ts
   {
     type: 'error',
     error: {
       message: 'password is required and must be a non-empty string',
       field: 'password'
     }
   }
   ```
4. Иначе вернуть:
   ```ts
   {
     type: 'ok',
     value: { username, password }
   }
   ```

### Выходные данные
`Result<LoginPayload, ValidationError>` согласно правилам выше.

### Вопросы для размышления (студенту)
- Почему для входа выбран `unknown`, а не `any`?
- Что именно дискриминирует юнион в `Result` и как это связано с narrowing?
- Как вы бы расширили функцию, чтобы поддержать дополнительные поля (например, `rememberMe`)?

### Эталонное решение
```ts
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
    value: { username, password },
  }
}
```

---

## Задача 2. Утилитарные типы + дженерики + `this`: типобезопасные обёртки

### Условие
Реализуйте 2 сущности:

1) `bindThis` — функция, которая “привязывает” `this` к исходной функции и возвращает версию без явного параметра `this`.

2) `AsyncRunner` — класс-обёртка, который принимает async-функцию и предоставляет метод `run`, возвращающий `Awaited<ReturnType<F>>`.

---

### Часть A. `bindThis`
Реализуйте:

```ts
export const bindThis = <
  Fn extends (this: any, ...args: any[]) => any,
>(
  fn: Fn,
  thisArg: ThisParameterType<Fn>,
): OmitThisParameter<Fn>
```

#### Входные данные
- `fn` — функция с сигнатурой, где первый параметр — это `this`.
- `thisArg` — контекст, который должен стать `this` при вызове.

#### Логика работы кода (строго)
- Возвращённая функция должна вызывать `fn` с `this === thisArg` и передавать остальные аргументы без изменений.

#### Выходные данные
- Функция с сигнатурой без `this` (ровно как даёт `OmitThisParameter`).

#### Вопросы для размышления
- Почему `ThisParameterType` лучше, чем `any` для `thisArg`?
- Как `OmitThisParameter` защищает от неправильного вызова?

---

### Часть B. `AsyncRunner`
Реализуйте класс:

```ts
export class AsyncRunner<F extends (...args: any[]) => Promise<any>> {
  constructor(fn: F)

  run(...args: Parameters<F>): Promise<Awaited<ReturnType<F>>>
}
```

#### Входные данные
- `fn` — async-функция.

#### Логика работы кода (строго)
- `run` должен принимать аргументы строго того типа, что у `fn` (через `Parameters<F>`).
- Возвращаемый тип `run` должен быть `Promise<Awaited<ReturnType<F>>>`.

#### Выходные данные
- `run(...)` возвращает результат `fn` после ожидания (`await`).

---

### Эталонное решение
```ts
export const bindThis = <
  Fn extends (this: any, ...args: any[]) => any,
>(
  fn: Fn,
  thisArg: ThisParameterType<Fn>,
): OmitThisParameter<Fn> => {
  return ((...args: unknown[]) => fn.apply(thisArg, args)) as OmitThisParameter<Fn>
}

export class AsyncRunner<
  F extends (...args: any[]) => Promise<any>,
> {
  constructor(private readonly fn: F) {}

  async run(...args: Parameters<F>): Promise<Awaited<ReturnType<F>>> {
    return await this.fn(...args)
  }
}
```

