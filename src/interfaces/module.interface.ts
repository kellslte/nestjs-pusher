export interface PusherModuleOptions {
    /**
     * Your Pusher app ID
     */
    appId: string;

    /**
     * Your Pusher key
     */
    key: string;

    /**
     * Your Pusher secret
     */
    secret: string;

    /**
     * Your Pusher cluster (e.g., 'us2', 'eu', 'ap1')
     * @default 'us2'
     */
    cluster?: string;

    /**
     * Encryption master key for end-to-end encryption (base64 encoded)
     * Required for private-encrypted-* channels
     */
    encryptionMasterKeyBase64?: string;

    /**
     * Pusher API base URL
     * @default 'https://api.pusherapp.com'
     */
    baseUrl?: string;

    /**
     * Request timeout in milliseconds
     * @default 30000
     */
    timeout?: number;

    /**
     * Number of retry attempts for failed requests
     * @default 3
     */
    retries?: number;

    /**
     * Initial delay between retries in milliseconds
     * @default 1000
     */
    retryDelay?: number;

    /**
     * Maximum delay between retries in milliseconds
     * @default 10000
     */
    maxRetryDelay?: number;

    /**
     * Use TLS/SSL for API requests
     * @default true
     */
    useTLS?: boolean;
}

export interface PusherModuleAsyncOptions {
    /**
     * Import existing providers
     */
    imports?: any[];

    /**
     * Provider that returns PusherModuleOptions
     */
    useFactory?: (...args: any[]) => Promise<PusherModuleOptions> | PusherModuleOptions;

    /**
     * Dependencies to inject into the factory
     */
    inject?: any[];
}

