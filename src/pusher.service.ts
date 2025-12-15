import { Injectable, Inject } from '@nestjs/common';
import { PUSHER_MODULE_OPTIONS } from './constants';
import { PusherModuleOptions } from './interfaces';
import { EventService } from './services/event.service';
import { ChannelService } from './services/channel.service';
import { AuthService } from './services/auth.service';
import { WebhookService } from './services/webhook.service';
import { HttpClient } from './http-client';
import { createHmac, createHash } from 'crypto';
import { PUSHER_API_VERSION } from './constants';

@Injectable()
export class PusherService {
  public readonly event: EventService;
  public readonly channel: ChannelService;
  public readonly auth: AuthService;
  public readonly webhook: WebhookService;

  private readonly httpClient: HttpClient;

  constructor(@Inject(PUSHER_MODULE_OPTIONS) private readonly options: PusherModuleOptions) {
    this.httpClient = new HttpClient();
    this.event = new EventService(this.options, this.httpClient);
    this.channel = new ChannelService(this.options, this.httpClient);
    this.auth = new AuthService(this.options, this.httpClient);
    this.webhook = new WebhookService(this.options, this.httpClient);
  }

  /**
   * Get the current configuration
   */
  getConfig(): PusherModuleOptions {
    return { ...this.options };
  }

  /**
   * Check if the service is properly configured
   */
  isConfigured(): boolean {
    return !!(this.options.appId && this.options.key && this.options.secret);
  }

  /**
   * Generate a signed query string for REST API requests
   */
  createSignedQueryString(options: {
    method: string;
    path: string;
    body?: string;
    params?: Record<string, any>;
  }): string {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const authVersion = PUSHER_API_VERSION;

    const queryParams: Record<string, string> = {
      auth_key: this.options.key,
      auth_timestamp: timestamp,
      auth_version: authVersion,
    };

    // Add body_md5 if there's a body
    if (options.body) {
      const bodyMd5 = createHash('md5').update(options.body).digest('hex');
      queryParams.body_md5 = bodyMd5;
    }

    // Add additional params (excluding auth params)
    if (options.params) {
      Object.entries(options.params).forEach(([key, value]) => {
        if (
          !['auth_key', 'auth_timestamp', 'auth_version', 'auth_signature', 'body_md5'].includes(
            key,
          )
        ) {
          queryParams[key] = String(value);
        }
      });
    }

    // Sort parameters and create query string
    const sortedKeys = Object.keys(queryParams).sort();
    const queryString = sortedKeys.map((key) => `${key}=${queryParams[key]}`).join('&');

    // Create signature
    const stringToSign = `${options.method}\n${options.path}\n${queryString}`;
    const signature = createHmac('sha256', this.options.secret)
      .update(stringToSign)
      .digest('hex');

    // Add signature to query params
    queryParams.auth_signature = signature;

    // Build final query string
    const finalSortedKeys = Object.keys(queryParams).sort();
    return finalSortedKeys.map((key) => `${key}=${queryParams[key]}`).join('&');
  }
}

