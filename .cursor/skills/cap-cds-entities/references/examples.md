# Real Examples

All examples extracted from `backend/db/models/`.

## Code List — simple enum

`severities.cds`

```cds
namespace db.models;

entity Severities {
    key id: String(10) enum {
            ERROR = 'ERROR';
            WARNING = 'WARNING';
            INFO = 'INFO';
        };
        description: localized String(200);
}
```

## Code List — many values

`data-load-statuses.cds`

```cds
namespace db.models;

entity DataLoadStatuses {
    key id: String(30) enum {
            PENDING = 'PENDING';
            UPLOADING = 'UPLOADING';
            UPLOADED = 'UPLOADED';
            QUEUED = 'QUEUED';
            PARSING = 'PARSING';
            VALIDATING = 'VALIDATING';
            VALIDATED = 'VALIDATED';
            COMPLETED = 'COMPLETED';
            COMPLETED_WITH_ERRORS = 'COMPLETED_WITH_ERRORS';
            ERROR = 'ERROR';
            CANCELLED = 'CANCELLED';
        };
        description: localized String(200);
}
```

## Code List — countries (ISO codes)

`countries.cds`

```cds
namespace db.models;

entity Countries {
    key id: String(3) enum {
            BRA = 'BRA';
            USA = 'USA';
            DEU = 'DEU';
            GBR = 'GBR';
            FRA = 'FRA';
            ITA = 'ITA';
            ESP = 'ESP';
            PRT = 'PRT';
            ARG = 'ARG';
            CHL = 'CHL';
            COL = 'COL';
            MEX = 'MEX';
            CAN = 'CAN';
            JPN = 'JPN';
            CHN = 'CHN';
            IND = 'IND';
            AUS = 'AUS';
            ZAF = 'ZAF';
            KOR = 'KOR';
            SAU = 'SAU';
        };
        description: localized String(200);
}
```

## Transactional — natural key with specific import

`tenants.cds`

```cds
using { managed } from '@sap/cds/common';

using { db.models.Countries } from './countries';

namespace db.models;

entity Tenants: managed {
    key id: String(20);
        name: String(200) not null;
        shortName: String(50);
        defaultLanguage: String(2) default 'PT';
        timezone: String(50) default 'America/Sao_Paulo';
        fiscalId: String(50);
        contactName: String(200);
        contactEmail: String(200);
        contactPhone: String(50);
        contractStartDate: Date;
        contractEndDate: Date;
        notes: String(1000);
        isActive: Boolean default true;
        country: Association to Countries not null;
}
```

## Transactional — UUID key with many fields

`data-loads.cds`

```cds
using { managed } from '@sap/cds/common';

using { db.models } from '.';

namespace db.models;

entity DataLoads: managed {
    key id: UUID;
        type: String(50);
        fileName: String(200);
        fileFormat: String(10);
        fileSize: Integer64;
        fileStoragePath: String(500);
        fileHash: String(64);
        totalRecords: Integer default 0;
        validRecords: Integer default 0;
        errorRecords: Integer default 0;
        warningRecords: Integer default 0;
        processedRecords: Integer default 0;
        chunkSize: Integer default 10000;
        totalChunks: Integer default 0;
        completedChunks: Integer default 0;
        overwriteRecords: Boolean default false;
        language: String(2);
        userId: String(100);
        startedAt: DateTime;
        completedAt: DateTime;
        errorMessage: String(1000);
        retryCount: Integer default 0;
        expiresAt: DateTime;
        status: Association to models.DataLoadStatuses;
        tenant: Association to models.Tenants;
        supplier: Association to models.Suppliers;
        priceList: Association to models.PriceLists;
}
```

## Transactional — composite key (tenant-scoped)

`suppliers.cds`

```cds
using { managed } from '@sap/cds/common';

using { db.models } from '.';

namespace db.models;

entity Suppliers: managed {
    key tenant: Association to models.Tenants;
    key supplierId: String(18);
        supplierName: String(100);
        fiscalId: String(20);
        country: String(3);
        isDeleted: Boolean default false;
}
```

## Transactional — triple composite key

`contract-items.cds`

```cds
using { managed } from '@sap/cds/common';

using { db.models } from '.';

namespace db.models;

entity ContractItems: managed {
    key tenant: Association to models.Tenants;
    key contractId: String(10);
    key itemNumber: String(5);
        itemCategory: String(1);
        materialGroup: String(9);
}
```

## Transactional — Association as key (child entity)

`part-number-descriptions.cds`

```cds
using { managed } from '@sap/cds/common';

using { db.models } from '.';

namespace db.models;

entity PartNumberDescriptions: managed {
    key partNumber: Association to models.PartNumbers;
    key language: String(2);
        shortDescription: String(100);
        longDescription: LargeString;
}
```

## Composition — parent with child lifecycle

`tenant-erp-connections.cds` (parent)

```cds
using { managed } from '@sap/cds/common';

using { db.models } from '.';

namespace db.models;

entity TenantErpConnections: managed {
    key tenant: Association to models.Tenants;
    key erpSystemId: String(20);
        description: String(200) not null;
        isActive: Boolean default true;
        erpType: Association to models.ErpTypes not null;
        destinations: Composition of many models.TenantErpDestinations on destinations.tenantErpConnection = $self;
}
```

`tenant-erp-destinations.cds` (child)

```cds
using { managed } from '@sap/cds/common';

using { db.models } from '.';

namespace db.models;

entity TenantErpDestinations: managed {
    key id: UUID;
        description: String(200) not null;
        erpDestinationName: String(100) not null;
        erpDestinationEndpoint: String(500) not null;
        isActive: Boolean default true;
        tenantErpConnection: Association to models.TenantErpConnections;
}
```

## Barrel — index.cds

```cds
using from './tenants';
using from './countries';
using from './tenant-deactivation-reasons';
using from './erp-types';
using from './tenant-erp-connections';
using from './tenant-erp-destinations';
...
```

One `using from` per file. New entities appended at the end.
