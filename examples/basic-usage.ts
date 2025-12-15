import { PusherModule } from '@scwar/nestjs-pusher';
import { Module } from '@nestjs/common';

// Example 1: Basic Module Configuration
@Module({
  imports: [
    PusherModule.forRoot({
      appId: 'your-app-id',
      key: 'your-pusher-key',
      secret: 'your-pusher-secret',
      cluster: 'us2',
      timeout: 30000,
      retries: 3,
      retryDelay: 1000,
      maxRetryDelay: 10000,
    }),
  ],
})
export class BasicPusherModule {}

// Example 2: Async Module Configuration
@Module({
  imports: [
    PusherModule.forRootAsync({
      useFactory: () => ({
        appId: process.env.PUSHER_APP_ID,
        key: process.env.PUSHER_KEY,
        secret: process.env.PUSHER_SECRET,
        cluster: process.env.PUSHER_CLUSTER || 'us2',
        timeout: parseInt(process.env.PUSHER_TIMEOUT) || 30000,
        retries: parseInt(process.env.PUSHER_RETRIES) || 3,
      }),
    }),
  ],
})
export class AsyncPusherModule {}

// Example 3: Service Usage - Event Triggering
import { PusherService } from '@scwar/nestjs-pusher';
import { Injectable } from '@nestjs/common';

@Injectable()
export class NotificationService {
  constructor(private readonly pusherService: PusherService) {}

  // Trigger a single event
  async sendNotification(channel: string, event: string, data: any) {
    try {
      const response = await this.pusherService.event.trigger(channel, event, data);
      return {
        success: true,
        eventIds: response.event_ids || response.event_id,
      };
    } catch (error) {
      console.error('Failed to send notification:', error);
      throw error;
    }
  }

  // Trigger event on multiple channels
  async broadcastNotification(channels: string[], event: string, data: any) {
    try {
      const response = await this.pusherService.event.trigger(channels, event, data);
      return {
        success: true,
        eventIds: response.event_ids,
      };
    } catch (error) {
      console.error('Failed to broadcast notification:', error);
      throw error;
    }
  }

  // Trigger batch events
  async sendBatchNotifications(events: Array<{ channel: string; event: string; data: any }>) {
    try {
      const batch = events.map((e) => ({
        channel: e.channel,
        name: e.event,
        data: e.data,
      }));

      const response = await this.pusherService.event.triggerBatch({ batch });
      return {
        success: true,
        eventIds: response.event_ids,
      };
    } catch (error) {
      console.error('Failed to send batch notifications:', error);
      throw error;
    }
  }
}

// Example 4: Channel Queries
@Injectable()
export class ChannelService {
  constructor(private readonly pusherService: PusherService) {}

  // List all channels
  async getAllChannels() {
    try {
      const response = await this.pusherService.channel.getChannels();
      return {
        success: true,
        channels: response.channels,
      };
    } catch (error) {
      console.error('Failed to get channels:', error);
      throw error;
    }
  }

  // Get channel information
  async getChannelInfo(channelName: string) {
    try {
      const channelInfo = await this.pusherService.channel.getChannel(channelName, {
        attributes: 'user_count,subscription_count',
      });
      return {
        success: true,
        channelInfo,
      };
    } catch (error) {
      console.error('Failed to get channel info:', error);
      throw error;
    }
  }

  // Get users in presence channel
  async getChannelUsers(channelName: string) {
    try {
      const response = await this.pusherService.channel.getChannelUsers(channelName);
      return {
        success: true,
        users: response.users,
      };
    } catch (error) {
      console.error('Failed to get channel users:', error);
      throw error;
    }
  }
}

// Example 5: Authentication
@Injectable()
export class AuthService {
  constructor(private readonly pusherService: PusherService) {}

  // Authenticate user
  authenticateUser(socketId: string, userId: string, userName: string) {
    try {
      const auth = this.pusherService.auth.authenticateUser(socketId, {
        id: userId,
        name: userName,
      });
      return {
        success: true,
        auth: auth.auth,
      };
    } catch (error) {
      console.error('Failed to authenticate user:', error);
      throw error;
    }
  }

  // Authorize private channel
  authorizePrivateChannel(socketId: string, channelName: string) {
    try {
      const auth = this.pusherService.auth.authorizeChannel(socketId, channelName);
      return {
        success: true,
        auth: auth.auth,
      };
    } catch (error) {
      console.error('Failed to authorize channel:', error);
      throw error;
    }
  }

  // Authorize presence channel
  authorizePresenceChannel(
    socketId: string,
    channelName: string,
    userId: string,
    userInfo: Record<string, any>,
  ) {
    try {
      const auth = this.pusherService.auth.authorizeChannel(socketId, channelName, {
        user_id: userId,
        user_info: userInfo,
      });
      return {
        success: true,
        auth: auth.auth,
        channelData: auth.channel_data,
      };
    } catch (error) {
      console.error('Failed to authorize presence channel:', error);
      throw error;
    }
  }

  // Terminate user connections
  async terminateUser(userId: string) {
    try {
      await this.pusherService.auth.terminateUserConnections(userId);
      return {
        success: true,
      };
    } catch (error) {
      console.error('Failed to terminate user connections:', error);
      throw error;
    }
  }
}

// Example 6: Webhook Handling
import { Controller, Post, Req, Body } from '@nestjs/common';
import { Request } from 'express';

@Controller('webhooks')
export class WebhookController {
  constructor(private readonly pusherService: PusherService) {}

  @Post('pusher')
  async handleWebhook(@Req() req: Request, @Body() body: any) {
    // Note: You need to read the raw body for webhook validation
    // In Express, you might need to use body-parser with verify option
    const webhookRequest = {
      headers: {
        'content-type': req.headers['content-type'] || '',
        'x-pusher-key': req.headers['x-pusher-key'] || '',
        'x-pusher-signature': req.headers['x-pusher-signature'] || '',
      },
      rawBody: JSON.stringify(body),
    };

    // Validate webhook
    if (!this.pusherService.webhook.isValid(webhookRequest)) {
      return {
        success: false,
        error: 'Invalid webhook signature',
      };
    }

    // Get webhook data
    const webhookData = this.pusherService.webhook.getData(webhookRequest);
    const events = this.pusherService.webhook.getEvents(webhookRequest);
    const timestamp = this.pusherService.webhook.getTime(webhookRequest);

    // Process events
    for (const event of events) {
      switch (event.name) {
        case 'channel_occupied':
          console.log(`Channel ${event.channel} is now occupied`);
          break;
        case 'channel_vacated':
          console.log(`Channel ${event.channel} is now vacated`);
          break;
        case 'member_added':
          console.log(`User ${event.user_id} joined channel ${event.channel}`);
          break;
        case 'member_removed':
          console.log(`User ${event.user_id} left channel ${event.channel}`);
          break;
        default:
          console.log(`Received event: ${event.name}`);
      }
    }

    return {
      success: true,
      eventsProcessed: events.length,
      timestamp,
    };
  }
}

// Example 7: End-to-End Encryption
@Injectable()
export class EncryptedNotificationService {
  constructor(private readonly pusherService: PusherService) {}

  // Send encrypted notification
  async sendEncryptedNotification(data: any) {
    try {
      // Data will be automatically encrypted for private-encrypted-* channels
      const response = await this.pusherService.event.trigger(
        'private-encrypted-channel',
        'encrypted-event',
        data,
      );
      return {
        success: true,
        eventId: response.event_id,
      };
    } catch (error) {
      console.error('Failed to send encrypted notification:', error);
      throw error;
    }
  }
}

// Example 8: Using REST API Signatures
@Injectable()
export class CustomApiService {
  constructor(private readonly pusherService: PusherService) {}

  // Generate signed query string for custom API requests
  generateSignedQueryString() {
    const queryString = this.pusherService.createSignedQueryString({
      method: 'GET',
      path: '/apps/123/channels',
      params: {
        filter_by_prefix: 'presence-',
        attributes: 'user_count',
      },
    });

    return queryString;
  }
}

