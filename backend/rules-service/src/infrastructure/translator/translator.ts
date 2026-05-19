import { ResourceManager } from '@sap/textbundle';
import { AsyncLocalStorage } from 'async_hooks';

import { Translator } from '@/domain/utils/translator';

export class TranslatorImpl implements Translator {
    constructor(
        private readonly resourceManager: ResourceManager,
        private readonly asyncLocalStorage: AsyncLocalStorage<{ language: string }>
    ) {}

    public withLanguage<T>(language: string, fn: () => T): T {
        return this.asyncLocalStorage.run({ language }, fn);
    }

    public translate(params: string | { text: string; args?: unknown }): string {
        const text = typeof params === 'string' ? params : params.text;
        const args = typeof params === 'string' ? undefined : params.args;

        const language = this.getCurrentLanguage();
        const translatedLanguage = this.getTranslateLanguage(language);
        const bundle = this.resourceManager.getTextBundle(translatedLanguage);
        return bundle.getText(text, args as string[]) || text;
    }

    private getCurrentLanguage(): string {
        const context = this.asyncLocalStorage.getStore();
        return context?.language || 'en';
    }

    private getTranslateLanguage(language: string): string {
        if (language === 'pt' || language === 'pt-BR') {
            return 'pt-BR';
        }
        return 'en';
    }
}
