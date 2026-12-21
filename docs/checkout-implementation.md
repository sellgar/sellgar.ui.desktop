# Checkout implementation

Status: implemented and locally verified, 2026-11-28. Publication authorized by user.

## Scope and acceptance

Client gateway and storefront, branch development. Implement `/cart`, `/checkout/:externalUuid`,
`/orders/:externalUuid` using the deployed Cart → Order → Store → test Payment contracts.
The cart is never converted wholesale: only selected whole rows enter the saved draft.
The cart summary displays the sum of selected server-provided line subtotals, which already
include quantity. The Cart controller adds exact minor units without repricing or another HTTP
request; this display value is never submitted as the order amount. Order still creates the saved draft.
The draft has no expiry; confirmation requires phone and email. Server prices remain authoritative.
Confirmation returns the personal payment link only after Cart preparation and full Store reservation.
Pending or failed confirmation stays on checkout; opening an accepted order or starting payment
does not recheck free inventory. A refresh of an unfinished checkout offers a manual status refresh,
without automatic polling or a premature link to the order page.
Only ready orders expire after 24 hours. No stock consumption on payment.
No payment/delivery methods, real bank, email sending or fulfillment.
Test payments succeed automatically after about 10 seconds on the Payment server;
the resulting Order status is visible after a page refresh, without a public success command.
Automatic HTTP polling has been removed at the user’s request; client Order sockets are deferred.

## Ownership and target structure

- Client gateway `src/api/order_srv/v1/{presentation,application,data,domain}`: session-derived
  owner/shop, validated requests/responses, personal-link capability, no commerce rules.
- Domain `src/classes/order/{domain,application,data/gateway}`: one Entity/Input/DTO per file;
  abstract Service/Gateway ports, private HTTP adapters and DTOs; OrderBinding connects DI.
  Use response Entity directly, no identical response DTO/mapper. Infrastructure owns HTTP/config.
- Cart widget remains sole owner of live cart, quantities, socket state and command errors.
- Modules `cart`, `checkout`, `order`: controllers own selection, commands, navigation and status
  reads; views read controllers, use kit and CSS Modules. Route entries only attach modules.
- Personal link uses query `access`, available to the standard server loader; the BFF receives it in a POST body. The public response excludes
  owner identifiers. The order route belongs to the private layout. All link endpoints require a customer session and matching order ownership; the token does not grant anonymous access. No public `payment.test.result` endpoint.

## Verification

Gateway authorization/validation tests; domain/controller business tests, no UI tests.
Typecheck, lint, production build. Isolated gateway → real services smoke; browser desktop/mobile
verification of the three screens. Do not treat build as proof of checkout behavior.

Verified locally: gateway build and 70 unit tests; storefront typecheck, 18 business-test
files and production build including all three routes. Full lint has 11 existing findings
outside the changed checkout files; the changed files pass ESLint.

The isolated HTTP smoke runs the real Cart, Order, Store and test Payment services with
private schemas/queues and an Identity session fixture. In-app browser verification covered
selected-row checkout, email confirmation, retained unselected cart row, failed payment,
retry, paid result, personal-link reload and a 390×844 viewport without horizontal overflow.
The order page has no copy-link button; the personal URL remains available in the browser.
UI component tests were not added: automated coverage targets business logic and contracts.

The current journey remains Cart → Checkout → Order → start test payment, as approved for
manual testing. Choosing a payment method during checkout and entering payment directly
after confirmation are deferred. No real bank, delivery method configuration, email or receipts.
The browser fixture does not provide catalog or Socket gateway; it is a checkout-only contour.

Entry-path verification: open the header mini-cart, follow «Перейти в корзину» in its
footer below the total, then «Перейти к оформлению» for the selected rows. Verified in
the in-app browser at desktop and 390×844: the saved draft opens with its composition,
amount and required email. The mini-cart footer remains outside the scrollable item list.

Phone contact extension: new confirmations require a valid international phone number
and email. Spaces, parentheses and hyphens in phone input are normalized before validation.
The manager uses phone to confirm the order; email is intended for its link and receipt.
Order persists both contacts atomically with confirmation; changed contacts change the retry
intent. Existing agreements keep a null phone. Phone ownership verification, automatic User
linking, email delivery and personal-data consent collection are outside this extension.

Verified for phone: Order build/32 unit tests/18 PostgreSQL tests, Client gateway build/70
tests, 18 storefront business-test files and typecheck, isolated HTTP smoke and in-app
browser confirmation. Missing phone blocks form submission; a formatted test number is
stored in canonical form for staff; public order responses exclude contact fields. The unselected cart row remains intact.
The phone migration was exercised up/down/up in a random schema and with a legacy order.

## Изменения менеджером

OrderEntity.management — серверный результат корректировок, исполнения и возвратов.
Страница показывает текущие суммы строк, исключённые/полученные/возвращённые
количества и финансовый результат. Исходные цены и snapshot не изменяются;
frontend не вычисляет суммы возвратов. Внутренняя история сотрудников не приходит.
Периодический HTTP-опрос удалён по указанию пользователя. Актуальный результат
виден после обновления страницы; клиентский сокет заказов пока не подключён.
Оплата недоступна во время корректировки.
Проверки: бизнес-профиль test:storefront, typecheck, Client Order HTTP boundary,
изолированный smoke-order-checkout.cjs с управляющими Admin HTTP командами.

Для параллельного изолированного browser smoke watcher можно запустить с
`NEXT_DEV_DIST_DIR=.next/order-management-preview` и отдельным CLI port. Это
отделяет dev cache/lock от уже работающего watcher; production использует `.next`.

## Исправления публичного интерфейса

Контакты не возвращаются Client gateway и отсутствуют в frontend OrderEntity/SSR.
Ввод телефона использует InputPhone2. Controller выполняет штатный framework action и вызывает host-owned CommerceNavigation.
Host связывает CommerceNavigation со штатным Next useRouter/React transition,
без расширения framework и window.location; action ожидает завершение перехода.
OrderModule загружается стандартным серверным loader с query access; браузер
восстанавливает snapshot без повторного начального запроса.
OrderObservationProvider и таймеры удалены. View не загружает начальный заказ
и не выполняет revalidation самостоятельно; после локальной команды оплаты
controller сохраняет обычную framework revalidation.

## Внешний номер заказа

Клиентский контракт и маршруты используют `externalUuid` вида `7K3M-9R2D`.
Внутренний UUID заказа исключён серверной allowlist. Миграция Order заполняет
коды и у существующих заказов. Старые UUID-ссылки тестового контура не поддерживаются;
доступ по сессии и query `access` сохраняет прежнюю проверку.

## Самостоятельная отмена счёта

Неоплаченный ready-заказ имеет второе действие «Отменить заказ». Подтверждение
использует существующие UserRequestFeature и презентацию на Modal/Button кита.
OrderCancellationController передаёт текущую версию и сохраняет commandId для
повтора. Domain вызывает owner endpoint или linked endpoint с query access.
После команды выполняется штатная revalidation; правила отмены принадлежат FSM
сервиса Order. Завершение снятия резерва видно после обновления страницы, без
добавленного polling и без подключения административного сокета.

Проверки этапа: storefront typecheck и бизнес-тесты, HTTP boundary Client gateway,
бизнес-правила и временный PostgreSQL Order. Просмотр UI не выполнен: локальная
витрина на порту 3100 не запущена. Production build frontend на этом этапе не
запускался из-за ограниченного свободного объёма памяти.

## Корректировка счёта и начало оплаты

До оплаты менеджер сохраняет целевые количества через Order → Store adjust;
после подтверждённого резерва Order сохраняет состав/итог и новые 24 часа.
Персональная ссылка остаётся прежней. Pay передаёт версию отображённого счёта,
а не сумму. При несовпадении сервер не начинает оплату; контроллер перечитывает
Order и предлагает проверить обновлённые данные перед следующим нажатием.
Версия передаётся view → action payload, поэтому сценарий работает и после
стандартной SSR-гидратации без начального browser loader. Polling и изменения
framework для этого не требуются.

Проверка этого изменения: typecheck и 20 storefront business test files прошли;
изолированный HTTP/RMQ/PostgreSQL smoke проверил изменение резерва, отказ при
нехватке, конфликт версии при оплате, оплату нового итога и последующую выдачу.
Просмотр UI на этом этапе не выполнен: локальная админка недоступна.

## Исправление production-сборки подтверждения отмены

При подключении подтверждения отмены в `1c2fc3e` общая фабрика приложения
получила runtime-импорт `UserRequestFeature` из `@sellgar/app/react`. Он включал
React application runtime в серверный граф Next; production build падал при
подготовке `/_not-found` на `React.createContext` в `application-features-host`.

Фабрика и тип presentation теперь используют `@sellgar/app/next`. Next-фасады
экспортируют существующие UserRequestFeature/Presentation, а UserRequestLayer
объявляет клиентскую границу по образцу NotificationLayer. Lifecycle, загрузка
модулей и бизнес-логика отмены не менялись.

Production build проходит со всеми маршрутами. Проверки Next/core TypeScript,
12 Next test files и 20 storefront business test files прошли. Полный framework
typecheck в Desktop checkout ограничен отсутствующими optional React Native
зависимостями; Native-код этой правкой не затрагивается.
Собранный standalone проверен с временным локальным gateway: `/healthz` и
`/orders/7K3M-9R2D` возвращают 200; реальный SSR готовит сессию, Cart и features
и отображает отсутствие тестового заказа без ошибки Context. Временные процессы
остановлены, реальные заказы и VM в этой проверке не использовались.

## Отображение способов получения и ПВЗ

Checkout loader отдельно читает Order и доступные варианты магазина через ReceivingService. Срез Receiving получает все cursor pages Client Gateway; error не заменяется пустым списком. Для уже оформленного заказа Fulfillment не вызывается. ПВЗ не запрашиваются, если нет самовывоза. Loader передаёт валидированный CheckoutPageEntity через штатный SSR transfer.

Форма использует RHF и kit. Способ определяется системным кодом: pickup показывает плоский NewSelect подключённых ПВЗ с адресом и инструкциями, courier — Input адреса доставки. До выбора способа оба зависимых поля скрыты. Изменение поля не вызывает сеть. Без доступных ПВЗ самовывоз недоступен, курьерская доставка продолжает работать. Если ни один способ недоступен, подтверждение заблокировано с сообщением. Выбор пока существует только в форме: по прямому уточнению пользователя сохранение отложено. Payload подтверждения по-прежнему содержит только контакты и commandId; Order не менялся.


Проверка 2026-12-20: способы показаны Radio из kit; pickup без доступных точек исключается из вариантов. Yup требует выбор доступного способа, ПВЗ для pickup и непустой адрес для courier. Проверены локальные ошибки, снятие ошибок после выбора/ввода, переключение и keyboard ArrowUp/ArrowDown/Enter. Сквозной browser pass использовал настоящий HTTP Client Gateway и отдельные SQL/RMQ fixtures Fulfillment, настроенные через Admin HTTP; общий dev-магазин не изменялся. Подтверждение валидного заказа и оплата не выполнялись: сохранение получения остаётся отложенным.

## Локальный вариант компоновки checkout

Товары — первый блок основной колонки: весь состав OrderItems открыт независимо от числа позиций. Затем идут Получение и Контакты. Ваш заказ — отдельный компактный итог с магазином, числом позиций и подтверждением. На широком экране итог закреплён справа, на узком — снизу. Контекст слоёв изолирован внутри checkout: слои input из основной колонки не перекрывают итог. При фокусе в input/contenteditable итог на узком экране возвращается в обычный поток.

Способы показаны существующими Radio; единственный доступный способ задан в defaultValues и отображается названием без лишнего переключателя. ПВЗ выбирается существующим NewSelect прямо в секции получения, адрес и инструкция остаются видимыми. Сворачивание состава и отдельный диалог выбора отвергнуты пользователем. Будущая карта размещается внутри блока получения; геопровайдер и контракт пока не реализованы. Kit/framework/backend этой компоновкой не меняются, сумма и payload подтверждения сохранены.

Проверки 2026-12-21: TypeScript, scoped ESLint/Prettier, existing receiving-form test file, diff-check и layout detector прошли. Реальный checkout проверен в desktop и 390×844: выбор ПВЗ штатным списком, оба способа, отсутствие горизонтального переполнения, слои sticky и снятие sticky при фокусе в поле. Отдельный статический макет из 30 строк проверен на desktop/mobile: весь список открыт без вложенной прокрутки, итог закрепляется независимо от списка. В статическом макете шрифт заменился браузерным fallback — это проверка геометрии и слоёв, а не точной типографики или бизнес-сценария большого заказа. Реальный заказ/БД не менялись, подтверждение и оплата не выполнялись. Временный сервер макета остановлен, локальная витрина оставлена работать.
