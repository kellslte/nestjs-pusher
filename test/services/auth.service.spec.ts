import { AuthService } from '../../src/services/auth.service';
import { HttpClient } from '../../src/http-client';
import { PusherModuleOptions } from '../../src/interfaces';

describe('AuthService', () => {
  let authService: AuthService;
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
    authService = new AuthService(options, httpClient);
  });

  it('should authenticate a user', () => {
    const socketId = '123.456';
    const userData = {
      id: 'user-123',
      name: 'John Doe',
    };

    const result = authService.authenticateUser(socketId, userData);

    expect(result.auth).toBeDefined();
    expect(result.auth).toContain('test-key:');
  });

  it('should throw error if userData.id is missing', () => {
    const socketId = '123.456';
    const userData = {} as any;

    expect(() => authService.authenticateUser(socketId, userData)).toThrow();
  });

  it('should authorize a private channel', () => {
    const socketId = '123.456';
    const channel = 'private-channel';

    const result = authService.authorizeChannel(socketId, channel);

    expect(result.auth).toBeDefined();
    expect(result.auth).toContain('test-key:');
  });

  it('should authorize a presence channel with channel data', () => {
    const socketId = '123.456';
    const channel = 'presence-channel';
    const channelData = {
      user_id: 'user-123',
      user_info: { name: 'John Doe' },
    };

    const result = authService.authorizeChannel(socketId, channel, channelData);

    expect(result.auth).toBeDefined();
    expect(result.channel_data).toBeDefined();
    expect(JSON.parse(result.channel_data!)).toEqual(channelData);
  });
});

