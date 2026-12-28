# @library/domain

- Следовать предметной структуре domain Sellgar Admin: `src/classes/<slice>/{domain,application,data}` и `src/infrastructure`.
- Catalog product/variant/property, brand и currency имеют собственных владельцев. Store владеет предложениями, учетными записями, ценами и остатками.
- Product/variant/brand/property здесь — публичные проекции client gateway. Не добавлять отсутствующие admin-only поля и команды.
- Нынешний публичный HTTP API возвращает каталог предложений через `/v1/products` и карточку через `/v1/offers/:uuid`. Эти чтения принадлежат StoreGateway; отдельные CRUD gateways без endpoints не создавать.
- StoreService.getAll принимает StoreOfferQueryInput (brandCode/categoryUuid как строку или массив, limit и nextToken) и отдельный AbortSignal. Input принадлежит StoreGateway и без дублирования используется Service; Gateway проверяет его через StoreQueryDto.
  StoreGateway передаёт фильтры через URLSearchParams; массив — повторением параметра.
  SQL-фильтрация и обход потомков категории принадлежат Store, локальный отбор предложений запрещён.
- Stable Entity/Service экспортировать через фасад предметного среза и `src/index.ts`. Другой срез использует только публичный фасад.
- Gateway/DTO/Mapper и slice bindings не экспортировать. Подключать пакет через `DomainBinding`.
- Использовать framework `@Entity`/`@EntityCollection` для стабильных идентификаторов и коллекций. UUID, даты, деньги и вложенные ответы валидировать перед возвратом.
- Service не содержит HTTP, UI loading/error flags, console reporting или SSR serialization. Ошибки проходят до owning controller.
- HTTP выполняется через RequestExecutor приложения, с объединением его signal и signal loader. RequestExecutor принадлежит framework application scope; повторно регистрировать его в домене нельзя.
- ConfigInterface реализован application host; DomainBinding регистрирует доменные срезы и HTTP client. HttpClient получает ApplicationRequestInterface из request scope фреймворка напрямую. Только при withSession и server он пересылает cookie и user-agent текущего запроса; произвольные входящие заголовки не пересылаются. В браузере cookies отправляет credentials: include, вручную заголовок cookie не задаётся. HttpClient сохраняет `cache: 'no-store'` и преобразует HTTP/transport ошибки в исключения framework.
- CartService.get возвращает CartEntity без собственного кэша/стора; changeQuantity принимает текущую CartEntity, recordUuid и quantity и выбирает add/set/remove. Service подписывается до HTTP-команды, ждёт снимок с подтверждённой cartVersion, обновляет Entity и снимает подписку. HTTP 409 обновляет Cart, сохраняя исходную ошибку. Signal отменяет ожидание; UI flags и уведомления принадлежат consuming controllers/view.
- CartEventsGateway владеет приватным socket transport, проверкой schema/version/CartEntity и подготовкой imageUrl. subscribe доступен через CartService; runtime provider владеет длительностью подписки и применяет только актуальные снимки. Ни widget, ни module не являются общим владельцем Cart.
- CartGateway владеет /v1/cart и /v1/cart/items. Публичные команды передают recordUuid, quantity и version; владелец, магазин и idempotencyKey определяются backend gateway. Ответы валидируются в CartEntity/CartItemMutationEntity, деньги сохраняются строками.
- Изображение позиции Cart берётся только из обязательного nullable relation `image` (`uuid`, nullable `fileName`). CartGateway и socket-адаптер валидируют ответ и используют Config.getImageUrl: CDN адресуется UUID, имя исходного файла — метаданные. Null означает отсутствие фото; отсутствующее поле — ошибка контракта. Старого imageUuid в frontend CartItemEntity нет. Без CDN сохраняется публичный `/v1/files/:uuid`. URL сохраняется при SSR-гидратации. Карточки Offer для миниатюр не запрашиваются. CartModule и мини-корзина показывают подготовленный imageUrl через Image из design.
- DeviceServiceInterface — технический порт; DomainBinding получает реализацию от host. HttpClient добавляет X-Device-Id и credentials для session-запросов. Сессия хранится только в HttpOnly cookie.
- OrderGateway сохраняет nullable imagePath из JSONB, готовит imageUrl через Config.getImageUrlByPath для всех возвращаемых заказов. Отсутствующий путь нормализуется в null; imageUuid не используется для восстановления фото.
- OrderService владеет storefront-контрактами черновика, подтверждения, чтения и запуска оплаты. Entity описывают сохранённый снимок соглашения; обновляемые Product/Store-проекции в Order не добавлять. DTO запросов приватны, одинаковые response DTO и Mapper не создавать.
- Цены, резерв и FSM остаются в backend. Domain не содержит UI flags, navigation, polling или имитацию успешной оплаты. Изменение складских остатков и admin-only auth/CRUD вне frontend-контракта.

- ProfileService.get читает текущего покупателя через GET /v1/auth/profile. ProfileEntity содержит UserEntity с UUID и nullable PersonEntity; admin-only поля не добавляются. Инициализатор и sign-in используют профиль через публичный фасад.
- ProfileService.update принимает UpdateProfileInput и возвращает сохранённый ProfileEntity через PATCH того же endpoint. DTO валидирует/нормализует поля, не пропускает идентификаторы аккаунта. PersonEntity — штатная Entity с identity=uuid, восстанавливается трансфером loader без ручного codec.

- ReceivingService читает доступные способы и ПВЗ текущего магазина, собирает все cursor pages. ReceivingGateway использует session GET `/v1/fulfillment/receiving-methods` и `/v1/fulfillment/pickup-points`; shop UUID клиент не передаёт. Публичные Entity содержат только display-поля. Команд сохранения получения пока нет.

- Способы Receiving имеют закрытые коды DeliveryMethodCode.Pickup/Courier, неизвестные значения отклоняются на границе. Checkout использует ПВЗ только для Pickup; Courier показывает адрес покупателя.

## Категории

Срез category содержит CategoryNodeEntity/CategoryTreeEntity и CategoryService.getTree(signal).
Gateway читает существующий /v1/categories без shopUuid/query, с RequestExecutor и
объединённым AbortSignal; каждый code обязателен и валидируется на любой глубине.
CategoryPathItemEntity в карточке предложения также сохраняет code. Сохранённые
имена/коды приходят из Store; генерации slug и фильтрации продуктов здесь нет.
