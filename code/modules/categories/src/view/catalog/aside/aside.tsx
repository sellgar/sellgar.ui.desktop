import React from 'react';

import { useParams, WidgetHost } from '@sellgar/app/next';

import type { CategoriesRoute } from '@library/navigation';
import { CategoryNavigationWidget } from '@widget/category-navigation';

import s from './default.module.css';

export const Aside: React.FC = () => {
  const params = useParams<CategoriesRoute>();
  const props = React.useMemo(() => ({ path: params.path }), [params.path]);

  return (
    <aside className={s.wrapper} aria-label="Навигация по категориям">
      <WidgetHost token={CategoryNavigationWidget} runtimeKey={params.path.join('/')} props={props} />
    </aside>
  );
};
