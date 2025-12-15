export class PusherError extends Error {
    public readonly status: number;
    public readonly code: string;
    public readonly data: any;

    constructor(message: string, status: number, code: string, data?: any) {
        super(message);
        this.name = 'PusherError';
        this.status = status;
        this.code = code;
        this.data = data;

        // Maintains proper stack trace for where our error was thrown (only available on V8)
        if ((Error as any).captureStackTrace) {
            (Error as any).captureStackTrace(this, PusherError);
        }
    }

    static fromResponse(response: any): PusherError {
        const message = response.message || 'Pusher API error';
        const status = response.status || 500;
        const code = response.code || 'UNKNOWN_ERROR';
        const data = response.data || response;

        return new PusherError(message, status, code, data);
    }

    static fromHttpError(status: number, message: string, data?: any): PusherError {
        const code = this.getErrorCode(status);
        return new PusherError(message, status, code, data);
    }

    private static getErrorCode(status: number): string {
        switch (status) {
            case 400:
                return 'BAD_REQUEST';
            case 401:
                return 'UNAUTHORIZED';
            case 403:
                return 'FORBIDDEN';
            case 404:
                return 'NOT_FOUND';
            case 409:
                return 'CONFLICT';
            case 422:
                return 'VALIDATION_ERROR';
            case 429:
                return 'RATE_LIMIT_EXCEEDED';
            case 500:
                return 'INTERNAL_SERVER_ERROR';
            case 502:
                return 'BAD_GATEWAY';
            case 503:
                return 'SERVICE_UNAVAILABLE';
            case 504:
                return 'GATEWAY_TIMEOUT';
            default:
                return 'UNKNOWN_ERROR';
        }
    }

    toJSON() {
        return {
            name: this.name,
            message: this.message,
            status: this.status,
            code: this.code,
            data: this.data,
            stack: this.stack,
        };
    }
}

