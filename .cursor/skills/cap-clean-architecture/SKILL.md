# Skill: CAP Clean Architecture — Backend SAP CAP

Use esta skill quando criar ou refatorar código no backend SAP CAP (mro-application-service ou mro-processing-service).

## Regras Referenciadas

Antes de implementar qualquer código backend, leia e siga TODAS as regras abaixo:

### Regras Comuns (aplicam-se a backend e frontend)
- `.cursor/rules/common/coding-standards.mdc` — Indentação, formatação, imports, SOLID, clean code
- `.cursor/rules/common/testing-standards.mdc` — Estrutura de testes, stubs, factories, scenarios-overview
- `.cursor/rules/common/either-error-handling.mdc` — Padrão Either para erros em use cases
- `.cursor/rules/common/i18n-standards.mdc` — Internacionalização (3 locales obrigatórios)
- `.cursor/rules/common/factory-pattern.mdc` — Padrão Factory para DI

### Regras Específicas de CAP
- `.cursor/rules/backend/cap-layer-structure.mdc` — Estrutura domain/application/infrastructure/presentation/main
- `.cursor/rules/backend/cap-repositories.mdc` — Repositórios: acesso a dados apenas, um por entidade, retorna domain models
- `.cursor/rules/backend/cap-domain-models.mdc` — Domain models: construtor privado, from(), validate(), toInsertObject()
- `.cursor/rules/backend/cap-cds-conventions.mdc` — CDS types, rotas, controllers
- `.cursor/rules/backend/cap-linting.mdc` — ESLint + Prettier do backend
- `.cursor/rules/backend/cap-testing.mdc` — Testes unitários do backend (vitest, stubs, BaseStub)

## Checklist Rápido

Ao criar ou revisar código backend, verificar:

- [ ] Repositórios contêm zero lógica de negócio
- [ ] Nenhum repositório depende de outro repositório
- [ ] TODOS os repositórios retornam domain models
- [ ] Domain models encapsulam todas as regras de negócio
- [ ] `validate()` retorna `ValidationResult`, dividido em métodos privados
- [ ] Mensagens de erro são chaves i18n
- [ ] Use case apenas orquestra (fetch → validate → process → persist)
- [ ] Use cases retornam `Either<AbstractError, T>`
- [ ] Todos os tipos não-primitivos são nomeados e vivem na camada domain
- [ ] CDS enums representados como TypeScript enums
- [ ] Domain model `from()` filtra nulls quando há defaults
- [ ] Valores default estão em use cases ou domain models, não repos
- [ ] Funções ≤ 30 linhas
- [ ] Linhas ≤ 180 caracteres
- [ ] Um repositório por entidade
- [ ] Cada dependência tem factory (use case + controller)
- [ ] Factories de controller exportam singleton
- [ ] CDS types existem para action params, registrados em `db/types/index.cds`
- [ ] Service extensions em `routes/index.cds`
- [ ] Rotas registradas em `registerCustomOperations` ou `registerEntityBeforeHandlers`
- [ ] Entity event controllers escrevem de volta em `request.data`
- [ ] i18n atualizado nos 3 `.properties`
- [ ] Stubs implementam interfaces (sem `as unknown as`)
- [ ] Um stub por arquivo, com barrel `index.ts`
- [ ] `scenarios-overview.md` criado/atualizado
- [ ] `curly: always` — sem ifs de uma linha
- [ ] `trailingComma: "none"` no backend
- [ ] Imports com alias `@/` e `@tests/`, sem relativos
