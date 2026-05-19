---
name: github-pr
description: >-
  Cria Pull Requests no GitHub para os repositórios backend e frontend do
  projeto MRO. Use quando o usuário pedir para abrir PR, criar pull request,
  ou enviar código para revisão. Cobre convenções de branch, template de PR,
  e fluxo de push + criação via gh CLI.
---

# Criar Pull Requests — MRO

## Repositórios

| Repo | Diretório local | Remote |
|------|-----------------|--------|
| Backend | `backend/` | `VAEES/numen-mro-backend` |
| Frontend | `frontend/` | `VAEES/numen-mro-frontend` |

Cada repositório é um git repo independente dentro do monorepo local.

## Branch Base

A branch de destino padrão é `quality`. Somente usar `main` se o usuário solicitar explicitamente.

## Convenção de Branch

```
feature/<slug>       # Nova funcionalidade
fix/<slug>           # Correção de bug
refactor/<slug>      # Refatoração
```

O slug usa kebab-case: `feature/cuka-customer-erp-inactivation`.

## Workflow

### 1. Verificar estado do código

Para cada repo que teve alterações, executar em paralelo:

```bash
# No diretório do repo (backend/ ou frontend/)
git status
git diff --stat quality...HEAD
git log --oneline quality...HEAD
```

Confirmar que:
- Não há arquivos não commitados que deveriam estar no commit
- Não há arquivos sensíveis (.env, credentials)
- Os testes estão passando

### 2. Push da branch

```bash
git push -u origin HEAD
```

### 3. Criar a PR com gh CLI

Usar template HEREDOC para formatar o body corretamente.

#### Frontend (segue template `.github/pull_request_template.md`)

```bash
gh pr create --draft --base quality --title "<título>" --body "$(cat <<'EOF'
## Descrição

<descrição concisa do que a PR faz>

## Tipo de mudança

- [x] Nova feature

## Ticket

- [x] [VPMC-XXX](https://b2rise.atlassian.net/browse/VPMC-XXX)

## Como testar

1. Executar `npm run dev`
2. <passos específicos>

## Checklist

- [x] Código segue os padrões do projeto
- [x] Testes adicionados ou atualizados
- [x] Sem `console.log` / código de debug
- [x] PR com escopo reduzido e fácil de revisar

EOF
)"
```

#### Backend (formato mais livre)

```bash
gh pr create --draft --base quality --title "<título>" --body "$(cat <<'EOF'
## Overview

<descrição do que foi implementado>

## Ticket

[VPMC-XXX](https://b2rise.atlassian.net/browse/VPMC-XXX)

## Alterações

- <lista de alterações principais>

## Como testar

1. `cds watch`
2. <passos específicos>

EOF
)"
```

### 4. Retornar URLs

Após criar, informar as URLs das PRs:

```
✓ Backend: https://github.com/VAEES/numen-mro-backend/pull/XX
✓ Frontend: https://github.com/VAEES/numen-mro-frontend/pull/XX
```

## Regras

- PRs são criadas em **draft** por padrão (`--draft`)
- O título da PR deve ser descritivo e em português
- O campo `Ticket` deve referenciar o card JIRA principal (não subtasks)
- Marcar `[x]` no tipo de mudança correto
- Se só um repo teve alterações, criar PR apenas para ele
- Nunca fazer `git push --force` sem confirmação explícita do usuário
