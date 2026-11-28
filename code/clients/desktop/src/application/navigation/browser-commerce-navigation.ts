import { CommerceNavigationInterface } from '@module/commerce/navigation';

export class BrowserCommerceNavigation implements CommerceNavigationInterface {
  go(path: string): void {
    window.location.assign(path);
  }

  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;

    return new URLSearchParams(window.location.hash.slice(1)).get('access');
  }

  async copyOrderLink(orderUuid: string): Promise<void> {
    const token = this.getAccessToken();

    if (!token) throw new Error('Персональная ссылка отсутствует на этой странице.');

    const url = new URL(`/orders/${orderUuid}`, window.location.origin);

    url.hash = new URLSearchParams({ access: token }).toString();

    await navigator.clipboard.writeText(url.toString());
  }
}
