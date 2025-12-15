export interface ChannelInfo {
    /**
     * Number of users subscribed to the channel
     */
    user_count?: number;

    /**
     * Number of subscriptions (may be different from user_count for presence channels)
     */
    subscription_count?: number;

    /**
     * Occupied status
     */
    occupied?: boolean;
}

export interface ChannelsListResponse {
    /**
     * Map of channel names to channel info
     */
    channels: Record<string, ChannelInfo>;
}

export interface ChannelUser {
    /**
     * User ID
     */
    id: string;

    /**
     * User info (for presence channels)
     */
    info?: Record<string, any>;
}

export interface ChannelUsersResponse {
    /**
     * Array of users in the presence channel
     */
    users: ChannelUser[];
}

export interface ChannelQueryParams {
    /**
     * Filter channels by prefix
     */
    filter_by_prefix?: string;

    /**
     * Comma-separated list of attributes to include
     * Options: user_count, subscription_count
     */
    attributes?: string;
}

