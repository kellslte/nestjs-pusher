import { DynamicModule, Module } from '@nestjs/common';
import { PUSHER_MODULE_OPTIONS } from './constants';
import { PusherModuleOptions, PusherModuleAsyncOptions } from './interfaces';
import { PusherService } from './pusher.service';

@Module({})
export class PusherModule {
  static forRoot(options: PusherModuleOptions): DynamicModule {
    return {
      module: PusherModule,
      providers: [
        {
          provide: PUSHER_MODULE_OPTIONS,
          useValue: {
            cluster: 'us2',
            baseUrl: 'https://api.pusherapp.com',
            timeout: 30000,
            retries: 3,
            retryDelay: 1000,
            maxRetryDelay: 10000,
            useTLS: true,
            ...options,
          },
        },
        PusherService,
      ],
      exports: [PusherService],
      global: true,
    };
  }

  static forRootAsync(options: PusherModuleAsyncOptions): DynamicModule {
    return {
      module: PusherModule,
      imports: options.imports || [],
      providers: [
        {
          provide: PUSHER_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        PusherService,
      ],
      exports: [PusherService],
      global: true,
    };
  }
}

