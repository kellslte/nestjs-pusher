import { PusherError } from '../../src/errors/pusher.error';

describe('PusherError', () => {
  it('should create an error with message, status, and code', () => {
    const error = new PusherError('Test error', 400, 'BAD_REQUEST');
    expect(error.message).toBe('Test error');
    expect(error.status).toBe(400);
    expect(error.code).toBe('BAD_REQUEST');
    expect(error.name).toBe('PusherError');
  });

  it('should create error from response', () => {
    const response = {
      message: 'API error',
      status: 500,
      code: 'INTERNAL_ERROR',
      data: { detail: 'Something went wrong' },
    };
    const error = PusherError.fromResponse(response);
    expect(error.message).toBe('API error');
    expect(error.status).toBe(500);
    expect(error.code).toBe('INTERNAL_ERROR');
    expect(error.data).toEqual({ detail: 'Something went wrong' });
  });

  it('should create error from HTTP error', () => {
    const error = PusherError.fromHttpError(404, 'Not found');
    expect(error.message).toBe('Not found');
    expect(error.status).toBe(404);
    expect(error.code).toBe('NOT_FOUND');
  });

  it('should map status codes to error codes correctly', () => {
    expect(PusherError.fromHttpError(400, 'Bad request').code).toBe('BAD_REQUEST');
    expect(PusherError.fromHttpError(401, 'Unauthorized').code).toBe('UNAUTHORIZED');
    expect(PusherError.fromHttpError(403, 'Forbidden').code).toBe('FORBIDDEN');
    expect(PusherError.fromHttpError(404, 'Not found').code).toBe('NOT_FOUND');
    expect(PusherError.fromHttpError(429, 'Rate limit').code).toBe('RATE_LIMIT_EXCEEDED');
    expect(PusherError.fromHttpError(500, 'Server error').code).toBe('INTERNAL_SERVER_ERROR');
    expect(PusherError.fromHttpError(999, 'Unknown').code).toBe('UNKNOWN_ERROR');
  });

  it('should serialize to JSON', () => {
    const error = new PusherError('Test error', 400, 'BAD_REQUEST', { test: 'data' });
    const json = error.toJSON();
    expect(json.name).toBe('PusherError');
    expect(json.message).toBe('Test error');
    expect(json.status).toBe(400);
    expect(json.code).toBe('BAD_REQUEST');
    expect(json.data).toEqual({ test: 'data' });
    expect(json.stack).toBeDefined();
  });
});

