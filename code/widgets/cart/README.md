# Cart widget

CartWidget подключается через WidgetHost, CartPreloadProvider использует штатный WidgetPreloader. Его локальные bindings подключены декларацией @UseBindings, публичный фасад содержит только CartWidget и CartPreloadProvider.

Loader CartController возвращает CartEntity для authenticated и null для anonymous. Ошибка загрузки передаётся runtime; WidgetHost управляет fallback/exception. Штатный SSR transfer восстанавливает Entity без повторного browser GET. Специальных application states, сериализаторов, hydration API или CartStore нет.

View читает useLoaderData, reactive наблюдает CartEntity. Количество меняет локальный CartQuantityController через CartService.changeQuantity; useSubmit предоставляет pending/error. Направление спиннера и фокус принадлежат UI. Контролы QuantityStepper сохраняют удаление при количестве 1 и восстановление фокуса после удаления строки.

CartModule и OfferDetails имеют собственные controllers и loader results. Они не зависят от виджета. Общий CartService выбирает доменную команду и ожидает подтверждённую Cart.version по socket; после HTTP 409 обновляет Cart. Подписка освобождается при отмене и завершении команды.

Общая доставка принадлежит CartUpdatesProvider родительского layout, а transport — CartEventsGateway доменного пакета. Provider применяется только в authenticated browser runtime, проверяет жизненный цикл и обновляет живые CartEntity через updateEntity с защитой от старых версий. Private socket и HTTP используют существующую cookie-сессию.
