# Entity Patterns — Detail

## Transactional Entities

### With `managed` aspect

`managed` from `@sap/cds/common` adds audit fields automatically: `createdAt`, `createdBy`, `modifiedAt`, `modifiedBy`.

Use on every entity that holds business data created/modified at runtime.

### Key strategies

**UUID key** — entity has no natural business key or is globally unique:

```cds
entity DataLoads: managed {
    key id: UUID;
        ...
}
```

**Natural key** — entity has a meaningful business identifier:

```cds
entity Tenants: managed {
    key id: String(20);
        name: String(200) not null;
        ...
}
```

**Composite key with tenant** — entity is scoped to a tenant:

```cds
entity Suppliers: managed {
    key tenant: Association to models.Tenants;
    key supplierId: String(18);
        ...
}
```

The `Association to Tenants` as part of the key creates a multi-tenant partition.

**Composite key with multiple associations** — child/junction entity:

```cds
entity PartNumberDescriptions: managed {
    key partNumber: Association to models.PartNumbers;
    key language: String(2);
        shortDescription: String(100);
        longDescription: LargeString;
}
```

### Field ordering convention

1. `key` fields (in order: tenant association first if present, then other keys)
2. Regular scalar fields (strings, booleans, integers, dates, decimals)
3. `Association to` fields last

### Common field patterns

| Pattern | Convention |
|---------|-----------|
| Soft delete | `isDeleted: Boolean default false` |
| Active flag | `isActive: Boolean default true` |
| Default language | `defaultLanguage: String(2) default 'PT'` |
| Timestamp | `startedAt: DateTime` / `completedAt: DateTime` |
| Counter | `totalRecords: Integer default 0` |
| Required field | `name: String(200) not null` |
| Required association | `erpType: Association to models.ErpTypes not null` |

### Primitives used

| CDS Type | Usage |
|----------|-------|
| `String(n)` | Text with max length |
| `LargeString` | Unbounded text (CLOBs) |
| `Integer` | 32-bit integer |
| `Integer64` | 64-bit integer (file sizes) |
| `Boolean` | Flags with `default true/false` |
| `Date` | Date only (no time) |
| `DateTime` | Date + time |
| `Decimal(p,s)` | Precise numbers (prices: `Decimal(15,4)`) |
| `UUID` | Auto-generated UUIDs |

## Code Lists

### Pattern

```cds
namespace db.models;

entity <PluralName> {
    key id: String(<length>) enum {
            VALUE_ONE = 'VALUE_ONE';
            VALUE_TWO = 'VALUE_TWO';
        };
        description: localized String(200);
}
```

### Rules

1. **No `managed`** — code lists are static, seeded by CSV, no audit needed
2. **No `using { db.models }`** — only needed when entity declares associations or compositions to other entities; code lists are self-contained
3. **Enum inline on key** — values defined directly in the `String` type
4. **Enum values** — UPPER_SNAKE_CASE, value matches name: `ERROR = 'ERROR'`
5. **`localized`** on description — enables i18n via `.texts.csv` files
6. **String length on key** — sized to fit longest enum value

### CSV seeding

Code lists are populated via CSV files in `db/data/`:

- `db.models-EntityName.csv` — main data (id rows)
- `db.models-EntityName.texts.csv` — translations (locale, id, description)

## Compositions

### When to use

Only when child entity has no meaning without the parent. The child's lifecycle is fully owned by the parent: creating, updating, or deleting the parent cascades to children.

### Pattern

**Parent side:**

```cds
entity ParentEntity: managed {
    key ...;
        ...
        children: Composition of many models.ChildEntity on children.parent = $self;
}
```

**Child side:**

```cds
entity ChildEntity: managed {
    key id: UUID;
        ...
        parent: Association to models.ParentEntity;
}
```

### Rules

1. Parent declares `Composition of many` with `on` clause pointing child's back-association to `$self`
2. Child declares plain `Association to` the parent (back-reference)
3. Both sides use `managed` if they are transactional
4. Prefer `Association to` by default; only use `Composition` when lifecycle coupling is required
