export interface Translator {
    translate(key: string | { text: string; args?: unknown }): string;
    withLanguage<T>(language: string, fn: () => T): T;
}
