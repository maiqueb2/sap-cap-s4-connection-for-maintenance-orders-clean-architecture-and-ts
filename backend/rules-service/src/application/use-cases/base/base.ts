import { AbstractError, ServerError } from '@/domain/errors';

export abstract class BaseUseCaseImpl {
    protected handleError(error: unknown): AbstractError {
        if (error instanceof AbstractError) {
            return error;
        }
        const err = error as Error;
        return new ServerError(err.stack, err.message);
    }
}
