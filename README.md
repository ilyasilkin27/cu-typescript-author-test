# TypeScript — тестовое задание

Публичный репозиторий: https://github.com/ilyasilkin27/cu-typescript-author-test.

Конспект и условия задач — в отдельных файлах; этот README про запуск и проверку кода.

## Что в репозитории

- `typescript-concept.md` — конспект, 2 раздела
- `typescript-tasks.md` — 2 практические задачи, эталонные решения, блоки «Проверяет тест»
- `src/tasks/task1.ts`, `src/tasks/task2.ts` — эталонные реализации
- `test/` — автотесты

## Быстрый старт

```bash
git clone https://github.com/ilyasilkin27/cu-typescript-author-test.git
cd cu-typescript-author-test
pnpm install
```

## Как проверить

```bash
pnpm test && pnpm test:feature
```

- `pnpm test` — unit-тесты задач 1 и 2
- `pnpm test:feature` — `tsc --noEmit` и сквозной сценарий валидация → async-вызов

Ожидаемый результат: все тесты зелёные, `tsc` без ошибок.

## Как работать с тестами

- Задача **1** — `test/unit/task1.test.ts`, блок `task1.parseLoginPayload`
- Задача **2** — `test/unit/task2.test.ts`, блоки `task2.bindThis` и `task2.AsyncRunner`
- Типы задачи 2 — `test/unit/task2.types.test.ts` через `tsc --noEmit`
- Сквозной сценарий — `test/feature/full-flow.test.ts`
- Полные условия, примеры и эталоны — в **`typescript-tasks.md`**
- Если **`typescript-tasks.md`** и тест расходятся — **ориентируйтесь на тест**

## Какие файлы менять

При самостоятельном решении редактируйте:

- `src/tasks/task1.ts`
- `src/tasks/task2.ts`

Не меняйте `test/`, `package.json`, `tsconfig.json`, `vitest.config.ts`.
