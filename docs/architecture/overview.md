# MBRF Conecta — Visão Geral de Arquitetura

## O que é o MBRF Conecta

MBRF Conecta é uma aplicação SAP BTP que gerencia regras de negócio e conectividade entre sistemas da MBRF.
Construída com SAP CAP (Cloud Application Programming Model) e Clean Architecture.

## Módulos e Responsabilidades

| Módulo | Pasta | Responsabilidade |
|--------|-------|-----------------|
| Rules Service | `backend/rules-service/` | API de regras de negócio |
| Database Layer | `backend/db/` | CDS entities e tipos compartilhados |

## Diagrama de Componentes

```
Browser / Client
  │
  ▼
App Router (XSUAA auth)
  │
  └── /api/rules/*  → Rules Service (CAP + HANA)
```

## Stack Tecnológica

| Camada | Tecnologia |
|--------|-----------|
| Backend runtime | SAP CAP Node.js (TypeScript) |
| Banco de dados | SAP HANA Cloud |
| Testes | Vitest + stubs |
| Infraestrutura | SAP BTP Cloud Foundry |
| CI/CD | GitHub Actions + VAEES/git-flow-action |

## Princípios Arquiteturais

1. **Clean Architecture por camadas**: domain → application → infrastructure → presentation → main
2. **Domain Model rico**: construtores privados, `from()`, `validate()`, `toInsertObject()`
3. **Either pattern para erros**: use cases nunca lançam exceção diretamente
4. **Mensagens i18n**: nenhuma string de erro hardcoded
5. **Injeção de dependência via fábricas**: composition root em `main/factories/`

## Documentos Relacionados

- [Backend — Camadas e Padrões](./backend.md)
- [Glossário de Domínio](../domain-glossary.md)
- [Onboarding](../onboarding.md)
