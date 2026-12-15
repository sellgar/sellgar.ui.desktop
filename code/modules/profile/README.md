# Профиль покупателя

`ProfileModule` подключён host-маршрутом `/profile` под authenticated policy.
Вход на страницу — через «Редактировать профиль» в UserWidget.

ProfileController возвращает PersonEntity или null из ApplicationStore, уже заполненного
инициализатором. Повторного GET при входе в модуль или гидратации нет. Обычный framework
transfer восстанавливает loader data. Форма RHF/Yup редактирует ФИО, дату рождения и пол.
Все поля необязательны; null очищает поле в Identity.

Action вызывает ProfileService.update, сохраняет ответ в ApplicationStore, выполняет
штатную ревалидацию своего controller и показывает уведомление. После успеха форма
сбрасывает dirty state; при ошибке сохраняет введённые значения. AbortSignal не позволяет
возвращать персональные данные в стор после выхода.

Backend: PATCH /v1/auth/profile → identity.customer.profile.update → транзакция
Identity с версией/outbox → существующие проекции Cart/Order. Контакты заказов,
логин и пароль этим модулем не редактируются.
