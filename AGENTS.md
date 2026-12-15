# Sellgar Desktop Storefront

- Исходники и Yarn workspace находятся в `code/`; следующие source paths относительны к `code/`.
- Next.js App Router, React. Запуск из `code/`: `yarn dev:desktop_ui`, порт 3100.
- В корне находятся Dockerfile, .github/ и helm/. Helm values и содержимое .env каждой среды принадлежат этому репозиторию; общий chart — инфраструктуре.
- Runtime образа — standalone Next.js на Node.js 24, .env монтируется в /app/clients/desktop/.env и читается командой node --env-file=.env server.js.
- CLIENT_GATEWAY_URL — серверный HTTP endpoint. PUBLIC_CLIENT_GATEWAY_URL и PUBLIC_SOCKET_GATEWAY_URL — только публичные адреса; StorefrontConfigState передаёт их в browser bootstrap. NEXT_PUBLIC_* для конфигурации среды не использовать: эти значения фиксируются сборкой.
- Запросы SSR используют серверный endpoint; imageUrl формируются через `PUBLIC_CDN_IMAGES_URL` (`https://cdn.dev.sellgar.ru/images` для dev). Публичный CDN передаётся через StorefrontConfigState; внутренний адрес gateway в snapshot не попадает. Без CDN env локальная разработка сохраняет прежние ссылки через public gateway.
- HTTP-контракт витрины принадлежит client gateway (4030): `/v1/products`, `/v1/offers/:uuid`.
- Runtime — nested submodule `library/sellgar.app.ui`, UI kit — `library/sellgar.kit.ui`.
- `clients/desktop/src/application` владеет bootstrap и деревом маршрутов в `routing/routes.ts`. `withRouting()` подключает единственный адаптер `@sellgar/app/next`.
- Адаптер использует независимую копию React-renderer в доменных разделах `next/`; core и исходный react не меняются. Старый Next runtime и временные `next/browser`/`next/routing` удалены. Не смешивать декларации/hooks Next и `@sellgar/app/react` в одном приложении.
- Next содержит одну бизнес-точку `app/[[...path]]/page.tsx` с `createApplicationPage()`. `app/layout.tsx` отвечает только за документ, шрифты и стили. Дерево Router/Route, политики, route tokens и layouts принадлежат приложению.
- Общий fallback задаётся через `app.components({ fallback: React.createElement(PageLoader) })`. При браузерной навигации им управляет скопированный React RouterHost по pending-состоянию core. NavigationActivity/Next ModuleHost и отдельный pending-state не используются. SSR и гидратация строят одинаковое дерево renderer-а; начальные loader results восстанавливаются из snapshot один раз.
- Все UI hooks, декларации модулей, widgets, layouts и features берутся из `@sellgar/app/next`. Контроллеры используют core RouteQueryServiceInterface и NavigateServiceInterface; общие токены маршрутов находятся в `@library/navigation`. Внутренние ссылки используют штатный NavLink по токенам, включая корень, хлебные крошки и товарные карточки. Next Link/navigation и URL-обёртки в сценарных модулях не используются.
- Устройство и проверки: [docs/core-routing-ssr.md](docs/core-routing-ssr.md).
- Корневой layout владеет Scrollbar из кита на высоту viewport. Документ не прокручивается; внутренние списки, включая мини-корзину, используют свои Scrollbar по необходимости.
- `library/domain` следует структуре domain админки: предметные срезы store, cart, product, variant, property, brand, currency, meta; публичные Service/Entity, внутренние Gateway/Mapper и инфраструктура Config/HttpClient. Подключение — только через `DomainBinding`.
- Контроллеры внедряют `StoreServiceInterface`; gateway валидирует внешние ответы через class-transformer/class-validator. Сериализация snapshot принадлежит контроллерам модулей. Технические ошибки loader передаются framework runtime без failedToLoad; HTTP 404 карточки остаётся предусмотренным состоянием отсутствующего предложения. Запросы выполняются через RequestExecutor и используют `cache: 'no-store'` и AbortSignal loader.
- View читает данные через `useLoaderData()`; начальная гидратация воспроизводит серверный snapshot.
- `pages/home` владеет композицией каталога и просмотром предложения. Общие компоненты витрины находятся в `library/design` (`@library/design`); каталог использует `ProductCard` через публичный фасад пакета. Подготовка данных и ссылок остаётся у страницы, design не зависит от domain, modules или widgets.
- Offer соответствует связи Store–Variant. Цена относится к учётной записи; priceRange оффера приходит из Store. Артикул, уточнения
  и доступное количество находятся в `records[]`, не у offer или catalog variant.
- Публичный Store API отбирает записи с `inventory.available > 0` в SQL.
  Не дублировать фильтрацию остатков на фронте.
- Каждая доступная учетная запись имеет кнопку «В корзину» при нуле и QuantityStepper из kit после добавления. Кнопка использует size=sm, style=secondary, target=default. Минус при количестве 1 удаляет последнюю штуку; клавиатура степпера — ArrowUp/ArrowDown. После смены кнопки и степпера фокус сохраняется на действии этой записи. Радиовыбор записи и общая кнопка не используются.
  Уточнения — произвольные строки,
  не превращать их в фиксированные размеры/цвета.
- Product/Variant properties: определения полей, типизированные `values[]`, опции
  с `code`, дополнения `TEXT/COLOR/IMAGE`. `ICON` — режим TEXT, не вид свойства.
- Изображения variant, дополнений options и Cart разрешаются через единый Config.getImageUrl. Config получает CDN URL от host; UI не собирает адреса самостоятельно.
- Доменный CartService предоставляет HTTP-получение корзины, добавление, изменение количества и удаление позиции через client gateway. Страницы не вызывают его напрямую: они используют публичный CartWidgetServiceInterface из @widget/cart.
- После отказа изменения корзины с HTTP 409 CartWidgetService перечитывает Cart, чтобы показать актуальную причину недоступности и сумму без ожидания сокета. Успешные команды сохраняют существующее подтверждение через сокет; frontend сам не определяет архивные статусы.
- @widget/cart — единый владелец CartStore, команд изменения количества, состояния busy/error и CartChangesHub. CartBindings подключены в DesktopApplication, поэтому все модули получают один экземпляр сервиса на приложение; SSR-приложения изолированы.
- DesktopApplication подключает NotificationFeature через @sellgar/app/next и регистрирует общий NotificationView для info/success/destructive. View отображает Notification.Default кита; очередь, размещение, автозакрытие и пауза при наведении/фокусе принадлежат фреймворку. CartWidgetService показывает ошибку команды через NotificationServiceInterface один раз, сверху по центру; строки покупки и мини-корзины не дублируют её. Отмена команды при смене сессии не создаёт уведомление. Состояние error и подтверждённое количество сохраняются в CartStore; ошибка начальной загрузки остаётся в состоянии доступности корзины.
- CartPreloadProvider подключён к RootLayout, размещённому на общем родительском Route. Он предзагружает CartWidget через WidgetPreloader в том же route scope, который использует WidgetHost. CartProvider загружает корзину только в prepare; смена сессии пересоздаёт Route и повторяет штатную подготовку. Подписка на фазу сессии только отменяет старую работу, очищает данные и закрывает сокет. На SSR CartApplicationState передаёт подготовленную корзину; браузер не повторяет startup GET.
- RootLayout размещает `<WidgetHost token={CartWidget} />`, как layouts админки. WidgetView содержит реальный интерфейс корзины; отдельного `/control` entrypoint нет. WidgetHost управляет fallback/exception. WidgetView читает восстановленную фазу сессии синхронно, без guard-effect, чтобы готовая авторизованная корзина присутствовала в SSR-разметке.
- Визуальный интерфейс виджета подключается через WidgetHost по публичному CartWidget token; страницы используют сервис и не создают собственные WidgetHost/CartStore/CartChangesHub. Для чтения — getSnapshot/subscribe, для команды — публичный CartQuantityControllerInterface через framework useSubmit. Сервис setQuantity(recordUuid, quantity, signal) вызывается controller-ом. Версию позиции и выбор add/set/remove обрабатывает виджет.
- OfferDetails использует публичный сервис виджета для чтения snapshot и команды setQuantity. Purchase читает CartApplicationState через useApplicationState; команда запускается через useSubmit(CartQuantityControllerInterface) после useModuleReady. CartCommandsFeature регистрирует один application-level controller; он передаёт framework signal общему сервису. Подготовленная корзина доступна уже в SSR-разметке. Локального CartPurchaseController нет. Статус подготовки, отключённые из-за bootstrap кнопки и splash в Next не используются. После готовности приложения переходы между страницами сразу используют текущую корзину.
- HttpClient отправляет cookie и X-Device-Id для запросов корзины. BrowserDeviceService хранит только идентификатор устройства, а credential сессии остается в HttpOnly cookie. Контроллеры и Input корзины не получают ownerUuid, shopUuid или ключи внутренних команд.
- Processing в view берётся из useSubmit общего controller. На время команды виджет публикует busy как защиту внутренних вызовов и метаданные activeRecordUuid/pendingAction/error. При первом добавлении Button показывает inProcess. pendingAction задаёт направление спиннера: QuantityStepper.loadingAction заменяет нажатый плюс/минус, сохраняя число и размеры. Занятость передаётся через aria-busy/aria-disabled и отключает действия; повторные команды блокируются общим сервисом. Остаток ограничивает дальнейшее добавление.
- CartChangesHub использует существующий @library/socket-io: приватный /socket.io/carts, cookie-based ticket из AuthenticationServiceInterface, cart.created/updated/closed/projection.updated, replay и ACK. schemaVersion=2 несёт полный CartEntity; provider применяет его через общий CartStore без HTTP и глобальной EntityRegistry (SSR-запросы изолированы). ACK следует после применения; retained v1 notifications подтверждаются без revalidation. GET выполняется на серверном старте и при смене сессии; браузерный startup использует переданный снимок. Команда ждёт подтверждённую Cart.version по сокету перед следующей записью.
- Авторизация определяется штатным SessionRuntimeStateInterface. Профиль хранится в ApplicationStore по ключу ProfileEntity. Потеря авторизации отменяет чтения/записи Cart, очищает корзину и освобождает socket subscriptions.
- Персонализации и обратная связь добавления находятся в OfferPurchase; OfferDetailsComponent получает блок покупки через slot. Заказ и резервирование на фронте не реализованы.
- Kit подключать через публичные entrypoints `@sellgar/kit`, `@sellgar/kit/theme.css` и экспорты шрифтов.
- Изображения витрины используют Image из @library/design: next/image с оптимизацией, стабильной областью, лоадером и состоянием ошибки из кита. Разрешённые источники optimizer заданы в clients/desktop/next.config.ts; изображения публичные и не требуют cookie.
- Проверки: `yarn typecheck`, `yarn lint`, `yarn test:storefront`, `yarn build:desktop_ui`.
- Framework и kit коммитить в собственных repositories до обновления gitlinks desktop; затем обновлять workspace pointer.
- Перед изменением Next.js читай `clients/desktop/AGENTS.md` и bundled docs Next.

## Оформление кода

- Prettier задаёт отступы в 2 пробела, одинарные кавычки, trailing commas и ширину строки 120.
- Группировать импорты с пустой строкой между группами: side-effect imports, `node:`, внешние пакеты, `@sellgar/*`, workspace-пакеты (`@library/*`, `@page/*` и другие), относительные импорты. Внутри группы порядок задаёт `simple-import-sort`; порядок side-effect imports сохранять.
- Отделять блок импортов от объявления, методы и поля класса друг от друга пустой строкой. Декораторы оставлять вместе с их объявлением.
- Внутри метода отделять подготовку значений от следующего этапа и `return` пустой строкой. Связанные последовательные объявления могут оставаться одним блоком.
- Публичные методы располагать перед приватными деталями в порядке чтения сценария. Не вводить комментарии-разделители вместо понятной структуры.
- `yarn format` запускает ESLint autofix для группировки и пустых строк, затем Prettier. `yarn lint` проверяет эти правила без записи. Обе команды ограничены собственными `clients`, `layouts`, `library/design`, `library/domain`, `modules`, `pages`, `widgets`; nested framework/kit и generated output исключены.

## Категории просмотра товара

- `categories` карточки загружаются существующим OfferDetailsController вместе с предложением.
- Каждая категория содержит `categoryUuid` и `items` — актуальный путь от корня до листа из Store.
- Показывать все пути отдельными строками, с переносами длинных названий; без категорий скрывать блок.
- Не выбирать основную ветку и не передавать навигационный контекст категории в URL товара.

## Композиция страницы предложения

- Над основным Card: группа Breadcrumb путей и h1. Длинное название свободно переносится без фиксированной высоты. Breadcrumb использует wrap для длинных путей; без категорий остаётся Каталог → название товара.
- В основном Card две колонки: галерея без миниатюр слева; учётные записи с индивидуальной ценой и покупкой справа. На узком экране колонки складываются вертикально.
- Название текущего исполнения находится слева в верхней строке правой колонки, напротив бренда. Эта строка входит в блок покупки и не занимает общую строку Grid; галерея начинается от верхнего края основного Card. На узком экране название и бренд идут после галереи, перед покупкой. Отдельного якоря в блоке покупки нет.
- Под покупкой показана временная нейтральная информация: срок и стоимость доставки и выбор способа оплаты уточняются при оформлении. Это текстовая заглушка до подключения условий заказа, без обещаний сроков, стоимости или гарантии.
- Строка «Ещё от» находится в правом верхнем углу колонки покупки, напротив названия исполнения. NavLink из @sellgar/app/next ведёт на CatalogRoute с query `brandCode`: при наличии логотипа показывает только изображение, иначе имя бренда через Typography. aria-label всегда содержит название бренда. Typography из кита задаёт caption-l для подписи; высота логотипа var(--numbers-14), ширина auto сохраняет пропорции. StoreOfferMapper упорядочивает brand.images по sortOrder и разрешает URL через Config.getImageUrl. Логотип использует Image из кита, фотографии товара — Image из @library/design. Без логотипа сохраняется название бренда без заглушки; вложенных button внутри ссылки нет.
- CatalogController валидирует brandCode и categoryUuid из loader props.searchParams и передаёт строку/массив через StoreService и StoreGateway в `/v1/products`. Фильтрация и обход потомков категории принадлежат SQL Store; frontend не отбирает предложения повторно. Повторённые query-параметры обозначают несколько брендов/категорий. Каталог показывает активное ограничение и ссылку «Все товары» для сброса; фильтры сохраняются при прямом открытии URL и Back/Forward, могут применяться совместно.
- Категории в хлебных крошках карточки ведут на `/?categoryUuid=<uuid>`, включая конечную категорию. Последним текущим элементом Breadcrumb служит название товара; заголовок товара сохраняет своё место под крошками. Пути и названия приходят из Store через Client gateway; дерево категорий frontend не вычисляет.
- Длинное описание в «О товаре» ограничено пятью строками через ExpandableText из design; кнопки «Читать полностью»/«Свернуть» не меняют размер caption-l и состав характеристик. Короткий текст отображается без кнопки. Раскрытие привязано к UUID предложения.
- Галерея использует kit Image с fit=contain, для нескольких изображений — kit Button.Icon и индикатор позиции. Пустое изображение заменяется инициалами через Typography.
- Связанные варианты показаны отдельным дополнительным блоком «Смотрите также» сразу после основного Card с галереей и покупкой, перед «О товаре». siblingOffers приходит из BFF без текущего предложения, в порядке Store; пустой список скрывает блок. Используется ProductCard из @library/design в режиме compact: изображение, название товара, название варианта и диапазон цены, без бренда. Название товара занимает одну строку с многоточием и доступно полностью через title. Число колонок автоматически определяется доступной шириной при минимальной ширине карточки 280px; на узком экране одна колонка. Вся карточка ведёт на отдельный офер; текущий в список не входит.
- Учётные записи образуют единый список без заголовков колонок, с тонкими разделителями border-base-divider и без отдельных залитых карточек. Строки используют column subgrid: уточнения, индивидуальная цена, действие покупки и кнопка информации справа. Кнопка «В корзину» и QuantityStepper размера md занимают общий слот шириной var(--numbers-128) и высотой var(--numbers-32), чтобы смена состояния не сдвигала колонки. Уточнения сохраняют порядок position, разделены «·» и переносятся без обрезки. Контейнер шириной до 360px переносит уточнения над ценой и действием; высоты строк независимы. Без уточнений остаются две колонки: цена слева, действие справа, без текстовой заглушки. Количество записей не меняет оформление и размер контрола. Артикул доступен в kit ToolTip по наведению/фокусу на Button.Icon с InformationLineIcon размера xs; интерактивные действия в tooltip не добавлять. Постоянное количество «В наличии» не показывается; inventory.available продолжает ограничивать добавление. aria-label записи без уточнений использует артикул.
- Описание и атрибуты product/variant объединены в одном Card «О товаре» ниже галереи и покупки: сначала описание товара и отличающееся описание варианта, затем список свойств без дополнительного видимого заголовка. При отсутствии обоих видов данных блок скрывается. Описание использует Typography caption-l/regular и text-base-primary, сохраняет переносы строк; ширина текста ограничена var(--numbers-640). Свойства товара и текущего варианта объединяются в один список без подзаголовков «Товар»/«Вариант»: сначала свойства товара, затем варианта, с сохранением порядка каждого набора и без удаления совпадающих кодов. Несколько выбранных опций разделяются запятой и пробелом. CSS multi-column автоматически балансирует две колонки, на узком экране одну; порядок чтения сверху вниз, затем следующая колонка. Каждая пара название/значение неделима между колонками (break-inside: avoid) и использует отдельный Grid из трёх колонок: название, декоративная точечная линия, значение. Текстовые колонки имеют ширины по содержимому; название сохраняет минимальную ширину по самому длинному слову, длинное значение переносится в оставшейся области. Линия занимает свободное место с минимумом var(--numbers-64); высоты соседних колонок списка не связываются общей сеткой строк. Typography: общий заголовок «О товаре» body-s, названия caption-m/regular, значения caption-m/semi-bold; размеры и вес шрифта не переопределяются CSS. Строка и её три ячейки используют div; декоративная линия скрыта от accessibility tree через aria-hidden.
- Видимые компоненты — Card, Breadcrumb, Image, Badge, Typography, Button и QuantityStepper из @sellgar/kit. Собственный CSS отвечает за композицию и токены; внутренние стили кита не переопределять.

## Общая сессия посетителя

- Next proxy отвечает за renewal и доставку HttpOnly Set-Cookie в тот же SSR-запрос и браузер. Он не готовит профиль или business snapshot. ResolveAuthStateInitializer читает ProfileService и записывает ProfileEntity в ApplicationStore; framework transfer восстанавливает стор и штатную фазу авторизации до browser startup без повторного GET профиля.
- Идентификатор устройства хранится в cookie sellgar.deviceUuid и зеркалируется в прежний localStorage. SSR transport пересылает cookie/user-agent/x-device-id только запросам с withSession; публичный каталог не получает credentials.
- Public context: sessionUuid, nullable userUuid, expiresAt. Секрет остаётся только в HttpOnly cookie; ownerUuid и lifecycle команды не приходят на frontend.
- Session/login/logout сериализованы Web Locks между вкладками. BroadcastChannel уведомляет о смене контекста; подписчики сбрасывают персональные данные при новом sessionUuid или отсутствующей сессии.
- Bootstrap и активность видимой вкладки продлевают гостевой срок; фонового heartbeat нет. Пассивные socket tickets не считаются активностью.
- После logout старый контекст очищается даже при ошибке последующего guest bootstrap. При недоступности Identity новая гостевая идентичность не придумывается на клиенте.
- Требуются современные browser Web Locks/BroadcastChannel, HTTPS в production. Тесты приложения включены в yarn test:storefront.

- Учётные записи приходят из Store в сохранённом порядке order внутри оффера. StoreAccountingRecordEntity сохраняет order; страница не сортирует размеры, даты или UUID самостоятельно.

## Формы

- Все формы, включая поиск и фильтры, используют `react-hook-form`: `useForm`,
  `FormProvider`, `handleSubmit`; управляемые компоненты кита — `Controller` или
  `useController`, обычные inputs — `register`. Не собирать payload через
  `FormData` и не дублировать form state в `useState`.
- Использовать локальную Yup-схему с `yupResolver` и `noValidate` у формы.
  Ошибки полей отображаются через `Field.Caption`/`Caption` из кита, с
  `aria-invalid` и связью с сообщением. Не заменять их браузерными всплывающими
  сообщениями или общим уведомлением о неверно заполненном поле.
- Контроллер сохраняет сценарий, бизнес-проверки и переход после успеха.
  RHF не обращается к domain напрямую и не выполняет навигацию после submit.

## Размеры интерфейса

- Во всех собственных стилях размеры, отступы, границы и смещения задаются через существующие токены кита `var(--numbers-X)`. Литералы px разрешены только в условиях `@media`, где CSS custom properties не поддерживаются.
- Типографика задаётся компонентом Typography из кита; не перекрывать её ручным font-size в CSS. Определения токенов внутри самого кита не заменять рекурсивными ссылками.

## Формат стилей

- Для собственных компонентов использовать CSS Modules (`*.module.css`) и нативные возможности CSS. SCSS допустим только при необходимой Sass-логике; Sass-переменные не использовать. Дизайн-значения берутся из CSS custom properties кита.

- Цена записи отображается рядом с её кнопкой/степпером. В каталоге formatPrice отображает полученный priceRange: `1 000 руб. ... 3 000 руб.`; при min=max одна сумма. Frontend не вычисляет минимум/максимум и не использует цену соседней записи.
- Дробные характеристики отображаются как полученная строка `valueDecimal`.
  Удалением конечных дробных нулей при хранении владеет БД Product; на фронте
  нормализация чисел характеристик не выполняется.
- Единица характеристики приходит в `property.unit` из Product через Client gateway.
  После значения выводится `unit.symbol` с неразрывным пробелом в общем строчном потоке, без flex-gap между числом и единицей. `unitCode` — только
  идентификатор, переводы/словарь единиц на frontend не создаются. Store не хранит
  эти метаданные в своих минимальных снимках.

## Контракт CI/CD

- Отдельный Docker target `tests` и job `unit` обязательны; сборка и деплой зависят от успешных юнит-тестов.
- Миграционного образа и job нет.
- CI/CD и конфигурация описаны в разделе «CI и доставка» README. Python/smoke wrappers удалены; команды Helm/kubectl видны в общих workflows.

## Checkout

- Для подтверждения требуются телефон с кодом страны и email. Телефон — для связи
  менеджера, email — для ссылки и чека. Контакты остаются на backend и доступны сотрудникам; публичный
  OrderEntity и страница заказа не содержат телефон и email. Заказ принадлежит аккаунту покупателя;
  Client Gateway проверяет сессию и владельца, включая персональные ссылки.
- `@module/commerce` содержит три framework-единицы: CartModule, CheckoutModule, OrderModule.
  Route entries: `/cart`, `/checkout/[externalUuid]`, `/orders/[externalUuid]`. Proxy готовит сессию для всех них.
- Cart widget остаётся единственным владельцем live Cart. Экран передаёт только выбранные
  целые строки с текущими количеством/версией; сервер создаёт сохранённый черновик.
- Controllers владеют командами, стабильными commandId на повторе, navigation и обновлением
  статуса. Перед вызовом controller из effect проверять useModuleReady().
- Domain Order: Entity, abstract Service/Gateway, приватные request DTO и DI binding.
  Деньги не пересчитывать и FSM сервера не дублировать. Одинаковые response DTO запрещены.
- Personal-link token передаётся в query `access`; Order loader/action читают props.searchParams и передают ключ BFF в POST body. В публичном OrderEntity контактов нет.
  Его нет в SSR loader data; уведомления и screenshots не содержат токен.
- Тестовая оплата подтверждается Payment автоматически примерно через 10 секунд;
  для просмотра результата нужно обновить страницу. Публичного endpoint успеха нет.
  Бизнес-тесты — controllers/контракты; UI проверять вручную, без component-тестов.
- Реализация, проверки и ограничения: `docs/checkout-implementation.md`.

- `OrderEntity.management` — обязательный серверный результат изменений менеджером:
  текущие суммы/количества, исполнение и возвраты. Snapshot и исходные цены сохраняются.
  UI только форматирует полученные суммы; не пересчитывает финансовые итоги.
  Периодического HTTP-опроса заказа нет; OrderObservationProvider удалён.
  Сокет заказов для клиента в этой задаче не подключён.

- Переходы после commerce actions выполняет core NavigateServiceInterface по токенам из `@library/navigation`. UI не дублирует успешные последствия action; fallback и активация принадлежат обычному core/React lifecycle.
- OrderModule использует стандартный SSR snapshot без дополнительных hydration modes.
  Query валидируется loader/action; начальный запрос при гидратации не повторяется.
  Referrer-Policy=no-referrer и private/no-store;
  Next не журналирует адреса заказов.
- Телефон оформления — InputPhone2 из кита; его raw digits преобразуются в E.164
  при отправке, проверяются controller и backend. Контакты не сериализуются в OrderEntity.

- Публичная OrderEntity идентифицируется `externalUuid` (`7K3M-9R2D`), внутреннего
  UUID заказа в ней нет. Cart → Checkout → Order передают этот код, включая
  `order-links` body; gateway DTO нормализуют регистр и добавляют дефис у восьми символов.
  Старые UUID-маршруты тестового контура не поддерживаются.

- На странице неоплаченного `ready`-заказа есть «Отменить заказ» с подтверждением
  через штатный UserRequestFeature. Presentation использует Modal и Button кита;
  контроллер сохраняет commandId на повтор, вызывает domain Order и Revalidate.
  Во время операции действия заблокированы; периодический опрос не добавляется.
  После снятия резерва результат доступен при обновлении страницы.

- Pay action принимает версию из показанного framework loader snapshot в payload,
  включая SSR-гидратацию без повторного loader. Domain передаёт PayOrderInput
  (commandId/expectedVersion) в own/linked API; при 409 контроллер выполняет
  Revalidate и предлагает проверить состав/сумму. Новую оплату автоматически
  не начинает. Повтор той же версии использует прежний commandId.

- Мини-корзина использует Typography и LinkTypography кита; CSS отвечает за композицию, цвета состояний и размеры областей, не дублирует размер/начертание шрифта. Контролы: Kit Button/Checkbox/QuantityStepper/Popover/InputPhone2/Modal/Notification. ProductCard и Next Image в library/design — композиция и технический адаптер, не копии primitives кита. Обёртки spinbutton сохраняют клавиатурный доступ QuantityStepper, чей текущий Kit API его не предоставляет.

- Пользователь запретил изменения core и исходного React-слоя. Витрина использует отдельный скопированный React adapter с Next SSR transport. Ошибки браузерных loader/активации и module fallback обрабатываются его штатным renderer-ом; ошибки серверной подготовки передаются HTTP/Next boundary.
- В SSR view читают подготовленные loader data. Методы controller через useController во время render не вызывать: View получает loader results подготовленного core-модуля. В Cart отдельный CartSelectionController владеет выбором: loader возвращает корзину, выбранные UUID и сумму серверных subtotal; action меняет выбор и ревалидирует этот loader. CartSelectionProvider в lifecycle модуля ревалидирует его при обновлении общего Cart snapshot, без повторного HTTP GET; подписка снимается при выходе. Финансовые итоги заказа остаются на backend.

- Order принимает `partially_returned` и `returned` как серверные статусы
  оформленного частичного/полного возврата. Они не вычисляются по сумме,
  refundedAmount или наличию товара на складе. Финансовый исход не подменяет их.

## Отсутствие аккаунта

- HTTP 401 при чтении профиля означает публичный просмотр. Инициализатор сохраняет отсутствие профиля в ApplicationStore; has отличает восстановленный anonymous результат от ещё не выполненной проверки. Ошибка 5xx прерывает bootstrap.
- CartProvider не загружает корзину и не открывает приватный socket до authenticated. Login обновляет ProfileEntity и затем штатную фазу авторизации, как в админке; гостевой аккаунт не создаётся.
- `/sign-in` — отдельный `@module/sign-in`: Kit Field/Input/Caption/Button, RHF/Yup. Контроллер использует AuthenticationServiceInterface и ProfileServiceInterface, ошибки HTTP возвращает в RHF root.server; общая ошибка находится под паролем. Основной вход — email/OTP; новый покупатель обязательно устанавливает пароль, существующий может выбрать пароль на шаге OTP. Владение и проверки: docs/customer-authentication.md.
- Каталог и карточка публичны. Политики в `application/routing/routes.ts` допускают вход без сессии; корзина, оформление и `/orders/:externalUuid` требуют аккаунт. Layout не владеет policy. Персональная ссылка не обходит policy и проверку владельца в Gateway.
- `@feature/authentication-required` владеет отдельным диалогом на modal-слое framework Feature. Публичный AuthenticationRequiredServiceInterface.open открывает процесс; Kit Modal содержит «Отмена» и «Войти». Контроллер фичи переходит на `/sign-in` через core NavigateServiceInterface и SignInRoute. UserRequest для этого процесса не используется.
- WidgetView отображает корзину по штатной фазе авторизации приложения. Командный guard проверяет текущую сессию перед Cart action: без неё открывает AuthenticationRequiredFeature и прекращает команду. Доступные товары остаются кликабельными после подготовки модуля; отсутствие загруженной корзины не блокирует первое добавление.

- `@widget/otp` — отдельный framework Widget с собственными controller/bindings/view. Принимает OtpProcessInterface конкретного процесса; аккаунты, сессии и навигация принадлежат вызывающему модулю. `@module/sign-in` подключает его через публичный WidgetHost из `@sellgar/app/next`.

- Loader CartSelectionController модуля `/cart` ожидает `CartWidgetServiceInterface.getCart(signal)` до формирования selection/result. Получение текущего snapshot без ожидания подготовки не является загрузкой модуля. Общий сервис объединяет параллельные запросы loader и прелоадера; готовая и восстановленная корзина не запрашивается повторно. Состояния `cart: null`/«Загружаем корзину…» не возвращаются как успешный loader result; ошибки подготовки передаются runtime.
