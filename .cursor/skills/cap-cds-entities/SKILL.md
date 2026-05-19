---
name: cap-cds-entities
description: >-
  Guide for declaring CDS entities in SAP CAP projects following established
  conventions. Covers transactional entities, code lists, associations,
  compositions, naming conventions, and formatting patterns.
  Use when creating new CDS entities, adding fields to existing entities,
  declaring associations or compositions, or reviewing CDS model structure.
  Do NOT use for CDS service definitions, UI annotations, OData projections,
  or CDS type declarations (db.types).
metadata:
  author: numen
  version: 1.0.0
---

# CAP CDS Entities

Conventions and patterns for declaring CDS entities in `db/models/`.

## Entity Types

| Type | Purpose | `managed` | Key pattern | `localized` |
|------|---------|-----------|-------------|-------------|
| **Transactional** | Business data that grows with usage | Yes | `UUID`, `String(n)`, or composite (Association + field) | No |
| **Code list** | Static reference/enum data, seeded via CSV | No | `String(n) enum { ... }` | Yes (`description`) |

**Decision rule:** data changes at runtime → transactional. Data ships with the app → code list.

## Naming

All entity names, field names, and enum values **must be in English**.

| Element | Convention | Example |
|---------|-----------|---------|
| File | kebab-case, **one entity per file** | `price-lists.cds` |
| Entity | PascalCase plural, English | `PriceLists` |
| Field | camelCase, English | `supplierPartNumber` |
| FK in types | suffix `_id` | `country_id` |
| Namespace | `db.models` | — |
| Barrel | `index.cds` with `using from './file'` | — |

## Structure Rules

### Transactional entity

```cds
using { managed } from '@sap/cds/common';

using { db.models } from '.';

namespace db.models;

entity EntityName: managed {
    key tenant: Association to models.Tenants;
    key id: String(36);
        fieldA: String(100);
        fieldB: Boolean default false;
        status: Association to models.SomeStatus;
}
```

1. `using { managed }` only if entity extends `managed`
2. `using { db.models } from '.'` **only if** entity has associations or compositions to other entities — omit when entity is self-contained (e.g. code lists)
3. Externals first, then internals, blank line between groups
4. `namespace db.models;` after usings, blank line before
5. `key` fields first, then regular fields, then associations last
4. `key` fields: 4 spaces indent. Non-key fields: 8 spaces indent
5. **Single space** after `:` — do NOT pad/align colons or types across fields
6. File ends with newline

### Code list

```cds
namespace db.models;

entity StatusName {
    key id: String(30) enum {
            VALUE_A = 'VALUE_A';
            VALUE_B = 'VALUE_B';
        };
        description: localized String(200);
}
```

1. No `managed`, no external `using`
2. Enum values at 12 spaces (3 levels), one per line, terminated with `;`
3. Always has `description: localized String(...)` for i18n

## Associations vs Compositions

| | Association | Composition |
|-|-------------|-------------|
| Lifecycle | Independent | Child dies with parent |
| Delete | FK only | Cascade |
| Syntax | `Association to Entity` | `Composition of many Entity on ...` |
| Rule | "Child lives alone?" → Yes | "Child lives alone?" → No |

Composition child must declare back-association to parent.

## Key Patterns

| Pattern | When | Example |
|---------|------|---------|
| `UUID` | Standalone entity | `key id: UUID` |
| `String(n)` | Natural business key | `key id: String(20)` |
| Composite: Association + field | Tenant-scoped entity | `key tenant: Association to Tenants` + `key id: String(36)` |
| Composite: Association + Association | Junction / child | `key partNumber: Association to PartNumbers` + `key language: String(2)` |
| `String(n) enum { ... }` | Code list | `key id: String(30) enum { ... }` |

## Barrel (index.cds)

Every new entity must be registered in `models/index.cds`:

```cds
using from './new-entity';
```

Entries are listed in order of addition (no alphabetical sorting enforced).

## References

- [Entity patterns in detail](references/entity-patterns.md)
- [Formatting guide](references/formatting-guide.md)
- [Real examples from the codebase](references/examples.md)
