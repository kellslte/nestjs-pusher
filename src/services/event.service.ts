import { createHmac } from 'crypto';
import { BaseService } from '../base.service';
import { PusherModuleOptions } from '../interfaces';
import { HttpClient } from '../http-client';
import { TriggerEventOptions, TriggerBatchEventsOptions, TriggerResponse } from '../interfaces';

export class EventService extends BaseService {
  constructor(options: PusherModuleOptions, httpClient: HttpClient) {
    super(options, httpClient);
  }

  /**
   * Trigger an event on one or more channels
   */
  async trigger(
    channel: string | string[],
    event: string,
    data: any,
    socketId?: string,
  ): Promise<TriggerResponse> {
    const channels = Array.isArray(channel) ? channel : [channel];

    // Check if any channel is encrypted
    const hasEncryptedChannel = channels.some((ch) => ch.startsWith('private-encrypted-'));

    if (hasEncryptedChannel) {
      // For encrypted channels, we need to encrypt the data
      const encryptedData = await this.encryptData(data, channels);
      return this.triggerEvent(channels, event, encryptedData, socketId);
    }

    return this.triggerEvent(channels, event, data, socketId);
  }

  /**
   * Trigger multiple events in a batch
   */
  async triggerBatch(options: TriggerBatchEventsOptions): Promise<TriggerResponse> {
    const batch = options.batch.map((event) => ({
      name: event.name,
      channel: event.channel,
      data: event.data,
      socket_id: event.socketId,
    }));

    // Check if any event is for an encrypted channel
    const hasEncryptedChannel = batch.some((event) =>
      event.channel.startsWith('private-encrypted-'),
    );

    if (hasEncryptedChannel) {
      // Encrypt data for encrypted channels
      const encryptedBatch = await Promise.all(
        batch.map(async (event) => {
          if (event.channel.startsWith('private-encrypted-')) {
            const encryptedData = await this.encryptData(event.data, [event.channel]);
            return {
              ...event,
              data: encryptedData,
            };
          }
          return event;
        }),
      );

      return this.triggerBatchEvents(encryptedBatch);
    }

    return this.triggerBatchEvents(batch);
  }

  private async triggerEvent(
    channels: string[],
    event: string,
    data: any,
    socketId?: string,
  ): Promise<TriggerResponse> {
    const body: any = {
      name: event,
      channels,
      data: typeof data === 'string' ? data : JSON.stringify(data),
    };

    if (socketId) {
      body.socket_id = socketId;
    }

    const url = this.buildPostUrl('/events', body);
    const response = await this.httpClient.request(
      {
        method: 'POST',
        url,
        headers: this.getHeaders(),
        body,
        timeout: this.options.timeout || 30000,
      },
      this.getRetryOptions(),
    );

    return response.data;
  }

  private async triggerBatchEvents(batch: any[]): Promise<TriggerResponse> {
    const body = {
      batch,
    };

    const url = this.buildPostUrl('/batch_events', body);
    const response = await this.httpClient.request(
      {
        method: 'POST',
        url,
        headers: this.getHeaders(),
        body,
        timeout: this.options.timeout || 30000,
      },
      this.getRetryOptions(),
    );

    return response.data;
  }

  private async encryptData(data: any, channels: string[]): Promise<string> {
    if (!this.options.encryptionMasterKeyBase64) {
      throw new Error(
        'encryptionMasterKeyBase64 is required for private-encrypted-* channels. Please provide it in PusherModuleOptions.',
      );
    }

    try {
      // Try to use tweetnacl if available
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const nacl = require('tweetnacl');
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const naclUtil = require('tweetnacl-util');

      // Decode the master key
      const masterKey = naclUtil.decodeBase64(this.options.encryptionMasterKeyBase64);

      // Generate a random nonce
      const nonce = nacl.randomBytes(24);

      // Convert data to string if needed
      const dataString = typeof data === 'string' ? data : JSON.stringify(data);
      const dataBytes = naclUtil.decodeUTF8(dataString);

      // Encrypt the data
      const encrypted = nacl.secretbox(dataBytes, nonce, masterKey);

      // Combine nonce and encrypted data
      const combined = new Uint8Array(nonce.length + encrypted.length);
      combined.set(nonce);
      combined.set(encrypted, nonce.length);

      // Return as base64
      return naclUtil.encodeBase64(combined);
    } catch (error) {
      if (error.code === 'MODULE_NOT_FOUND') {
        throw new Error(
          'tweetnacl and tweetnacl-util are required for end-to-end encryption. Please install them: npm install tweetnacl tweetnacl-util',
        );
      }
      throw error;
    }
  }
}

