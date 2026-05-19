# Skill: React Clean Architecture — Frontend MRO

Use esta skill quando criar ou refatorar código no frontend React (mro-app).

## Regras Referenciadas

Antes de implementar qualquer código frontend, leia e siga TODAS as regras abaixo:

### Regras Comuns (aplicam-se a backend e frontend)
- `.cursor/rules/common/coding-standards.mdc` — Indentação, formatação, imports, SOLID, clean code
- `.cursor/rules/common/testing-standards.mdc` — Estrutura de testes, stubs, factories, scenarios-overview
- `.cursor/rules/common/i18n-standards.mdc` — Internacionalização (3 locales obrigatórios)

### Regras Específicas de React
- `.cursor/rules/frontend/react-layer-structure.mdc` — Estrutura de camadas, services via apiService, types, stores, contexts
- `.cursor/rules/frontend/react-components.mdc` — Componentes, dialogs, MUI conventions
- `.cursor/rules/frontend/react-linting.mdc` — ESLint + Prettier do frontend
- `.cursor/rules/frontend/react-testing.mdc` — Testes unitários do frontend (vitest, testing-library, mocks)

## Checklist Rápido

Ao criar ou revisar código frontend, verificar:

- [ ] Services usam `apiService` — sem `fetch` direto fora de `api.ts`
- [ ] Composite keys usam `deleteByCompositeKey` / `updateByCompositeKey`
- [ ] Types em arquivos dedicados em `types/` — sem tipos inline
- [ ] Todo texto visível usa chaves i18n — 3 JSONs atualizados
- [ ] Interpolação i18n usa `{{variable}}`
- [ ] Contexts em `contexts/` — nunca inline em componentes
- [ ] Stores seguem padrão Zustand com seletores atômicos
- [ ] Imports MUI granulares (`@mui/material/Box`, `@mui/icons-material/Delete`)
- [ ] `import type` para imports type-only
- [ ] Sem imports relativos (usar alias `@/`)
- [ ] Import order: externals > internals, alfabetizado
- [ ] Funções ≤ 30 linhas (exceto `.tsx`, stores, mocks)
- [ ] Linhas ≤ 180 caracteres
- [ ] Todo `if` tem chaves — sem ifs de uma linha
- [ ] `brace-style: 1tbs`
- [ ] Dialogs seguem padrão: `open`/`onClose`/`onConfirm`, loading/error internos
- [ ] Form dialogs encapsulam estado do form
- [ ] Status indicators com borda colorida
- [ ] Listas ordenadas com ativos primeiro
- [ ] Testes divididos em `success-cases` / `error-cases`
- [ ] Factories com prefixo `make*` e `Partial<>` overrides
- [ ] Stubs tipados, um por arquivo, barrel `index.ts`
- [ ] Dialog tests mockam service + react-i18next, usam import dinâmico
- [ ] `trailingComma: "all"` no frontend
- [ ] `@typescript-eslint/consistent-type-imports` com `import type`
