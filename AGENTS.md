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
- Ширина и центрирование области, куда RootLayout выводит модули, принадлежат самому layout. Каталог, товар, корзина, оформление и заказ заполняют эту область без собственных общих max-width. Ограничения узких форм входа/профиля и внутренних блоков остаются у этих компонентов.
- Корневой layout владеет Scrollbar из кита на высоту viewport. Документ не прокручивается; внутренние списки, включая мини-корзину, используют свои Scrollbar по необходимости.
- `library/domain` следует структуре domain админки: предметные срезы store, cart, product, variant, property, brand, currency, meta; публичные Service/Entity, внутренние Gateway/Mapper и инфраструктура Config/HttpClient. Подключение — только через `DomainBinding`.
- Контроллеры внедряют `StoreServiceInterface`; gateway валидирует внешние ответы через class-transformer/class-validator. CatalogController возвращает только StoreOfferEntity[] из штатного Collector, который хранит nextToken. Фильтры объявлены через @Query(); navigate.to начинает новую выборку без queryKey в controller. SSR-сериализация доменных значений каталога принадлежит framework transfer. Технические ошибки loader передаются framework runtime без failedToLoad; HTTP 404 карточки остаётся предусмотренным состоянием отсутствующего предложения. Запросы выполняются через RequestExecutor и используют `cache: 'no-store'` и AbortSignal loader.
- View читает данные через `useLoaderData()`; начальная гидратация воспроизводит серверный snapshot.
- `pages/home` владеет композицией каталога и просмотром предложения. Общие компоненты витрины находятся в `library/design` (`@library/design`); каталог использует `ProductCard` через публичный фасад пакета. Подготовка данных и ссылок остаётся у страницы, design не зависит от domain, modules или widgets.
- Offer соответствует связи Store–Variant. Цена относится к учётной записи; priceRange оффера приходит из Store. Артикул, уточнения
  и доступное количество находятся в `records[]`, не у offer или catalog variant.
- Публичный Store API отбирает записи с `inventory.available > 0` в SQL.
  Не дублировать фильтрацию остатков на фронте.
- Каждая доступная учетная запись имеет кнопку «В корзину» при нуле и QuantityStepper из kit после добавления. Кнопка использует size=sm, style=secondary, target=default. Минус при количестве 1 удаляет последнюю штуку; клавиатура степпера — ArrowUp/ArrowDown. После смены кнопки и степпера фокус сохраняется на действии этой записи. На странице товара каждая запись имеет собственное действие. В каталоге CartAction при нескольких записях открывает Modal кита с выбором и отдельным управлением количеством для каждой записи; при одной записи добавляет её сразу.
  Уточнения — произвольные строки,
  не превращать их в фиксированные размеры/цвета.
- Product/Variant properties: определения полей, типизированные `values[]`, опции
  с `code`, дополнения `TEXT/COLOR/IMAGE`. `ICON` — режим TEXT, не вид свойства.
- Изображения variant, дополнений options и Cart разрешаются через единый Config.getImageUrl. Config получает CDN URL от host; UI не собирает адреса самостоятельно.
- CartService предоставляет get(signal), changeQuantity(input, signal) и subscribe. Input команды содержит CartEntity, recordUuid и quantity; service выбирает add/set/remove и использует текущую версию позиции. HTTP-подтверждение не завершает action: service ждёт соответствующую Cart.version через socket, включая событие до HTTP-ответа; отмена освобождает подписку.
- При HTTP 409 CartService перечитывает Cart и обновляет живые Entity; исходная ошибка команды сохраняется. Применение снимка проверяет версию каждого экземпляра через предикат updateEntity; устаревшие события не откатывают количество.
- CartWidget — единственный владелец данных и команд корзины. CartProvider подключает подготовленный runtime в RootLayout; CartWidget показывает мини-корзину, CartAction встраивается в ProductCard через слот action. OfferDetails и CartModule читают тот же CartEntity и вызывают команды через публичный useCart из @widget/cart. Другие представления не создают Cart loader/action и не вызывают CartService. Выбор позиций для оформления и создание заказа остаются у CartModule. Общего CartStore или application snapshot нет.
- DesktopApplication подключает NotificationFeature через @sellgar/app/next и регистрирует общий NotificationView. Owning controller сообщает об ошибке команды один раз через NotificationServiceInterface; отмена при смене сессии не создаёт уведомление. Загрузка и ошибки loader принадлежат runtime; pending и error action читаются через useSubmit.
- CartPreloadProvider готовит CartWidget через WidgetPreloader в общем parent Route; @UseBindings виджета регистрирует его локальные controllers. Loader запрашивает Cart только при authenticated. Штатный transfer сохраняет loader result, браузер восстанавливает CartEntity без startup GET. Смена сессии пересоздаёт route-owned экземпляры и отменяет старые операции.
- В шапке RootLayout остаются соседние WidgetHost CartWidget и UserWidget. CartProvider ограничен содержимым страницы; весь layout и шапку им не оборачивать. Его WidgetHost использует уже подготовленный CartWidget с той же owner identity. Fallback/exception управляются WidgetHost. CartUpdatesProvider принадлежит виджету и владеет единственной socket-подпиской; SSR и anonymous не подписываются. Выход немедленно освобождает подписку, dispose повторно безопасен.
- Страница товара и диалог выбора в каталоге используют один CartPurchase из виджета; прежний OfferPurchase перенесён из pages/home. CartPurchase получает данные и change из контекста виджета. CartQuantityController виджета проверяет session phase до обращения к домену; anonymous открывает AuthenticationRequiredFeature без HTTP. Pending, направление и активная запись принадлежат виджету.
- HttpClient отправляет cookie и X-Device-Id для запросов корзины. BrowserDeviceService хранит только идентификатор устройства, а credential сессии остается в HttpOnly cookie. Контроллеры и Input корзины не получают ownerUuid, shopUuid или ключи внутренних команд.
- Processing в view берётся из useSubmit общего controller. На время команды виджет публикует busy как защиту внутренних вызовов и метаданные activeRecordUuid/pendingAction/error. При первом добавлении Button показывает inProcess. pendingAction задаёт направление спиннера: QuantityStepper.loadingAction заменяет нажатый плюс/минус, сохраняя число и размеры. Занятость передаётся через aria-busy/aria-disabled и отключает действия; повторные команды блокируются общим сервисом. Остаток ограничивает дальнейшее добавление.
- CartEventsGateway внутри domain использует @library/socket-io: приватный /socket.io/carts, cookie-based ticket, cart.created/updated/closed/projection.updated, replay и ACK. schemaVersion=2 проверяется как CartEntity; adapter готовит imageUrl. Provider применяет проверенный снимок через updateEntity(CartEntity, snapshot, accepts), view использует reactive. Retained v1 notifications подтверждаются без HTTP.
- Авторизация определяется штатным SessionRuntimeStateInterface. Профиль хранится в ApplicationStore по ключу ProfileEntity. Потеря авторизации отменяет чтения/записи Cart, очищает корзину и освобождает socket subscriptions.
- Уточнения и обратная связь добавления находятся в CartPurchase виджета; OfferDetailsComponent получает блок покупки через slot. Заказ и резервирование на фронте не реализованы.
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
- Категории в хлебных крошках карточки ведут на `/catalog/<code всех родителей>/<code>`, включая конечную категорию, через CategoriesRoute. Последним текущим элементом Breadcrumb служит название товара; заголовок товара сохраняет своё место под крошками. Пути и названия приходят из Store через Client gateway; дерево категорий frontend не вычисляет.
- Галерея использует kit Image с fit=contain, для нескольких изображений — kit Button.Icon и индикатор позиции. Пустое изображение заменяется инициалами через Typography.
- Связанные варианты показаны отдельным дополнительным блоком «Смотрите также» сразу после основного Card с галереей и покупкой, перед блоком информации о товаре. siblingOffers приходит из BFF без текущего предложения, в порядке Store; пустой список скрывает блок. Используется ProductCard из @library/design в режиме compact: изображение, название товара, название варианта и диапазон цены, без бренда. Название товара занимает одну строку с многоточием и доступно полностью через title. Число колонок автоматически определяется доступной шириной при минимальной ширине карточки 280px; на узком экране одна колонка. Вся карточка ведёт на отдельный офер; текущий в список не входит.
- Учётные записи образуют единый список без заголовков колонок, с тонкими разделителями border-base-divider и без отдельных залитых карточек. Строки используют column subgrid: уточнения, индивидуальная цена, действие покупки и кнопка информации справа. Кнопка «В корзину» и QuantityStepper размера md занимают общий слот шириной var(--numbers-128) и высотой var(--numbers-32), чтобы смена состояния не сдвигала колонки. Уточнения сохраняют порядок position, разделены «·» и переносятся без обрезки. Контейнер шириной до 360px переносит уточнения над ценой и действием; высоты строк независимы. Без уточнений остаются две колонки: цена слева, действие справа, без текстовой заглушки. Количество записей не меняет оформление и размер контрола. Артикул доступен в kit ToolTip по наведению/фокусу на Button.Icon с InformationLineIcon размера xs; интерактивные действия в tooltip не добавлять. Постоянное количество «В наличии» не показывается; inventory.available продолжает ограничивать добавление. aria-label записи без уточнений использует артикул.
- Частный `pages/home/src/offer-details/details` получает product/variant и размещает полное Markdown-описание, затем компактные характеристики в одной Card. Пустые секции скрываются; пустая Card не создаётся. Подписи секций доступны через aria-label, видимых заголовков, вкладок и сворачивания нет. Описание использует `@sellgar/kit/md`, сравнивает строки после trim и не повторяет совпадающее описание варианта. Характеристики используют dl/dt/dd, две колонки на desktop и одну на mobile, точечные линии между названием и значением; обе Typography — caption-l, название regular/secondary, значение semi-bold/primary. Подробности композиции, владение и путь теста форматтера: [details/AGENTS.md](code/pages/home/src/offer-details/details/AGENTS.md).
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
- Стили приложения и прикладных пакетов переведены на CSS. PostCSS подключён в
  `clients/desktop/postcss.config.mjs` через `@sellgar/kit/postcss`; цепочку кита в
  приложении не дублировать. `@sellgar/app` и его проверки слоёв также используют
  CSS; зависимости от Sass в приложении и фреймворке нет.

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
- `@module/cart`, `@module/checkout` и `@module/order` — независимые packages с собственными CartModule, CheckoutModule и OrderModule. Каждый facade экспортирует только свою декларацию; routes импортируют их напрямую. Общие OrderItems принадлежат @page/order, денежное форматирование — @library/design. Сквозные checkout tests принадлежат application host.
  Route entries: `/cart`, `/checkout/[externalUuid]`, `/orders/[externalUuid]`. Proxy готовит сессию для всех них.
- CartModule самостоятельно загружает CartEntity, меняет количество через собственный controller и передаёт выбранные целые строки с ожидаемыми версиями в OrderService. Выбор строк — локальное UI-состояние модуля; снимок Cart хранится только в loader result.
- Строка CartModule показывает фото через Image из @library/design: область 80 × 80, на узком экране 64 × 64, fit=contain. При отсутствии изображения используется штатная ImageLineIcon; название остаётся отдельной ссылкой. URL готовится доменным Cart adapter одинаково для HTTP и socket, view не запрашивает каталог. При узкой области цена и количество переходят под описание; выбор товара и серверные суммы не меняются.
- Controllers владеют командами, стабильными commandId на повторе, navigation и обновлением
  статуса. Перед вызовом controller из effect проверять useModuleReady().
- Изображения позиций Order читаются только из сохранённого `snapshot.items[].imagePath`. OrderGateway валидирует путь и готовит imageUrl через Config.getImageUrlByPath во всех ответах, включая команды и персональные ссылки; общий OrderItems показывает фото 80/64 или заглушку. Старые снимки без пути остаются без фото, imageUuid и текущий каталог не используются для восстановления. Config присоединяет путь к CDN origin; без CDN использует публичный file endpoint по тому же сохранённому пути.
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
- В SSR view читают подготовленные loader data. Controller methods через useController во время render не вызываются. В Cart выбор строк не перезапускает loader/HTTP; выбранная сумма складывается точно из серверных subtotal, недоступные/удалённые строки не участвуют. Финансовые итоги заказа остаются на backend.

- Order принимает `partially_returned` и `returned` как серверные статусы
  оформленного частичного/полного возврата. Они не вычисляются по сумме,
  refundedAmount или наличию товара на складе. Финансовый исход не подменяет их.

## Отсутствие аккаунта

- `/profile` — отдельный защищённый `@module/profile`, доступный из виджета пользователя. Loader берёт PersonEntity из подготовленного ApplicationStore без второго GET; SSR transfer восстанавливает Entity или null. Action сохраняет UpdateProfileInput через ProfileService, обновляет ProfileEntity в ApplicationStore и ревалидирует только свой controller. Форма RHF/Yup использует компоненты кита; ФИО, дата рождения и пол необязательны. Сохранение не меняет логин/пароль или сессию. Отмена action после выхода не восстанавливает прежний профиль.

- `@widget/user` подключается рядом с CartWidget через WidgetHost; RootLayout подготавливает его UserPreloadProvider. Профиль читается из ApplicationStore без HTTP. Вход сохраняет текущую страницу; выход выполняется widget action через AuthenticationServiceInterface.signOut, очищает ApplicationStore после успешного ответа и вызывает setAnonymous. Политики приложения управляют дальнейшей навигацией. Детали: code/widgets/user/README.md.
- Docker stage tests запускает test:storefront и framework test:next; CI блокирует публикацию при нарушении контракта слоёв frame < modal < notification. Проверки CSS принадлежат Next OverlayLayerHost, а runtime-переходы после выхода — виджету пользователя.

- HTTP 401 при чтении профиля означает публичный просмотр. Инициализатор сохраняет отсутствие профиля в ApplicationStore; has отличает восстановленный anonymous результат от ещё не выполненной проверки. Ошибка 5xx прерывает bootstrap.
- Cart loaders и CartUpdatesProvider не обращаются к приватной корзине до authenticated. Login обновляет ProfileEntity и штатную фазу авторизации, как в админке; гостевой аккаунт не создаётся.
- `/sign-in` — отдельный `@module/sign-in`: Kit Field/Input/Caption/Button, RHF/Yup. Контроллер использует AuthenticationServiceInterface и ProfileServiceInterface, ошибки HTTP возвращает в RHF root.server; общая ошибка находится под паролем. Основной вход — email/OTP; новый покупатель обязательно устанавливает пароль, существующий может выбрать пароль на шаге OTP. Владение и проверки: docs/customer-authentication.md.
- Каталог и карточка публичны. Политики в `application/routing/routes.ts` допускают вход без сессии; корзина, оформление и `/orders/:externalUuid` требуют аккаунт. Layout не владеет policy. Персональная ссылка не обходит policy и проверку владельца в Gateway.
- `@feature/authentication-required` владеет отдельным диалогом на modal-слое framework Feature. Публичный AuthenticationRequiredServiceInterface.open открывает процесс; Kit Modal содержит «Отмена» и «Войти». Контроллер фичи переходит на `/sign-in` через core NavigateServiceInterface и SignInRoute. UserRequest для этого процесса не используется.
- WidgetView читает CartEntity из своего loader; anonymous получает null. Доступные товары OfferDetails кликабельны после подготовки модуля: action проверяет сессию и открывает диалог входа без попытки отправить команду.

- `@widget/otp` — отдельный framework Widget с собственными controller/bindings/view. Принимает OtpProcessInterface конкретного процесса; аккаунты, сессии и навигация принадлежат вызывающему модулю. `@module/sign-in` подключает его через публичный WidgetHost из `@sellgar/app/next`.

- Страница /cart получает готовую корзину из useCart виджета. Собственного Cart loader и независимого HTTP-чтения у модуля нет; SSR и hydration используют единственный loader result CartWidget.

## Модуль категорий

`@module/categories` использует CategoriesRoute и framework param('[[...path]]'):
/catalog — всё дерево первого уровня, /catalog/a/b — категория по полной цепочке code.
Шапка «Весь каталог» ведёт на /catalog; главная / сохраняет CatalogRoute и прежние query.
Корень показывает группы разделов с подкатегориями, ветви — выбор подкатегории,
только конечная категория — товары по UUID. Корень и ветви не запрашивают товары. Неизвестная
цепочка даёт предусмотренное состояние отсутствия категории, без выдачи всех товаров.
Подробнее — code/modules/categories/AGENTS.md. Framework, kit и Next business routes
для этого модуля не изменяются.

## Доменные ссылки на изображения

Сохранённое вложение передаёт source=s3|external, path, fileName и локальный imageUuid.
UUID не использовать как File lookup/URL. S3 URL — CDN /files/<path>, external URL — path.
Brand/Category допускают максимум одну запись; Variant — несколько. Существующие
FormData сохраняют метаданные ссылки. Framework/Kit и дерево компонентов не меняются.
