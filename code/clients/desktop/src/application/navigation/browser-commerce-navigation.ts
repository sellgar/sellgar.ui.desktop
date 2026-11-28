import { CommerceNavigationInterface } from '@module/commerce/navigation';

export class BrowserCommerceNavigation implements CommerceNavigationInterface {
  private navigate: ((href: string) => Promise<void>) | null = null;

  connect(navigate: (href: string) => Promise<void>): () => void {
    this.navigate = navigate;

    return () => {
      if (this.navigate === navigate) this.navigate = null;
    };
  }

  async to(href: string): Promise<void> {
    if (!this.navigate) throw new Error('Commerce navigation is not ready.');

    await this.navigate(href);
  }
}
