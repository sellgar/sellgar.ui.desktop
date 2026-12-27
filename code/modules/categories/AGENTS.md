# Категории витрины

- Один route-level @module/categories для /catalog и любого полного пути родителей.
  В host: CategoriesRoute + segments('catalog', param('[[...path]]')). Next только SSR.
- Domain CategoryService читает /v1/categories, Gateway валидирует вложенные code.
  CategoryPathMapper сравнивает code последовательно только среди текущих соседей.
  Нельзя искать лист глобально и терять родителей; одинаковые code в разных ветках допустимы.
- Loader возвращает plain aggregate по схеме CategoryPageEntity: крошки, прямые подкатегории,
  offers, found и isLeaf. Корень /catalog показывает разделы с подкатегориями,
  ветвь — выбор подкатегории. Только isLeaf=true загружает и показывает товары;
  пустой корень не является листом. Неизвестный путь — found=false без запроса товаров.
- Отбор продуктов/потомков выполняет Store по UUID найденной категории; query не
  может подменить этот UUID. brandCode может дополнять фильтр. Collector ведёт cursor,
  начальное состояние/ошибки/SSR snapshot принадлежат framework.
- View использует готовую композицию HomeComponent embedded и ProductCard/CartAction.
  Embedded отключает внешний заголовок/отступ, сохраняя карточки и покупку.
- Все ссылки — NavLink по CategoriesRoute с path из сохранённых code, товары по UUID.
  Родители breadcrumbs строятся из префиксов того же path. Пустые ветки остаются видимыми.
- Scope, статус просмотра отсутствующей категории и SSR такие же, как у существующей
  карточки предложения: отсутствие — предусмотренный loader result, не сетевой сбой.
- Проверки: module controller/path tests и host categories/catalog-routing.test.ts,
  typecheck/lint и browser root→branch→leaf→offer→breadcrumbs, Back/Forward/direct URL.

- Карточки разделов — отдельный CategoryCard внутри модуля, по мотивам оформления
  ProductCard: общие токены поверхности, радиусов и hover, Image из @library/design.
  ProductCard используется только для товаров. Фото категории 160 × 160 по центру,
  название Typography body-s semi-bold по центру, без резерва двух строк.
  Список подкатегорий выровнен слева и отделён штатным Divider кита.
  Без списка подкатегорий Divider не выводится. На любой глубине карточки показывают
  прямых детей страницы, а их подкатегории — ButtonLink.Anchor size=sm со стрелкой.
  Адрес дочерней ссылки включает текущий path, code карточки и code подкатегории.
  Ссылки детей находятся вне основной растянутой ссылки и выше неё по z-index.
- CategoryNode.images получает валидированные Store-метаданные; Gateway готовит
  imageUrl через существующий Config.getImageUrl, SSR переносит его без нового GET.
  При отсутствии фото выводится первая буква названия.

- Список товаров размещён в двухколоночном Catalog: слева отдельный @widget/category-navigation,
  справа Products. Ширина aside плавно меняется от 220 до 300 px (22vw), остальное занимает сетка товаров.
  До 767px aside располагается под товарами. Мобильная выдвижная панель отложена;
  кнопок открытия, Drawer и локального состояния панели здесь нет.
  CategoryNavigationProvider использует штатный WidgetPreloader для SSR с ключом текущего path;
  данные получает собственный controller виджета, модуль передаёт только path.
