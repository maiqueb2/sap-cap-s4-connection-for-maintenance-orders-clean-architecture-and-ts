import { AbstractError } from './abstract-error';

export class NotFoundError extends AbstractError {
    public readonly code = 404;
    public readonly name = 'NotFoundError';
    constructor(message: string) { super(message); }
}
