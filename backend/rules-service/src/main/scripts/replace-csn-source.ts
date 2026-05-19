import * as fs from 'fs';
import * as path from 'path';

const filePath = path.join(process.cwd(), 'srv', 'csn.json');

interface JsonData {
    definitions: {
        [key: string]: {
            '@source': string;
        };
    };
}

function updateSourceInJsonSync(): void {
    try {
        const data: string = fs.readFileSync(filePath, 'utf8');
        const jsonData: JsonData = JSON.parse(data);
        const svcName = 'RulesService';
        if (jsonData.definitions[svcName]?.['@source'] === 'rules-service/src/main/routes/index.cds') {
            jsonData.definitions[svcName]['@source'] = 'srv/src/main/routes/index.cds';
        }
        const updatedJson: string = JSON.stringify(jsonData, null, 2);
        fs.writeFileSync(filePath, updatedJson, 'utf8');
    } catch {
        // Ignore errors - file may not exist yet
    }
}

updateSourceInJsonSync();
