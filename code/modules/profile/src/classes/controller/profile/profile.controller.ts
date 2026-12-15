import {
  ApplicationStoreInterface,
  Controller,
  HttpException,
  Inject,
  NetworkError,
  NotificationServiceInterface,
  RevalidateServiceInterface,
  UnauthorizedException,
} from '@sellgar/app';

import { ProfileEntity, ProfileServiceInterface } from '@library/domain';

import { ProfileControllerInterface } from './profile-controller.interface';

@Controller()
export class ProfileController implements ProfileControllerInterface {
  constructor(
    @Inject(ProfileServiceInterface) private readonly profiles: ProfileServiceInterface,
    @Inject(ApplicationStoreInterface) private readonly store: ApplicationStoreInterface,
    @Inject(RevalidateServiceInterface) private readonly revalidation: RevalidateServiceInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
  ) {}

  async loader(args: Parameters<ProfileControllerInterface['loader']>[0]) {
    args.signal.throwIfAborted();
    const profile = this.store.get(ProfileEntity);
    if (!profile) throw new UnauthorizedException('Для редактирования профиля необходимо войти.');

    return profile.person;
  }

  async action(
    args: Parameters<ProfileControllerInterface['action']>[0],
  ): ReturnType<ProfileControllerInterface['action']> {
    try {
      const profile = await this.profiles.update(args.payload, args.signal);
      args.signal.throwIfAborted();
      this.store.set(ProfileEntity, profile);
      await this.revalidation.revalidate(ProfileControllerInterface, { signal: args.signal });
      args.signal.throwIfAborted();
      this.notifications.show({
        status: 'success',
        placement: 'top-center',
        autoClose: true,
        title: 'Данные профиля сохранены',
      });

      return true;
    } catch (error) {
      if (args.signal.aborted) throw error;
      if (error instanceof HttpException || error instanceof NetworkError) {
        return {
          error: { type: 'server', message: 'Не удалось сохранить профиль. Проверьте данные и попробуйте ещё раз.' },
        };
      }
      throw error;
    }
  }
}
