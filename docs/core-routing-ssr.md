# Routing and SSR of the storefront

The active adapter is `@sellgar/app/next`. Its renderer is an independent copy of the framework React layer, organized
under the domain directories of `next/`. The former Next implementation, prototype
and temporary browser/routing entrypoints have been removed. Core and the original React layer
are unchanged.

`code/clients/desktop/src/application/routing/routes.ts` owns the route tree:

- `/` and `/offers/:uuid` are public.
- `/sign-in` has an anonymous-session policy.
- `/cart`, `/checkout/:externalUuid` and `/orders/:externalUuid` are grouped under
  an authenticated-session policy. Gateway independently checks the session and
  resource owner.

Policies belong to Route configuration. RootLayout only renders the shell.
The core saved-location mechanism returns to the attempted route after sign-in.
SSR renders the screen selected by core without an HTTP redirect. Hydration
replays the original request URL in core, restores the prepared screen and applies
the selected browser URL. No additional return-address query parameter is used.

Next keeps `app/layout.tsx` for document/fonts/styles,
`app/[[...path]]/page.tsx` for `createApplicationPage`, plus health/static assets. There is no
parallel file-route tree for business pages and no layout-owned policy.

Application/module/router declarations and all UI hooks use the new facade.
Controllers use core RouteQueryService and NavigateService. Route token contracts
are in `@library/navigation`; URL segments remain application-owned. NavLink from the copied React renderer produces native anchor attributes and
executes typed core navigation requests. Next Link and URL-to-token wrappers are
not used.

SSR prepares loaders and serialized application state. Hydration restores the
same renderer and controller results without repeating initial business requests.
Later loaders, revalidation and actions run normally. The copied React RouterHost
owns fallback and retained layouts; no custom pending state is added to Next.

Development runs on port 3100. `NEXT_DEV_DIST_DIR` can isolate its output.
For a concurrent production verification, `NEXT_BUILD_DIST_DIR=.next-routing-build`
isolates build artifacts; the production default remains `.next`.


## Verification

The canonical adapter is checked with `yarn typecheck:next` and `yarn test:next`.
Provider/state regressions and SSR/core routing tests run against this one runtime.
Storefront checks use `yarn test:storefront`, consumer typecheck and production build.

Browser checks run at the allowed local origin `http://localhost:3100`.
A temporary production server at 3120 supports server-side HTTP checks, but that
origin is deliberately absent from the gateway's local CORS allowlist.
