> Historical report for the previous file-route adapter. The active routing architecture is described in [core-routing-ssr.md](core-routing-ssr.md).

# Framework alignment

## Task contract

- Source: user request to fix the storefront framework audit findings.
- Repository: sellgar.ui.desktop; branch: development.
- Scope: quantity commands through framework controller/action; module exceptions for loading failures; remove application navigation workaround after agreeing the missing Next adapter API.
- Preserve: one live Cart owner, socket acknowledgement, server prices/FSM, checkout sequence, RHF/Kit form, access query and SSR snapshot.
- Out of scope: backend behavior, order polling, new business flows.
- User deferred framework changes. Navigation remains unchanged and is explicitly outside this implementation.
- Acceptance: no direct Cart command calls from views; shared framework action processing; loader failures reach module exception; navigation migration is deferred pending a separate framework task.
- Checks: existing business tests plus error/lifecycle regressions; lint, TypeScript, production build and a focused browser smoke when the required runtime is available.

## Implementation

- CartCommandsFeature uses the existing application feature controller runtime. Its public CartQuantityControllerInterface is the shared command token for Offer, mini-Cart and Cart views. Each view uses useSubmit and readiness; the controller passes the framework action signal to the existing shared Cart service. Socket acknowledgement and one application-scoped CartStore remain unchanged.
- Processing in views belongs to the framework action. CartStore retains domain-operation metadata and an internal mutation guard.
- Catalog/Offer loader technical failures propagate to the framework; the failedToLoad result/view path is removed. Offer 404 remains an explicit missing-offer state.
- The Cart view reads CartSelectionController loader data. The controller owns selected rows and exact summation of server line subtotals; its action changes selection and revalidates that loader. CartSelectionProvider subscribes to the shared Cart snapshot for the module lifetime and revalidates on snapshot changes without extra HTTP reads. Checkout submission remains in CartController. The presentation calculation and local React selection state are removed.
- Kit primitives own mini-Cart typography, link states and the Image loading spinner. No native button/input/select/dialog or hand-authored icon replacement was introduced. Layout CSS remains local. The color-property SVG displays a value from data; it is not an action or icon. QuantityStepper remains a Kit component; existing keyboard/ARIA wrappers compensate for its current API without changing Kit.
- Existing 11 lint errors fixed; no framework or Kit source changed.

## Verification

- Red: old Catalog/Offer controllers resolved instead of rejecting technical loader errors (`Missing expected rejection`).
- Runtime red: direct /cart returned HTTP 500 because CartModuleView invoked getSelectionTotal through useController before client-module activation.
- Green: yarn lint; yarn typecheck; yarn test:storefront (22 business test files); yarn build:desktop_ui; git diff --check.
- New business coverage: shared action processing/duplicate protection, failed action state/retry, framework signal cancellation on app disposal. Existing Cart lifecycle test now mutates through that action. No component tests added.
- In-app browser against a temporary memory-only HTTP/Socket.IO fixture: /cart SSR 200; quantity 2→3 updates Cart and mini-Cart together; controls lock during the action; HTTP 409 preserves quantity and shows Kit Notification, then restores controls; Offer page uses the same action for 3→2. At 390px document scrollWidth equals viewport width. Viewport reset after verification.
- Temporary runtime uses no VM, real orders or customer data; this is frontend runtime/interaction coverage, not backend integration acceptance.
- The sandbox suppressed stdout from Next's child tsc --showConfig. Production build succeeded outside the sandbox with unchanged build configuration.

## Cart selection loader follow-up

- Source/approval: user requested a separate selection controller with loader/action.
- Scope: Cart module bindings, controller, result/input, lifecycle subscription and view. Existing draft creation, shared Cart service/socket owner, server prices, Kit and framework stay unchanged.
- Acceptance: selection and exact subtotal calculation belong to CartSelectionController; SSR reads loader data; item/all selection actions revalidate; quantity/socket snapshots refresh that loader; leaving the module removes its subscription. No additional HTTP request is needed to calculate the total.
- Business checks cover exact decimal amounts, unknown subtotal, unavailable/deleted rows, selection retention after quantity updates, a different Cart identity, aborted actions and provider cleanup. The former presentation helper and its tests are removed.
- Browser smoke with a temporary in-memory fixture: /cart SSR 200; selecting/deselecting updates total and checkout availability; quantity 2→3 updates 3,000→4,500; after deselection, quantity 3→2 preserves zero selected and zero total. No VM or real order is used.
- Selecting a row again leaves fixture HTTP-read and mutation counters unchanged (reads 4→4, mutations 2→2); the loader uses the prepared Cart snapshot.
- Verification: lint, TypeScript and production build pass; the storefront business suite passes (23 test files). Framework and Kit remain clean on development.

## Approved Next navigation follow-up

The user subsequently approved the adapter-only navigation API. Cart and Checkout now inject `NextNavigateServiceInterface` from `@sellgar/app/next`; the application-owned CommerceNavigation host, port and driver are removed. Framework Link and controller commands share the Next application activity and public Next router driver. No core source or lifecycle contract changes.

The Next adapter's documented error contract remains native Next error boundaries. Ineffective React declaration `exception` / `fallback` settings were removed from Desktop page modules; common transition fallback remains application-owned. No hydration reload, timer or alternate exception renderer was introduced.

Browser verification uses an isolated memory-only fixture, without VM, real orders or provider calls: controller Cart → Checkout → Order, Link, Back/Forward and server loader error. A cached-page history regression is covered by the navigation runtime tests.
