import { createHmac, createHash } from 'crypto';
import { PusherModuleOptions } from './interfaces';
import { HttpClient } from './http-client';
import { RetryOptions } from './interfaces';
import {
  DEFAULT_PUSHER_API_BASE_URL,
  DEFAULT_TIMEOUT,
  DEFAULT_RETRIES,
  DEFAULT_RETRY_DELAY,
  DEFAULT_MAX_RETRY_DELAY,
  PUSHER_API_VERSION,
} from './constants';

export abstract class BaseService {
  protected readonly httpClient: HttpClient;
  protected readonly options: PusherModuleOptions;

  constructor(options: PusherModuleOptions, httpClient: HttpClient) {
    this.options = options;
    this.httpClient = httpClient;
  }

  protected getBaseUrl(): string {
    if (this.options.baseUrl) {
      return this.options.baseUrl;
    }

    const cluster = this.options.cluster || 'us2';
    const protocol = this.options.useTLS !== false ? 'https' : 'http';
    return `${protocol}://api-${cluster}.pusher.com`;
  }

  protected getAppPath(): string {
    return `/apps/${this.options.appId}`;
  }

  protected getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
    };
  }

  protected getRetryOptions(): RetryOptions {
    return {
      retries: this.options.retries || DEFAULT_RETRIES,
      retryDelay: this.options.retryDelay || DEFAULT_RETRY_DELAY,
      maxRetryDelay: this.options.maxRetryDelay || DEFAULT_MAX_RETRY_DELAY,
    };
  }

  protected async get<T>(path: string, params?: Record<string, any>): Promise<T> {
    const url = this.buildUrl(path, params);
    const response = await this.httpClient.request(
      {
        method: 'GET',
        url,
        headers: this.getHeaders(),
        timeout: this.options.timeout || DEFAULT_TIMEOUT,
      },
      this.getRetryOptions(),
    );
    return response.data;
  }

  protected async post<T>(path: string, data?: any): Promise<T> {
    const url = this.buildUrl(path);
    const response = await this.httpClient.request(
      {
        method: 'POST',
        url,
        headers: this.getHeaders(),
        body: data,
        timeout: this.options.timeout || DEFAULT_TIMEOUT,
      },
      this.getRetryOptions(),
    );
    return response.data;
  }

  protected async put<T>(path: string, data?: any): Promise<T> {
    const url = this.buildUrl(path);
    const response = await this.httpClient.request(
      {
        method: 'PUT',
        url,
        headers: this.getHeaders(),
        body: data,
        timeout: this.options.timeout || DEFAULT_TIMEOUT,
      },
      this.getRetryOptions(),
    );
    return response.data;
  }

  protected async delete<T>(path: string): Promise<T> {
    const url = this.buildUrl(path);
    const response = await this.httpClient.request(
      {
        method: 'DELETE',
        url,
        headers: this.getHeaders(),
        timeout: this.options.timeout || DEFAULT_TIMEOUT,
      },
      this.getRetryOptions(),
    );
    return response.data;
  }

  protected buildUrl(path: string, params?: Record<string, any>): string {
    const baseUrl = this.getBaseUrl();
    const appPath = this.getAppPath();
    const fullPath = `${baseUrl}${appPath}${path}`;
    const url = new URL(fullPath);

    // Add authentication parameters
    const authParams = this.generateAuthParams(path, params);
    Object.entries(authParams).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });

    // Add additional query parameters
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        // Skip auth parameters
        if (!['auth_key', 'auth_timestamp', 'auth_version', 'auth_signature', 'body_md5'].includes(key)) {
          if (value !== undefined && value !== null) {
            url.searchParams.append(key, String(value));
          }
        }
      });
    }

    return url.toString();
  }

  protected generateAuthParams(path: string, params?: Record<string, any>): Record<string, string> {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const authVersion = PUSHER_API_VERSION;

    // Build query string for signature
    const queryParams: Record<string, string> = {
      auth_key: this.options.key,
      auth_timestamp: timestamp,
      auth_version: authVersion,
    };

    // Add body_md5 if there's a body
    if (params && Object.keys(params).length > 0) {
      const bodyString = JSON.stringify(params);
      const bodyMd5 = createHash('md5').update(bodyString).digest('hex');
      queryParams.body_md5 = bodyMd5;
    }

    // Sort parameters and create query string
    const sortedKeys = Object.keys(queryParams).sort();
    const queryString = sortedKeys.map((key) => `${key}=${queryParams[key]}`).join('&');

    // Create signature
    const method = 'GET'; // For GET requests, method is always GET
    const stringToSign = `${method}\n${this.getAppPath()}${path}\n${queryString}`;
    const signature = createHmac('sha256', this.options.secret)
      .update(stringToSign)
      .digest('hex');

    return {
      ...queryParams,
      auth_signature: signature,
    };
  }

  protected generatePostAuthParams(path: string, body?: any): Record<string, string> {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const authVersion = PUSHER_API_VERSION;

    const queryParams: Record<string, string> = {
      auth_key: this.options.key,
      auth_timestamp: timestamp,
      auth_version: authVersion,
    };

    // Add body_md5 if there's a body
    if (body) {
      const bodyString = JSON.stringify(body);
      const bodyMd5 = createHash('md5').update(bodyString).digest('hex');
      queryParams.body_md5 = bodyMd5;
    }

    // Sort parameters and create query string
    const sortedKeys = Object.keys(queryParams).sort();
    const queryString = sortedKeys.map((key) => `${key}=${queryParams[key]}`).join('&');

    // Create signature
    const method = 'POST';
    const stringToSign = `${method}\n${this.getAppPath()}${path}\n${queryString}`;
    const signature = createHmac('sha256', this.options.secret)
      .update(stringToSign)
      .digest('hex');

    return {
      ...queryParams,
      auth_signature: signature,
    };
  }

  protected buildPostUrl(path: string, body?: any): string {
    const baseUrl = this.getBaseUrl();
    const appPath = this.getAppPath();
    const fullPath = `${baseUrl}${appPath}${path}`;
    const url = new URL(fullPath);

    // Add authentication parameters
    const authParams = this.generatePostAuthParams(path, body);
    Object.entries(authParams).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });

    return url.toString();
  }
}

