import { Test, TestingModule } from '@nestjs/testing';
import { PusherService } from '../src/pusher.service';
import { PusherModule } from '../src/pusher.module';

describe('PusherService', () => {
  let service: PusherService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        PusherModule.forRoot({
          appId: 'test-app-id',
          key: 'test-key',
          secret: 'test-secret',
          cluster: 'us2',
        }),
      ],
    }).compile();

    service = module.get<PusherService>(PusherService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should have all service modules', () => {
    expect(service.event).toBeDefined();
    expect(service.channel).toBeDefined();
    expect(service.auth).toBeDefined();
    expect(service.webhook).toBeDefined();
  });

  it('should return configuration', () => {
    const config = service.getConfig();
    expect(config.appId).toBe('test-app-id');
    expect(config.key).toBe('test-key');
    expect(config.secret).toBe('test-secret');
  });

  it('should be properly configured', () => {
    expect(service.isConfigured()).toBe(true);
  });

  it('should create signed query string', () => {
    const queryString = service.createSignedQueryString({
      method: 'GET',
      path: '/apps/123/channels',
      params: { filter_by_prefix: 'presence-' },
    });

    expect(queryString).toContain('auth_key');
    expect(queryString).toContain('auth_timestamp');
    expect(queryString).toContain('auth_version');
    expect(queryString).toContain('auth_signature');
    expect(queryString).toContain('filter_by_prefix=presence-');
  });
});

