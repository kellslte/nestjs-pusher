export interface UserData {
    /**
     * Unique user ID (required)
     */
    id: string;

    /**
     * User name
     */
    name?: string;

    /**
     * User image URL
     */
    image?: string;

    /**
     * Additional user info
     */
    [key: string]: any;
}

export interface ChannelData {
    /**
     * User ID (required for presence channels)
     */
    user_id: string;

    /**
     * User info object (optional for presence channels)
     */
    user_info?: Record<string, any>;
}

export interface AuthResponse {
    /**
     * Authentication string
     */
    auth: string;

    /**
     * Channel data (for presence channels)
     */
    channel_data?: string;
}

export interface AuthorizeChannelOptions {
    /**
     * Socket ID
     */
    socketId: string;

    /**
     * Channel name
     */
    channel: string;

    /**
     * Channel data (for presence channels)
     */
    channelData?: ChannelData;
}

