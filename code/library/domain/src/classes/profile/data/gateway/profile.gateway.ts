import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Inject, Injectable, RequestExecutorInterface } from '@sellgar/app';

import { ConfigInterface } from '../../../../infrastructure/config/config.interface';
import { resolveGatewayUrl } from '../../../../infrastructure/config/gateway-url';
import { HttpClientInterface } from '../../../../infrastructure/http-client/http-client.interface';
import { ProfileEntity } from '../../domain/profile.entity';
import { ProfileGatewayInterface } from './profile-gateway.interface';
import { UpdateProfileDto } from './dto/update-profile.dto';
import type { UpdateProfileInput } from './input/update-profile.input';

@Injectable()
export class ProfileGateway implements ProfileGatewayInterface {
  constructor(
    @Inject(ConfigInterface) private readonly config: ConfigInterface,
    @Inject(HttpClientInterface) private readonly http: HttpClientInterface,
    @Inject(RequestExecutorInterface) private readonly requests: RequestExecutorInterface,
  ) {}

  async get(signal?: AbortSignal): Promise<ProfileEntity> {
    const result = await this.requests.run({ scope: 'profile:get', sessionBound: false }, (request) =>
      this.http.request(resolveGatewayUrl('/v1/auth/profile', this.config.getGatewayUrl()), {
        method: 'GET',
        withSession: true,
        signal: signal ? AbortSignal.any([signal, request.signal]) : request.signal,
      }),
    );

    return this.toProfile(result);
  }

  async update(input: UpdateProfileInput, signal?: AbortSignal): Promise<ProfileEntity> {
    const dto = plainToInstance(UpdateProfileDto, input, { excludeExtraneousValues: true, exposeUnsetFields: false });
    await validateOrReject(dto);

    const result = await this.requests.run({ scope: 'profile:update' }, (request) =>
      this.http.request(resolveGatewayUrl('/v1/auth/profile', this.config.getGatewayUrl()), {
        method: 'PATCH',
        body: dto,
        withSession: true,
        signal: signal ? AbortSignal.any([signal, request.signal]) : request.signal,
      }),
    );

    return this.toProfile(result);
  }

  private async toProfile(result: unknown): Promise<ProfileEntity> {
    const profile = plainToInstance(ProfileEntity, result, { excludeExtraneousValues: true });

    await validateOrReject(profile);

    return profile;
  }
}
