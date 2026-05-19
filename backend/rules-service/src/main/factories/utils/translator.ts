import { ResourceManager } from '@sap/textbundle';
import { AsyncLocalStorage } from 'async_hooks';

import { TranslatorImpl } from '@/infrastructure/translator/translator';

export const makeTranslator = () => {
    const resourceManager = new ResourceManager('../../../infrastructure/i18n/i18n');
    return new TranslatorImpl(resourceManager, new AsyncLocalStorage());
};

export const translator = makeTranslator();
