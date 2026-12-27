import { param, segments } from '@sellgar/app';
import { Route, Router } from '@sellgar/app/next';

import { RootLayout } from '@layout/root';
import {
  CartRoute,
  CatalogRoute,
  CategoriesRoute,
  CheckoutRoute,
  OfferRoute,
  OrderRoute,
  ProfileRoute,
  SignInRoute,
} from '@library/navigation';

import { RequireAnonymousSessionPolicy } from '../policies/anonymous/require-anonymous-session.policy';
import { RequireAuthenticatedSessionPolicy } from '../policies/authenticated/require-authenticated-session.policy';

const authenticated = RequireAuthenticatedSessionPolicy.configure().onFail(
  Router.redirectTo(SignInRoute, { replace: true, saveCurrentLocation: true }),
);
const anonymous = RequireAnonymousSessionPolicy.configure().onFail(Router.redirectToSaved({ replace: true }));

export const router = new Router({
  routes: [
    new Route({
      layouts: [RootLayout],
      routes: [
        new Route({ token: CatalogRoute, load: () => import('@module/catalog') }),
        new Route({
          token: CategoriesRoute,
          address: segments('catalog', param('[[...path]]')),
          load: () => import('@module/categories'),
        }),
        new Route({
          token: OfferRoute,
          address: segments('offers', param('uuid')),
          load: () => import('@module/offer-details'),
        }),
        new Route({
          token: SignInRoute,
          address: segments('sign-in'),
          canMatch: [anonymous],
          canAction: [anonymous],
          load: () => import('@module/sign-in'),
        }),
        new Route({
          canMatch: [authenticated],
          canAction: [authenticated],
          routes: [
            new Route({ token: ProfileRoute, address: segments('profile'), load: () => import('@module/profile') }),
            new Route({ token: CartRoute, address: segments('cart'), load: () => import('@module/cart') }),
            new Route({
              token: CheckoutRoute,
              address: segments('checkout', param('externalUuid')),
              load: () => import('@module/checkout'),
            }),
            new Route({
              token: OrderRoute,
              address: segments('orders', param('externalUuid')),
              load: () => import('@module/order'),
            }),
          ],
        }),
      ],
    }),
  ],
});
