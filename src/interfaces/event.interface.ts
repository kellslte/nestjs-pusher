export interface TriggerEventOptions {
    /**
     * Channel name or array of channel names
     */
    channel: string | string[];

    /**
     * Event name
     */
    event: string;

    /**
     * Event data (will be JSON stringified)
     */
    data: any;

    /**
     * Socket ID to exclude from receiving the event
     */
    socketId?: string;
}

export interface TriggerBatchEvent {
    /**
     * Channel name
     */
    channel: string;

    /**
     * Event name
     */
    name: string;

    /**
     * Event data (will be JSON stringified)
     */
    data: any;

    /**
     * Socket ID to exclude from receiving the event
     */
    socketId?: string;
}

export interface TriggerBatchEventsOptions {
    /**
     * Array of events to trigger
     */
    batch: TriggerBatchEvent[];
}

export interface TriggerResponse {
    /**
     * Event IDs (one per channel)
     */
    event_ids?: Record<string, string>;

    /**
     * Event ID (for single channel)
     */
    event_id?: string;
}

