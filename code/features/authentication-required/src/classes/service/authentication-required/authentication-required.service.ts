import { Injectable } from '@sellgar/app';

import { AuthenticationRequiredServiceInterface } from '../../../authentication-required-service.interface';

@Injectable()
export class AuthenticationRequiredService implements AuthenticationRequiredServiceInterface {
  private opened = false;

  private readonly listeners = new Set<() => void>();

  getSnapshot = (): boolean => this.opened;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);

    return () => this.listeners.delete(listener);
  };

  open(): void {
    this.update(true);
  }

  close(): void {
    this.update(false);
  }

  private update(open: boolean): void {
    if (this.opened === open) return;

    this.opened = open;
    for (const listener of this.listeners) listener();
  }
}
