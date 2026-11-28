export abstract class CommerceNavigationInterface {
  abstract to(href: string): Promise<void>;
}
