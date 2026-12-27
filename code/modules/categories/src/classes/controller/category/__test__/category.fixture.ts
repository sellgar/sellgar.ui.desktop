import { plainToInstance } from 'class-transformer';

import { CategoryTreeEntity } from '@library/domain';

export const rootUuid = '10000000-0000-4000-8000-000000000001';
export const leafUuid = '10000000-0000-4000-8000-000000000002';
export const otherRootUuid = '10000000-0000-4000-8000-000000000003';
export const otherLeafUuid = '10000000-0000-4000-8000-000000000004';
export const createTree = () =>
  plainToInstance(CategoryTreeEntity, {
    nodes: [
      {
        uuid: rootUuid,
        code: 'dom',
        name: 'Дом',
        children: [{ uuid: leafUuid, code: 'kruzhki', name: 'Кружки', children: [] }],
      },
      {
        uuid: otherRootUuid,
        code: 'turizm',
        name: 'Туризм',
        children: [{ uuid: otherLeafUuid, code: 'kruzhki', name: 'Кружки', children: [] }],
      },
    ],
  });
