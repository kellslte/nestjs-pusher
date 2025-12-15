import { BaseService } from '../base.service';
import { PusherModuleOptions } from '../interfaces';
import { HttpClient } from '../http-client';
import {
  ChannelsListResponse,
  ChannelInfo,
  ChannelUsersResponse,
  ChannelQueryParams,
} from '../interfaces';

export class ChannelService extends BaseService {
  constructor(options: PusherModuleOptions, httpClient: HttpClient) {
    super(options, httpClient);
  }

  /**
   * Get list of all channels in the application
   */
  async getChannels(params?: ChannelQueryParams): Promise<ChannelsListResponse> {
    return this.get<ChannelsListResponse>('/channels', params);
  }

  /**
   * Get information about a specific channel
   */
  async getChannel(channelName: string, params?: ChannelQueryParams): Promise<ChannelInfo> {
    return this.get<ChannelInfo>(`/channels/${encodeURIComponent(channelName)}`, params);
  }

  /**
   * Get list of users in a presence channel
   */
  async getChannelUsers(channelName: string): Promise<ChannelUsersResponse> {
    return this.get<ChannelUsersResponse>(`/channels/${encodeURIComponent(channelName)}/users`);
  }
}

