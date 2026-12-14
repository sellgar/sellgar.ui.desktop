# Вход и регистрация покупателя

Каталог и карточка товара остаются публичными. `/sign-in` имеет anonymous policy в дереве core Route; корзина, оформление и страница заказа `/orders/[externalUuid]` защищены session policy и Client Gateway SessionGuard. Персональные ссылки также требуют сессию владельца: токен сам по себе не предоставляет доступ к просмотру, оплате или отмене. Для чужого покупателя Gateway возвращает 404.

## Процесс

1. Email → `POST /v1/auth/code`.
2. OTP-виджет: шестизначный код, повторная отправка после `retryAt`, ошибки подтверждения.
3. `POST /v1/auth/code/verify` возвращает `authenticated` либо `set_password`.
4. Активный аккаунт получает сессию; frontend получает ProfileService.get(), записывает ProfileEntity в ApplicationStore и вызывает session.setAuthenticated() и переходит в каталог.
5. Новый или незавершённый аккаунт переходит к обязательной установке пароля. `POST /v1/auth/password` активирует аккаунт и выдаёт сессию.
6. На шаге OTP доступен альтернативный вход по паролю через существующий `/v1/auth/login`. Email сохраняется при переключении туда и обратно.

После перезагрузки страницы форма начинается с email. Незавершённый аккаунт сохраняется в Identity: повторное подтверждение возвращает к установке пароля. Пароль и код не сохраняются в browser storage или URL.

## Владение

- `library/domain/classes/authentication`: Service/Gateway, приватные исходящие DTO, проверенные результаты. Только Gateway знает HTTP endpoints. `otp` содержит общую Entity подтверждения.
- `@widget/otp`: самостоятельный framework Widget с собственными controller/bindings/view. Публичный `OtpProcessInterface` предоставляет текущее подтверждение, проверку и повторную выдачу. Виджет не знает об аккаунтах, навигации и источнике кода.
- `@module/sign-in`: SignInFlowService реализует контракт виджета через домен Authentication. Модуль владеет шагами, установкой пароля и успешными последствиями. Кнопка альтернативного входа принадлежит модулю.
- ResolveAuthStateInitializer использует ProfileService и ApplicationStore, как в админке. SSR transfer сохраняет профиль и фазу авторизации; browser initializer использует восстановленную запись без повторного GET. После password/OTP входа модуль получает профиль, записывает его в ApplicationStore и обновляет штатный SessionRuntimeStateInterface. Credential остаётся в HttpOnly cookie; отдельного application session service нет.
- Единственный адаптер `@sellgar/app/next` экспортирует WidgetHost из независимой копии React-renderer. Политики принадлежат Route; core и исходный react/shared не изменяются.

## Проверка

- `yarn test:storefront`, `yarn typecheck`, lint изменённых пакетов.
- Ручная проверка через Client Gateway и настоящие локальные Identity/OTP/PostgreSQL/RabbitMQ: неверный код, другой device, повторное подтверждение, обязательный пароль, повтор grant, session, logout и password login.
- Browser: email → OTP; ошибка кода; resend; обязательный пароль; переключение password/OTP; успешный OTP-вход существующего клиента с появлением корзины.

Доставка email ещё не реализована в OTP-сервисе. Локальная проверка использует его существующий `OTP_DEVELOPMENT_MODE=true` и код `000000`. Производственное подтверждение требует отдельного подключения доставки.

Диалог обязательного входа переходит на `SignInRoute` с `saveCurrentLocation: true`.
Исходный маршрут хранит core; policy `redirectToSaved()` возвращает покупателя
на него после входа, включая параметры и query. URL не содержит параметра возврата.
