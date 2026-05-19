# MBRF Conecta — AI Agent Guide

## O que é este projeto

MBRF Conecta é uma aplicação SAP BTP construída com SAP CAP (Cloud Application Programming Model) seguindo Clean Architecture.
O backend é um monorepo MTA composto por microsserviços CAP independentes.

## Estrutura do Repositório

```
mbrf-conecta/
  backend/                    # SAP CAP Node.js — monorepo MTA (Clean Architecture)
  docs/                       # Documentação viva: arquitetura, glossário, onboarding
  .cursor/
    rules/                    # Fonte de verdade de padrões — common + backend
    skills/                   # Skills de agente (ver tabela abaixo)
  .github/
    workflows/                # CI/CD (gitflow automático via git-flow-action)
    pull_request_template.md  # Template padrão de PR
```

## Leitura Obrigatória

| Área | Documento |
|------|-----------|
| Arquitetura geral | `docs/architecture/overview.md` |
| Backend (camadas CAP) | `docs/architecture/backend.md` |
| Glossário de domínio | `docs/domain-glossary.md` |
| Onboarding | `docs/onboarding.md` |
| Padrões de implementação CAP | `backend/AGENTS.md` |

## Skills Disponíveis

| Skill | Quando usar |
|-------|-------------|
| `cap-clean-architecture` | Criar ou refatorar código CAP backend |
| `cap-cds-entities` | Declarar entidades, tipos e enums CDS |
| `react-clean-architecture` | Criar componentes e stores React (frontend futuro) |
| `tlc-spec-driven` | Planejar e implementar features a partir de specs |
| `domain-analysis` | Analisar e modelar domínio de negócio |
| `the-fool` | Revisão crítica antes de commitar |
| `implementation-reviewer` | Avaliar implementação vs spec |
| `github-pr` | Abrir Pull Requests |
| `jira-subtasks` | Criar subtasks no Jira |
| `jira-story-refinement` | Refinar user stories |
| `jira-card-standardization` | Padronizar cards Jira |
| `caveman` | Debug e investigação de problemas |

## Fluxo Gitflow

```
main ← quality ← development ← feature/* / bugfix/*
```

- PRs abertos para `quality` passam por revisão manual
- Aprovação de PR dispara o `git-flow-action`: merge automático para `main`
- Convenção de commits: `type(scope): description` (git-commit-msg-linter ativo)
