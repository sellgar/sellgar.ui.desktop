# Виджет пользователя

`@widget/user` подключается через `WidgetHost` в корневом layout рядом с корзиной.
`UserPreloadProvider` подготавливает его в scope того же route, поэтому контрол
присутствует в SSR-разметке. Профиль берётся из ApplicationStore по ProfileEntity;
виджет не загружает профиль и не создаёт собственный store или session provider.

Без профиля кнопка «Войти» открывает SignInRoute через NavigateServiceInterface
с сохранением текущей страницы. После входа штатная смена сессии пересоздаёт
route и виджет. Для авторизованного покупателя Popover показывает имя из Person
(или «Личный кабинет») и кнопку «Выйти».

UserController выполняет выход через AuthenticationServiceInterface.signOut.
После успешного POST /v1/auth/logout он очищает ApplicationStore и переводит
SessionRuntimeStateInterface в anonymous, как logout controller админки.
Маршрутизацией после выхода управляют политики приложения. При ошибке серверного
запроса профиль и состояние сессии сохраняются; повтор доступен из Popover.

Состояние выполнения и ошибки принадлежат widget action и читаются через useSubmit.
Виджет экспортирует только UserWidget и UserPreloadProvider.
