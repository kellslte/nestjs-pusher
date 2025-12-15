import { WebhookService } from '../../src/services/webhook.service';
import { HttpClient } from '../../src/http-client';
import { PusherModuleOptions } from '../../src/interfaces';
import { createHmac } from 'crypto';

describe('WebhookService', () => {
  let webhookService: WebhookService;
  let options: PusherModuleOptions;
  let httpClient: HttpClient;

  beforeEach(() => {
    options = {
      appId: 'test-app-id',
      key: 'test-key',
      secret: 'test-secret',
      cluster: 'us2',
    };
    httpClient = new HttpClient();
    webhookService = new WebhookService(options, httpClient);
  });

  it('should validate a valid webhook', () => {
    const body = JSON.stringify({
      time_ms: Date.now(),
      events: [],
    });

    const signature = createHmac('sha256', options.secret).update(body).digest('hex');

    const webhookRequest = {
      headers: {
        'content-type': 'application/json',
        'x-pusher-key': options.key,
        'x-pusher-signature': signature,
      },
      rawBody: body,
    };

    expect(webhookService.isValid(webhookRequest)).toBe(true);
  });

  it('should reject invalid webhook signature', () => {
    const body = JSON.stringify({
      time_ms: Date.now(),
      events: [],
    });

    const webhookRequest = {
      headers: {
        'content-type': 'application/json',
        'x-pusher-key': options.key,
        'x-pusher-signature': 'invalid-signature',
      },
      rawBody: body,
    };

    expect(webhookService.isValid(webhookRequest)).toBe(false);
  });

  it('should reject webhook with wrong content type', () => {
    const body = JSON.stringify({
      time_ms: Date.now(),
      events: [],
    });

    const signature = createHmac('sha256', options.secret).update(body).digest('hex');

    const webhookRequest = {
      headers: {
        'content-type': 'text/plain',
        'x-pusher-key': options.key,
        'x-pusher-signature': signature,
      },
      rawBody: body,
    };

    expect(webhookService.isValid(webhookRequest)).toBe(false);
  });

  it('should get webhook data', () => {
    const webhookData = {
      time_ms: 1234567890,
      events: [
        {
          name: 'channel_occupied',
          channel: 'test-channel',
        },
      ],
    };

    const body = JSON.stringify(webhookData);
    const signature = createHmac('sha256', options.secret).update(body).digest('hex');

    const webhookRequest = {
      headers: {
        'content-type': 'application/json',
        'x-pusher-key': options.key,
        'x-pusher-signature': signature,
      },
      rawBody: body,
    };

    const data = webhookService.getData(webhookRequest);
    expect(data.time_ms).toBe(webhookData.time_ms);
    expect(data.events).toEqual(webhookData.events);
  });

  it('should get webhook events', () => {
    const webhookData = {
      time_ms: 1234567890,
      events: [
        {
          name: 'channel_occupied',
          channel: 'test-channel',
        },
      ],
    };

    const body = JSON.stringify(webhookData);
    const signature = createHmac('sha256', options.secret).update(body).digest('hex');

    const webhookRequest = {
      headers: {
        'content-type': 'application/json',
        'x-pusher-key': options.key,
        'x-pusher-signature': signature,
      },
      rawBody: body,
    };

    const events = webhookService.getEvents(webhookRequest);
    expect(events).toEqual(webhookData.events);
  });

  it('should get webhook time', () => {
    const timeMs = 1234567890;
    const webhookData = {
      time_ms: timeMs,
      events: [],
    };

    const body = JSON.stringify(webhookData);
    const signature = createHmac('sha256', options.secret).update(body).digest('hex');

    const webhookRequest = {
      headers: {
        'content-type': 'application/json',
        'x-pusher-key': options.key,
        'x-pusher-signature': signature,
      },
      rawBody: body,
    };

    const time = webhookService.getTime(webhookRequest);
    expect(time.getTime()).toBe(timeMs);
  });
});

