export const PUSHER_MODULE_OPTIONS = 'PUSHER_MODULE_OPTIONS';

export const DEFAULT_PUSHER_API_BASE_URL = 'https://api.pusherapp.com';
export const DEFAULT_PUSHER_API_HOST = 'api.pusherapp.com';

export const DEFAULT_TIMEOUT = 30000;
export const DEFAULT_RETRIES = 3;
export const DEFAULT_RETRY_DELAY = 1000;
export const DEFAULT_MAX_RETRY_DELAY = 10000;

export const RETRYABLE_STATUS_CODES = [408, 429, 500, 502, 503, 504];
export const RETRYABLE_ERROR_MESSAGES = [
    'timeout',
    'network',
    'connection',
    'server error',
    'gateway',
    'service unavailable',
];

export const PUSHER_API_VERSION = '1.0';

