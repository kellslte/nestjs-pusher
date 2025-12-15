import { createHmac } from 'crypto';
import { BaseService } from '../base.service';
import { PusherModuleOptions } from '../interfaces';
import { HttpClient } from '../http-client';
import { UserData, ChannelData, AuthResponse, AuthorizeChannelOptions } from '../interfaces';

export class AuthService extends BaseService {
    constructor(options: PusherModuleOptions, httpClient: HttpClient) {
        super(options, httpClient);
    }

    /**
     * Authenticate a user for user authentication
     */
    authenticateUser(socketId: string, userData: UserData): AuthResponse {
        if (!userData.id || typeof userData.id !== 'string' || userData.id.trim().length === 0) {
            throw new Error('userData.id is required and must be a non-empty string');
        }

        // Create the string to sign
        const stringToSign = `${socketId}::user::${JSON.stringify(userData)}`;

        // Generate HMAC signature
        const signature = createHmac('sha256', this.options.secret)
            .update(stringToSign)
            .digest('hex');

        // Create auth string
        const auth = `${this.options.key}:${signature}`;

        return {
            auth,
        };
    }

    /**
     * Authorize a channel (private or presence)
     */
    authorizeChannel(
        socketId: string,
        channel: string,
        channelData?: ChannelData,
    ): AuthResponse {
        let stringToSign = `${socketId}:${channel}`;

        // For presence channels, include channel_data
        if (channel.startsWith('presence-') && channelData) {
            const channelDataString = JSON.stringify(channelData);
            stringToSign += `:${channelDataString}`;
        }

        // Generate HMAC signature
        const signature = createHmac('sha256', this.options.secret)
            .update(stringToSign)
            .digest('hex');

        // Create auth string
        const auth = `${this.options.key}:${signature}`;

        const response: AuthResponse = { auth };

        // For presence channels, include channel_data in response
        if (channel.startsWith('presence-') && channelData) {
            response.channel_data = JSON.stringify(channelData);
        }

        return response;
    }

    /**
     * Terminate all connections for a user
     */
    async terminateUserConnections(userId: string): Promise<void> {
        const body = {
            user_id: userId,
        };

        const url = this.buildPostUrl('/users/terminate_connections', body);
        await this.httpClient.request(
            {
                method: 'POST',
                url,
                headers: this.getHeaders(),
                body,
                timeout: this.options.timeout || 30000,
            },
            this.getRetryOptions(),
        );
    }
}

