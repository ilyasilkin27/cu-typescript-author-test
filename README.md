# TypeScript — тестовое задание (автор курса)

В репозитории:
- `typescript-concept.md` — конспект (2 раздела по шаблону)
- `typescript-tasks.md` — 2 практические задачи + эталонные решения
- `src/tasks/*` — эталонные реализации
- `test/*` — автотесты

## Как проверить

```bash
pnpm test && pnpm test:feature
```

Команда `test:feature` включает `tsc --noEmit` и feature-сценарии (сквозная проверка связки модулей).

