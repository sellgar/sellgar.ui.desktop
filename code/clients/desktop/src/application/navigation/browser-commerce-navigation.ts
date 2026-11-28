import { CommerceNavigationInterface } from '@module/commerce/navigation';

export class BrowserCommerceNavigation implements CommerceNavigationInterface {
  go(path: string): void {
    window.location.assign(path);
  }

  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;

    return new URLSearchParams(window.location.hash.slice(1)).get('access');
  }
}
