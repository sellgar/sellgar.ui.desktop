export abstract class CommerceNavigationInterface {
  abstract go(path: string): void;

  abstract getAccessToken(): string | null;

  abstract copyOrderLink(orderUuid: string): Promise<void>;
}
