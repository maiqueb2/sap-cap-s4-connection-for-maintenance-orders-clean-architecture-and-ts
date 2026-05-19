import { AbstractError } from './abstract-error';

export class ServerError extends AbstractError {
    public readonly code = 500;
    public readonly name = 'ServerError';
    constructor(public readonly stack: string | undefined, message: string) { super(message); }
}
