import { HttpClient } from '../src/http-client';
import { PusherError } from '../src/errors/pusher.error';

// Mock fetch
global.fetch = jest.fn();

describe('HttpClient', () => {
  let httpClient: HttpClient;

  beforeEach(() => {
    httpClient = new HttpClient();
    (global.fetch as jest.Mock).mockClear();
  });

  it('should make a successful GET request', async () => {
    const mockResponse = {
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers({ 'content-type': 'application/json' }),
      json: jest.fn().mockResolvedValue({ data: 'test' }),
    };

    (global.fetch as jest.Mock).mockResolvedValue(mockResponse);

    const result = await httpClient.request(
      {
        method: 'GET',
        url: 'https://api.example.com/test',
        headers: {},
      },
      {
        retries: 0,
        retryDelay: 1000,
        maxRetryDelay: 10000,
      },
    );

    expect(result.status).toBe(200);
    expect(result.data).toEqual({ data: 'test' });
  });

  it('should handle HTTP errors', async () => {
    const mockResponse = {
      ok: false,
      status: 404,
      statusText: 'Not Found',
      headers: new Headers({ 'content-type': 'application/json' }),
      json: jest.fn().mockResolvedValue({ message: 'Not found' }),
    };

    (global.fetch as jest.Mock).mockResolvedValue(mockResponse);

    await expect(
      httpClient.request(
        {
          method: 'GET',
          url: 'https://api.example.com/test',
          headers: {},
        },
        {
          retries: 0,
          retryDelay: 1000,
          maxRetryDelay: 10000,
        },
      ),
    ).rejects.toThrow(PusherError);
  });

  it('should retry on retryable errors', async () => {
    const mockResponse = {
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      headers: new Headers({ 'content-type': 'application/json' }),
      json: jest.fn().mockResolvedValue({ message: 'Server error' }),
    };

    (global.fetch as jest.Mock)
      .mockResolvedValueOnce(mockResponse)
      .mockResolvedValueOnce({
        ...mockResponse,
        ok: true,
        status: 200,
        json: jest.fn().mockResolvedValue({ data: 'success' }),
      });

    const result = await httpClient.request(
      {
        method: 'GET',
        url: 'https://api.example.com/test',
        headers: {},
      },
      {
        retries: 1,
        retryDelay: 10,
        maxRetryDelay: 10000,
      },
    );

    expect(result.status).toBe(200);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('should handle timeout errors', async () => {
    const controller = new AbortController();
    controller.abort();

    (global.fetch as jest.Mock).mockRejectedValue({ name: 'AbortError' });

    await expect(
      httpClient.request(
        {
          method: 'GET',
          url: 'https://api.example.com/test',
          headers: {},
          timeout: 1000,
        },
        {
          retries: 0,
          retryDelay: 1000,
          maxRetryDelay: 10000,
        },
      ),
    ).rejects.toThrow(PusherError);
  });

  it('should parse text responses', async () => {
    const mockResponse = {
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers({ 'content-type': 'text/plain' }),
      text: jest.fn().mockResolvedValue('text response'),
    };

    (global.fetch as jest.Mock).mockResolvedValue(mockResponse);

    const result = await httpClient.request(
      {
        method: 'GET',
        url: 'https://api.example.com/test',
        headers: {},
      },
      {
        retries: 0,
        retryDelay: 1000,
        maxRetryDelay: 10000,
      },
    );

    expect(result.data).toBe('text response');
  });
});

