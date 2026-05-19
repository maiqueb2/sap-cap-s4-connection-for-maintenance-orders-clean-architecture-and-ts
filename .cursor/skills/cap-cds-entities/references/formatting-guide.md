# Formatting Guide

## File structure

Every `.cds` file in `db/models/` follows this order:

```
1. using { ... } from '@sap/cds/common';     ← external imports (if needed)
2.                                             ← blank line
3. using { db.models } from '.';              ← internal imports (if needed)
4.                                             ← blank line
5. namespace db.models;                        ← namespace declaration
6.                                             ← blank line
7. entity EntityName: managed {                ← entity definition
8.     ...
9. }
10.                                            ← file ends with newline
```

**Import rules:**
- Skip `using { managed }` if entity does not extend `managed`
- Skip `using { db.models } from '.'` if entity has **no associations or compositions** to other entities — this import exists solely to reference `models.EntityName` in association/composition declarations
- Code lists typically skip both (no `managed`, no associations)

## Indentation

| Element | Spaces | Level |
|---------|--------|-------|
| Entity body (fields with `key`) | 4 | 1 |
| Entity body (fields without `key`) | 8 | 2 (aligned with key fields) |
| Enum values inside `key` | 12 | 3 |

The 8-space indent for non-key fields is a visual alignment: `key ` (4 chars) + field name starts at position 8, so non-key fields pad to the same column.

### CRITICAL: No column alignment

**Always use exactly one space** between field name, colon, and type. Do NOT pad spaces to align colons or types across fields.

```cds
// WRONG — padded colons to align columns
entity Example: managed {
    key order:   Association to models.Orders;
    key id:      String(36);
        value:   Decimal(15, 4);
        product: Association to models.Products;
}

// WRONG — 8 spaces for key fields (should be 4)
entity Example: managed {
        key id: UUID;
            name: String(100);
}

// CORRECT — single space after colon, 4 spaces for key, 8 for non-key
entity Example: managed {
    key order: Association to models.Orders;
    key id: String(36);
        value: Decimal(15, 4);
        product: Association to models.Products;
}
```

### Example

```cds
entity Example: managed {
    key tenant: Association to models.Tenants;
    key id: String(36);
        name: String(100) not null;
        isActive: Boolean default true;
        status: Association to models.Foo;
}
```

### Enum indentation

```cds
entity StatusCodes {
    key id: String(20) enum {
            ACTIVE = 'ACTIVE';
            INACTIVE = 'INACTIVE';
        };
        description: localized String(200);
}
```

## Import ordering

1. **External** imports first (`@sap/cds/common`)
2. Blank line
3. **Internal** imports (`db.models` from `.` or specific entity from `./file`)
4. Blank line
5. `namespace` declaration

### Import styles

**Generic barrel import** (most common):

```cds
using { db.models } from '.';
```

Then reference entities as `models.EntityName`.

**Specific entity import** (when only one entity is needed):

```cds
using { db.models.Countries } from './countries';
```

Then reference directly as `Countries`.

## Field declaration

```
<key?> <name>: <Type>(<size>)? <constraints>? <default>?;
```

### Constraints

| Constraint | Syntax |
|-----------|--------|
| Not null | `String(200) not null` |
| Default value | `Boolean default false` |
| Default string | `String(2) default 'PT'` |
| Enum | `String(30) enum { ... }` |
| Localized | `localized String(200)` |

### Association declaration

```cds
fieldName: Association to models.TargetEntity;
fieldName: Association to models.TargetEntity not null;
```

### Composition declaration

```cds
children: Composition of many models.ChildEntity on children.parentField = $self;
```

## Barrel file (index.cds)

```cds
using from './entity-file-a';
using from './entity-file-b';
```

One `using from` per entity file. Add new entries at the end.

## Semicolons

Every field declaration, enum value, and `using` statement ends with `;`. No trailing commas.
