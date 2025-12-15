import { createHmac } from 'crypto';
import { BaseService } from '../base.service';
import { PusherModuleOptions } from '../interfaces';
import { HttpClient } from '../http-client';
import {
  WebhookRequest,
  WebhookData,
  WebhookEvent,
  WebhookToken,
} from '../interfaces';
import { PusherError } from '../errors/pusher.error';

export class WebhookService extends BaseService {
  constructor(options: PusherModuleOptions, httpClient: HttpClient) {
    super(options, httpClient);
  }

  /**
   * Validate a webhook request
   */
  isValid(webhookRequest: WebhookRequest, additionalTokens?: WebhookToken[]): boolean {
    // Check content type
    const contentType = webhookRequest.headers['content-type'];
    if (!contentType || !contentType.includes('application/json')) {
      return false;
    }

    // Extract headers
    const pusherKey = webhookRequest.headers['x-pusher-key'];
    const pusherSignature = webhookRequest.headers['x-pusher-signature'];

    if (!pusherKey || !pusherSignature) {
      return false;
    }

    // Check if key matches
    if (pusherKey !== this.options.key) {
      // Check additional tokens if provided
      if (additionalTokens && additionalTokens.length > 0) {
        const matchingToken = additionalTokens.find((token) => token.key === pusherKey);
        if (!matchingToken) {
          return false;
        }
        return this.validateSignature(webhookRequest.rawBody, pusherSignature, matchingToken.secret);
      }
      return false;
    }

    // Validate signature
    return this.validateSignature(webhookRequest.rawBody, pusherSignature, this.options.secret);
  }

  /**
   * Get parsed webhook data
   */
  getData(webhookRequest: WebhookRequest): WebhookData {
    if (!this.isValid(webhookRequest)) {
      throw new PusherError('Invalid webhook', 401, 'INVALID_WEBHOOK');
    }

    try {
      return JSON.parse(webhookRequest.rawBody) as WebhookData;
    } catch (error) {
      throw new PusherError('Invalid webhook body', 400, 'INVALID_WEBHOOK_BODY', error);
    }
  }

  /**
   * Get events from webhook
   */
  getEvents(webhookRequest: WebhookRequest): WebhookEvent[] {
    const data = this.getData(webhookRequest);
    return data.events || [];
  }

  /**
   * Get timestamp from webhook
   */
  getTime(webhookRequest: WebhookRequest): Date {
    const data = this.getData(webhookRequest);
    return new Date(data.time_ms);
  }

  private validateSignature(body: string, signature: string, secret: string): boolean {
    try {
      // Compute HMAC-SHA256 of the body
      const computedSignature = createHmac('sha256', secret)
        .update(body)
        .digest('hex');

      // Compare signatures (constant-time comparison)
      return this.constantTimeEquals(computedSignature, signature);
    } catch (error) {
      return false;
    }
  }

  private constantTimeEquals(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }

    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return result === 0;
  }
}

