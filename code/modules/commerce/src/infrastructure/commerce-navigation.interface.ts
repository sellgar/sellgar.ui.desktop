export abstract class CommerceNavigationInterface {
  abstract go(path: string): void;

  abstract getAccessToken(): string | null;
}
