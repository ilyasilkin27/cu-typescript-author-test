# TypeScript — практические задачи + эталонные решения

## О чём практика

Две связанные задачи по теме TypeScript: сначала безопасный разбор «сырого» JSON на границе API, затем типобезопасные обёртки над функциями с `this` и async-сигнатурами. К концу вы умеете:

- описать контракт через интерфейсы и дискриминированный юнион `Result`;
- сузить `unknown` до конкретного типа проверками;
- применить `ThisParameterType`, `OmitThisParameter`, `Parameters`, `ReturnType`, `Awaited` в реальном коде.

## Как проверить решение локально

```bash
git clone https://github.com/ilyasilkin27/cu-typescript-author-test.git
cd cu-typescript-author-test
pnpm install
pnpm test && pnpm test:feature
```

Эталонные реализации лежат в `src/tasks/`. Автотесты проверяют логику и типы в strict-режиме.

## Как работать с тестами

- Задача **1** — блок `task1.parseLoginPayload` в `test/unit/task1.test.ts`.
- Задача **2** — блоки `task2.bindThis` и `task2.AsyncRunner` в `test/unit/task2.test.ts`; типы — `test/unit/task2.types.test.ts` через `tsc --noEmit`.
- Сквозной сценарий: `test/feature/full-flow.test.ts` — валидация → async-вызов.
- Перед сдачей: полный прогон `pnpm test && pnpm test:feature`.
- Если условие и тест расходятся — **ориентируйтесь на тест** (тексты `message`, поля `field`, сигнатуры).

## Какие файлы менять

- `src/tasks/task1.ts` — задача 1
- `src/tasks/task2.ts` — задача 2

Нельзя изменять:

- `test/`
- `tsconfig.json`, `vitest.config.ts`, `package.json`

## Нотации

- **Входные данные** — что приходит в функцию или класс.
- **Логика работы кода** — правила, по которым строится результат.
- **Выходные данные** — что должно вернуться.
- **Проверяет тест** — конкретные кейсы из автопроверки.

---

## Задача 1. Парсинг и валидация входных данных

После отправки формы логина на сервер приходит JSON неизвестной формы. Вы пишете функцию-«контракт»: она либо возвращает типизированный payload, либо явную ошибку валидации — без обращения к полям до проверки.

### Условие

Реализуйте функцию:

```ts
export const parseLoginPayload = (
  input: unknown,
): Result<LoginPayload, ValidationError>
```

Также объявите типы и интерфейсы:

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

### Ваша работа

1. Откройте **`src/tasks/task1.ts`**.
2. Объявите **`Result`**, **`LoginPayload`**, **`ValidationError`** — сигнатуры как в условии выше.
3. Реализуйте **`parseLoginPayload(input: unknown)`** по правилам из раздела «Логика работы кода».
4. Вынесите проверки в type guard'ы, например **`isRecord`** и **`isNonEmptyString`**, если так удобнее.

### Входные данные

- `input: unknown` — любое значение с границы API: объект, `null`, строка, массив и т.д.

Ожидаемая форма при успехе:

- объект `{ username: string, password: string }` с непустыми строками после `trim()`.

### Логика работы кода

1. Если `input` не является обычным объектом — то есть `typeof input !== 'object'`, или `input === null`, или `Array.isArray(input)`, — вернуть:

   ```ts
   { type: 'error', error: { message: 'Input must be an object' } }
   ```

2. Если `username` не является непустой строкой после `trim()`, вернуть:

   ```ts
   {
     type: 'error',
     error: {
       message: 'username is required and must be a non-empty string',
       field: 'username'
     }
   }
   ```

3. Если `password` не является непустой строкой после `trim()`, вернуть:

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

### Проверяет тест

- `parseLoginPayload({ username: 'alice', password: 'secret123' })` → `{ type: 'ok', value: { username: 'alice', password: 'secret123' } }`;
- `parseLoginPayload({ password: 'secret123' })` → `{ type: 'error', … }`, **`field: 'username'`**, в **`message`** есть подстрока `username` (регистр не важен);
- `parseLoginPayload({ username: 'alice', password: '' })` → `{ type: 'error', … }`, **`field: 'password'`**, в **`message`** есть подстрока `password`.

### Примеры

| Вход | Результат |
|---|---|
| `{ username: 'alice', password: 'secret' }` | `{ type: 'ok', value: { username: 'alice', password: 'secret' } }` |
| `{ password: 'secret' }` | `{ type: 'error', error: { message: '…', field: 'username' } }` |
| `{ username: 'alice', password: '' }` | `{ type: 'error', error: { message: '…', field: 'password' } }` |
| `null` / `'text'` / `[]` | `{ type: 'error', error: { message: 'Input must be an object' } }` |

### Если застряли

- На границе держите вход **`unknown`**, не **`any`** — иначе теряется смысл упражнения.
- Проверку «обычный объект» удобно оформить как **`value is Record<string, unknown>`**.
- Ветвление по **`res.type`** — это narrowing по дискриминатору юниона **`Result`**.

### Вопросы для размышления

- Почему для входа выбран `unknown`, а не `any`?
- Что именно дискриминирует юнион в `Result` и как это связано с narrowing?
- Как вы бы расширили функцию, чтобы поддержать дополнительные поля, например `rememberMe`?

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

Проверка: `pnpm test` — блок **`task1.parseLoginPayload`**.

---

## Задача 2. Утилитарные типы + дженерики + `this`: типобезопасные обёртки

Если валидация из задачи 1 прошла, дальше нужно вызвать async-функцию профиля. Вы собираете две обёртки: привязку `this` и класс, который «подхватывает» сигнатуру async-функции без дублирования типов.

### Условие

Реализуйте две сущности в **`src/tasks/task2.ts`**:

1. **`bindThis`** — привязывает `this` к исходной функции и возвращает версию без явного параметра `this`.
2. **`AsyncRunner`** — класс-обёртка над async-функцией с методом **`run`**, возвращающим **`Awaited<ReturnType<F>>`**.

---

### Часть A. `bindThis`

#### Условие

```ts
export const bindThis = <
  Fn extends (this: any, ...args: any[]) => any,
>(
  fn: Fn,
  thisArg: ThisParameterType<Fn>,
): OmitThisParameter<Fn>
```

#### Ваша работа

1. В **`src/tasks/task2.ts`** реализуйте **`bindThis`** с сигнатурой выше.
2. Возвращённая функция должна вызывать **`fn`** с **`this === thisArg`** и передавать остальные аргументы без изменений.

#### Входные данные

- `fn` — функция, у которой в сигнатуре задан контекст **`this`**.
- `thisArg` — объект, который станет **`this`** при вызове.

#### Логика работы кода

- Возвращённая функция вызывает **`fn.apply(thisArg, args)`** или эквивалент с тем же поведением.
- Тип возвращаемой функции — **`OmitThisParameter<Fn>`** без ручного переписывания параметров.

#### Выходные данные

- Функция с сигнатурой без **`this`** — той, что выводит **`OmitThisParameter`**.

#### Проверяет тест

- `bindThis(format, logger)('hello')` → **`'HELLO'`**, если **`format`** пишет в **`this.log`** и возвращает **`msg.toUpperCase()`**;
- **`logger.log`** вызывается с аргументом **`'hello'`**;
- тип **`bound`** выводится как **`(msg: string) => string`** — проверяется через **`tsc --noEmit`** в **`task2.types.test.ts`**.

#### Если застряли

- **`ThisParameterType<Fn>`** подсказывает тип **`thisArg`** — не подставляйте **`any`**.
- Приведение к **`OmitThisParameter<Fn>`** в конце допустимо, если рантайм-логика верна.

#### Вопросы для размышления

- Почему **`ThisParameterType`** лучше, чем **`any`** для **`thisArg`**?
- Как **`OmitThisParameter`** защищает от неправильного вызова?

---

### Часть B. `AsyncRunner`

#### Условие

```ts
export class AsyncRunner<F extends (...args: any[]) => Promise<any>> {
  constructor(fn: F)

  run(...args: Parameters<F>): Promise<Awaited<ReturnType<F>>>
}
```

#### Ваша работа

1. В **`src/tasks/task2.ts`** реализуйте класс **`AsyncRunner`**.
2. Метод **`run`** принимает аргументы через **`Parameters<F>`** и возвращает **`Promise<Awaited<ReturnType<F>>>`**.

#### Входные данные

- `fn` — async-функция, переданная в конструктор.

#### Логика работы кода

- **`run`** принимает аргументы того же типа, что и **`fn`**, через **`Parameters<F>`**.
- Возвращаемый тип **`run`** — **`Promise<Awaited<ReturnType<F>>>`**.
- Внутри — **`await this.fn(...args)`**.

#### Выходные данные

- **`run(...)`** возвращает результат **`fn`** после **`await`**.

#### Проверяет тест

- `new AsyncRunner(async (id: string) => Number(id) + 1).run('41')` → **`42`**;
- `new AsyncRunner(getProfile).run('alice')` → **`{ username: 'alice', tokenTtlSeconds: 50 }`**, если **`getProfile`** считает **`tokenTtlSeconds: username.length * 10`**;
- тип результата **`run`** для **`async (id: string) => number`** — **`number`**, не **`Promise<number>`** — проверяется через **`tsc`**.
- Сквозной сценарий: при **`type: 'ok'`** из задачи 1 **`runner.run(username)`** вызывается; при **`type: 'error'`** — async-функция **не** вызывается.

#### Примеры

```ts
const getProfile = async (username: string) => ({
  username,
  tokenTtlSeconds: username.length * 10,
})

const runner = new AsyncRunner(getProfile)
await runner.run('alice') // => { username: 'alice', tokenTtlSeconds: 50 }
```

#### Если застряли

- **`Parameters<F>`** и **`ReturnType<F>`** берут сигнатуру из уже существующей функции — не дублируйте типы вручную.
- **`Awaited<...>`** снимает один уровень **`Promise`** с возвращаемого типа.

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

Проверка:

- `pnpm test` — блоки **`task2.bindThis`**, **`task2.AsyncRunner`**;
- `pnpm test:feature` — **`tsc --noEmit`**, типы в **`task2.types.test.ts`**, сквозной сценарий **`feature: parseLoginPayload -> AsyncRunner`**.
