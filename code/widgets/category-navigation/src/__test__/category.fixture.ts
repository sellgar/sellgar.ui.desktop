import { plainToInstance } from 'class-transformer';

import { CategoryTreeEntity } from '@library/domain';

export const createTree = () =>
  plainToInstance(CategoryTreeEntity, {
    nodes: [
      {
        uuid: '10000000-0000-4000-8000-000000000001',
        code: 'dom',
        name: 'Дом',
        images: [],
        children: [
          {
            uuid: '10000000-0000-4000-8000-000000000002',
            code: 'kruzhki',
            name: 'Кружки для дома',
            images: [],
            children: [],
          },
          { uuid: '10000000-0000-4000-8000-000000000005', code: 'tarelki', name: 'Тарелки', images: [], children: [] },
        ],
      },
      {
        uuid: '10000000-0000-4000-8000-000000000003',
        code: 'turizm',
        name: 'Туризм',
        images: [],
        children: [
          {
            uuid: '10000000-0000-4000-8000-000000000004',
            code: 'kruzhki',
            name: 'Походные кружки',
            images: [],
            children: [],
          },
        ],
      },
    ],
  });
