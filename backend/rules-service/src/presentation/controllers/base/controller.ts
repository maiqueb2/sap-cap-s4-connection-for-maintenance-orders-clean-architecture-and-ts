import { Request } from '@sap/cds';

export abstract class BaseController {
    protected success<T>(data: T): BaseController.Response {
        return { status: 200, data };
    }

    protected created<T>(data: T): BaseController.Response {
        return { status: 201, data };
    }

    protected error(code: number, message: string): BaseController.Response {
        return { status: code, errorData: { code, message } };
    }
}

export namespace BaseController {
    export type Request = {
        body: Record<string, unknown>;
        params: Record<string, unknown>;
        query: Record<string, unknown>;
        user?: { id: string; attr?: Record<string, unknown> };
    };

    export type Response = {
        status: number;
        data?: unknown;
        errorData?: { code: number; message: string };
    };
}
