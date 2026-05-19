# MBRF Conecta — Arquitetura Backend (SAP CAP)

## Estrutura de Camadas

Cada microsserviço segue:

```
{service}/src/
  domain/
    errors/          # AbstractError, BadRequestError, NotFoundError, ServerError
    models/          # Domain models (Props, from(), validate(), toInsertObject())
    repositories/    # Interfaces de repositório
    use-cases/       # Interfaces de use case (Params, Result, namespace)
  application/
    use-cases/
      base/          # BaseUseCaseImpl — tratamento de erros compartilhado
      actions/       # Use cases de escrita (create, update, delete)
      functions/     # Use cases de leitura (read, list, search)
      entity-events/ # Handlers de eventos de entidade (before-create, before-update)
  infrastructure/
    persistence/     # Repositórios concretos (cds.ql)
    i18n/            # Internacionalização (Translator)
  presentation/
    controllers/     # BaseController — success() / error()
  main/
    config/          # Aliases de módulo, variáveis de ambiente
    factories/       # Fábricas de DI (use case + controller)
    routes/          # Definição de serviço CDS + handlers Express-like
    scripts/         # Scripts de build
```

## Database Layer (`backend/db/`)

```
db/
  models/            # CDS entities compartilhadas entre serviços
  types/             # CDS types para action params
```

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

    public toInsertObject(): RuleModel.Props {
        return { ...this.props };
    }
}
```

### Use Case (Either pattern)

```typescript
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

## Serviços

| Serviço | Porta local | Responsabilidade |
|---------|-------------|-----------------|
| `rules-service` | 4004 | API de regras de negócio |

## Regras e Linting

Ver `.cursor/rules/backend/` para todas as regras específicas de CAP.
Resumo: 4 espaços, single quotes, sem trailing comma, max 30 linhas/função, sem console.log.

## Referência Completa

Skill `cap-clean-architecture` em `.cursor/skills/cap-clean-architecture/SKILL.md` tem o checklist completo de implementação.
Ver também `backend/AGENTS.md` para checklist operacional e comandos.
