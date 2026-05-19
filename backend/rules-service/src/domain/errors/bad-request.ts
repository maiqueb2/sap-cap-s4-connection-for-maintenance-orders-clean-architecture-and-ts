import { AbstractError } from './abstract-error';

export class BadRequestError extends AbstractError {
    public readonly code = 400;
    public readonly name = 'BadRequestError';
    constructor(message: string) { super(message); }
}
