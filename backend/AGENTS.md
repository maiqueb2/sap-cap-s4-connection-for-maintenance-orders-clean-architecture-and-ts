# MBRF Conecta — Backend AI Agent Guide

## Microsserviços

| Serviço | Caminho CDS | Porta local | Descrição |
|---------|-------------|-------------|-----------|
| `rules-service` | `/api/rules` | 4004 | Gerenciamento de regras de negócio |

## Comandos Essenciais

```bash
# Raiz do monorepo backend
cd backend && yarn                             # instalar dependências raiz
cd backend && yarn lint                        # lint todos os serviços em paralelo
cd backend && yarn test                        # testes de todos os serviços em paralelo

# rules-service
cd backend/rules-service && yarn dev           # subir localmente (SQLite in-memory)
cd backend/rules-service && yarn lint          # ESLint + Prettier
cd backend/rules-service && yarn test:unit     # testes unitários (vitest)
cd backend/rules-service && yarn test:coverage # cobertura completa

# Build e deploy (SAP BTP CF)
cd backend && yarn build                       # mbt build → mbrf-conecta.mtar
cd backend && yarn deploy                      # cf deploy
cd backend && yarn bd                          # build + deploy em sequência
```

## Estrutura de Camadas (por serviço)

```
{service}/src/
  domain/               # Regras de negócio puras (zero dependências de framework)
    errors/             # AbstractError, BadRequestError, NotFoundError, ServerError
    models/             # Domain models (Props, from(), validate(), toInsertObject())
    repositories/       # Interfaces de repositório
    use-cases/          # Interfaces de use case (Params, Result, namespace)
  application/          # Implementações de use case
    use-cases/
      base/             # BaseUseCaseImpl — tratamento de erro centralizado
      actions/          # Use cases de escrita (create, update, delete)
      functions/        # Use cases de leitura (read, list, search)
      entity-events/    # Handlers de eventos de entidade (before-create, before-update)
  infrastructure/       # Adaptadores externos
    persistence/        # Repositórios concretos (cds.ql)
    i18n/               # Internacionalização (Translator)
  presentation/         # Camada HTTP
    controllers/        # BaseController — success() / error()
  main/                 # Wiring e configuração
    config/             # Aliases de módulo, variáveis de ambiente
    factories/          # Fábricas de DI (use case + controller)
    routes/             # Definição de serviço CDS + handlers
    scripts/            # Scripts de build/seed
```

## Invariantes Arquiteturais (não negociáveis)

1. **Fluxo de dependências**: `domain` ← `application` ← `infrastructure` ← `presentation`
2. **Repositórios sem lógica de negócio** — apenas acesso a dados; um repositório por entidade
3. **Use cases retornam `Either<AbstractError, T>`** — nunca lançam exceções diretamente
4. **Mensagens de erro são chaves i18n** — nunca strings hardcoded
5. **Imports com alias obrigatório** — `@/` para `src/`, `@tests/` para `test/`; imports relativos são proibidos
6. **Funções ≤ 30 linhas**, linhas ≤ 180 caracteres
7. **`curly: always`** — sem ifs de uma linha sem chaves
8. **`trailingComma: "none"`** no backend
9. **Cada dependência tem factory** — use case + controller
10. **Factories de controller exportam singleton**

## Padrões de Código

### Domain Model

```typescript
export class RuleModel {
    private constructor(private readonly props: RuleModel.Props) {}

    public static from(props: RuleModel.Props): RuleModel {
        return new RuleModel({
            ...props,
            active: props.active ?? true,
        });
    }

    public validate(): ValidationResult {
        const errors: string[] = [];
        this.validateRequired(errors);
        return { isValid: errors.length === 0, errors };
    }

    private validateRequired(errors: string[]): void {
        if (!this.props.name) {
            errors.push('errors.rule.name.required');
        }
    }

    public toInsertObject(): RuleModel.Props {
        return { ...this.props };
    }
}
```

### Use Case (Either pattern)

```typescript
import { left, right } from '@sweet-monads/either';
import { BaseUseCaseImpl } from '@/application/use-cases/base';

export class CreateRuleUseCaseImpl extends BaseUseCaseImpl implements CreateRuleUseCase {
    constructor(private readonly repo: RuleRepository) { super(); }

    public async execute(params: CreateRuleUseCase.Params): Promise<CreateRuleUseCase.Result> {
        try {
            const model = RuleModel.from(params);
            const validation = model.validate();
            if (!validation.isValid) {
                return left(new BadRequestError(validation.errors.join(', ')));
            }
            const created = await this.repo.create(model.toInsertObject());
            return right(created);
        } catch (error) {
            return left(this.handleError(error));
        }
    }
}
```

### Repositório

```typescript
export class RuleRepositoryImpl implements RuleRepository {
    private readonly ENTITY = 'RulesService.Rules';

    public async findById(id: string): Promise<RuleModel | null> {
        const { SELECT } = cds.ql;
        const result = await SELECT.one.from(this.ENTITY).where({ ID: id });
        return result ? RuleModel.from(result) : null;
    }
}
```

### Factory (DI)

```typescript
export const makeCreateRuleController = (): CreateRuleController => {
    const repo = new RuleRepositoryImpl();
    const useCase = new CreateRuleUseCaseImpl(repo);
    return new CreateRuleController(useCase);
};

export const createRuleController = makeCreateRuleController();
```

### Controller

```typescript
const result = await this.useCase.execute(params);
if (result.isLeft()) {
    return this.error(result.value.code, result.value.message);
}
return this.success(result.value);
```

### Route Handler

```typescript
service.on('createRule', async (request: any) => {
    return translator.withLanguage(request._language, async () => {
        const result = await createRuleController.execute(request.data);
        if (result.status >= 400) {
            return request.reject(result.errorData);
        }
        return result.data;
    });
});
```

## Convenções de Arquivo

- **Nomes de arquivo**: kebab-case (`rule-repository.ts`)
- **Nomes de classe**: PascalCase (`RuleRepository`)
- **Modificadores de acesso**: sempre explícitos (`public`, `private`, `protected`)
- **Chaves obrigatórias**: todo bloco de controle (`if`, `for`, `while`) deve ter `{}`
- **Indentação**: 4 espaços, single quotes, ponto e vírgula

## Checklist de Implementação

Ao criar ou revisar código backend:

- [ ] Repositórios contêm zero lógica de negócio
- [ ] Nenhum repositório depende de outro repositório
- [ ] Todos os repositórios retornam domain models
- [ ] Domain models encapsulam todas as regras de negócio
- [ ] `validate()` dividido em métodos privados por responsabilidade
- [ ] Mensagens de erro são chaves i18n
- [ ] Use case apenas orquestra (fetch → validate → process → persist)
- [ ] Use cases retornam `Either<AbstractError, T>`
- [ ] Todos os tipos não-primitivos vivem na camada domain
- [ ] Valores default estão em use cases ou domain models, não repos
- [ ] Funções ≤ 30 linhas, linhas ≤ 180 caracteres
- [ ] Um repositório por entidade
- [ ] Cada dependência tem factory (use case + controller)
- [ ] Factories de controller exportam singleton
- [ ] CDS types para action params em `db/types/index.cds`
- [ ] Service extensions em `routes/index.cds`
- [ ] i18n atualizado nos arquivos `.properties`
- [ ] Stubs implementam interfaces (sem `as unknown as`)
- [ ] `curly: always` — sem ifs de uma linha

## Referência Completa

Skill `cap-clean-architecture` em `.cursor/skills/cap-clean-architecture/SKILL.md` tem o checklist completo e todas as regras de linting.
