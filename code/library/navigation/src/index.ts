/** Application route contracts. URL structure belongs to the host Router declaration. */
export abstract class CatalogRoute {}
export abstract class CategoriesRoute {
  abstract readonly path: readonly string[];
}
export abstract class OfferRoute {
  abstract readonly uuid: string;
}
export abstract class SignInRoute {}
export abstract class ProfileRoute {}
export abstract class CartRoute {}
export abstract class CheckoutRoute {
  abstract readonly externalUuid: string;
}
export abstract class OrderRoute {
  abstract readonly externalUuid: string;
}
