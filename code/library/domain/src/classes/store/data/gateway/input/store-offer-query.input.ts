export interface StoreOfferQueryInput {
  readonly brandCode?: string | string[];
  readonly categoryUuid?: string | string[];
  readonly limit?: number;
  readonly nextToken?: string;
}
