export interface WebhookRequest {
    /**
     * Request headers (lowercase keys)
     */
    headers: Record<string, string>;

    /**
     * Raw request body as string
     */
    rawBody: string;
}

export interface WebhookEvent {
    /**
     * Event name (e.g., 'channel_occupied', 'member_added')
     */
    name: string;

    /**
     * Channel name
     */
    channel?: string;

    /**
     * Event type
     */
    event?: string;

    /**
     * Event data
     */
    data?: string;

    /**
     * Socket ID
     */
    socket_id?: string;

    /**
     * User ID (for presence channels)
     */
    user_id?: string;
}

export interface WebhookData {
    /**
     * Timestamp when webhook was sent (milliseconds)
     */
    time_ms: number;

    /**
     * Array of webhook events
     */
    events: WebhookEvent[];
}

export interface WebhookToken {
    /**
     * Pusher app key
     */
    key: string;

    /**
     * Pusher app secret
     */
    secret: string;
}

