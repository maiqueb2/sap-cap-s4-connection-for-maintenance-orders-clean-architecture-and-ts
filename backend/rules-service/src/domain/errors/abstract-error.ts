export abstract class AbstractError extends Error {
    public abstract readonly code: number;
    public abstract readonly name: string;

    constructor(message: string) {
        super(message);
    }

    public toErrorDetails() {
        return { code: this.code, message: this.message, name: this.name };
    }
}
