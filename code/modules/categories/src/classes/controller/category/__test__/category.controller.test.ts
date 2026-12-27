import 'reflect-metadata';

import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import { Collector } from '@sellgar/app';

import { type CategoryServiceInterface, StoreOfferResultEntity, type StoreServiceInterface } from '@library/domain';

import { createStoreOffer } from '../../../../../../../library/domain/src/classes/store/data/gateway/__test__/store-offer.fixture';
import { ApplicationRouteQueryService } from '../../../../../../../library/sellgar.app.ui/core/router/service/route-query-service/application-route-query.service';
import { CategoryController } from '../category.controller';
import { CategoryPathMapper } from '../mapper/category-path.mapper';
import { createTree, leafUuid, otherLeafUuid } from './category.fixture';

const signal = () => new AbortController().signal;
const fixture = (query: Record<string, unknown> = {}, nextToken: string | null = null) => {
  const readTree = mock.fn<CategoryServiceInterface['getTree']>(async () => createTree());
  const getAll = mock.fn<StoreServiceInterface['getAll']>(async () =>
    Object.assign(new StoreOfferResultEntity(), {
      items: [createStoreOffer()],
      meta: { nextToken, limit: 50 },
    }),
  );
  const routeQuery = new ApplicationRouteQueryService();

  mock.method(routeQuery, 'current', () => query);

  const controller = new CategoryController(
    { getTree: readTree },
    {
      getAll,
      findOfferByUuid: async () => {
        throw new Error('Unused');
      },
    },
    routeQuery,
    new Collector(),
  );

  return { controller, getAll, readTree };
};

afterEach(() => mock.restoreAll());

test('path resolution compares codes within each parent, retaining same-code leaves in separate branches', () => {
  const tree = createTree();
  const home = CategoryPathMapper.resolve(tree.nodes, ['dom', 'kruzhki']);
  const tourism = CategoryPathMapper.resolve(tree.nodes, ['turizm', 'kruzhki']);

  assert.equal(home.breadcrumbs.at(-1)?.uuid, leafUuid);
  assert.equal(tourism.breadcrumbs.at(-1)?.uuid, otherLeafUuid);
  assert.deepEqual(
    home.breadcrumbs.map((item) => item.code),
    ['dom', 'kruzhki'],
  );
  assert.deepEqual(home.nodes, []);
  assert.equal(tree.nodes[0].children.length, 1);

  for (const path of [
    ['kruzhki'],
    ['missing'],
    ['dom', 'missing'],
    ['dom', 'kruzhki', 'extra'],
    ['dom', '../turizm'],
  ]) {
    assert.equal(CategoryPathMapper.resolve(tree.nodes, path).found, false);
  }
});

test('catalog root and branches return category navigation without requesting products', async () => {
  for (const path of [[], ['dom']]) {
    const { controller, getAll } = fixture();
    const result = await controller.loader({ params: { path }, signal: signal() });

    assert.equal(result.found, true);
    assert.equal(result.isLeaf, false);
    assert.ok(result.nodes.length > 0);
    assert.deepEqual(result.offers, []);
    assert.equal(getAll.mock.callCount(), 0);
  }

  const empty = fixture();

  empty.readTree.mock.mockImplementation(async () => ({ nodes: [] }));
  const result = await empty.controller.loader({ params: { path: [] }, signal: signal() });

  assert.equal(result.isLeaf, false, 'an empty catalog is not a selected leaf');
  assert.deepEqual(result.nodes, []);
  assert.equal(empty.getAll.mock.callCount(), 0);
});

test('only a leaf sends its UUID to Store, combined with brands and ignoring categoryUuid query', async () => {
  const category = fixture({ brandCode: ['brand-one', 'brand-two'], categoryUuid: 'ignored-query' });
  const abort = signal();
  const selection = await category.controller.loader({ params: { path: ['dom', 'kruzhki'] }, signal: abort });

  assert.equal(selection.isLeaf, true);
  assert.deepEqual(selection.nodes, []);
  assert.deepEqual(category.getAll.mock.calls[0].arguments, [
    { brandCode: ['brand-one', 'brand-two'], categoryUuid: leafUuid, limit: 50, nextToken: undefined },
    abort,
  ]);
  assert.equal(category.readTree.mock.calls[0].arguments[0], abort);
});

test('unknown paths never fall back to an unfiltered offer request', async () => {
  const { controller, getAll } = fixture();
  const result = await controller.loader({ params: { path: ['missing'] }, signal: signal() });

  assert.equal(result.found, false);
  assert.deepEqual(result.offers, []);
  assert.equal(getAll.mock.callCount(), 0);
});

test('invalid filters and category transport errors propagate to framework', async () => {
  const invalid = fixture({ brandCode: '' });

  await assert.rejects(invalid.controller.loader({ params: { path: [] }, signal: signal() }));
  assert.equal(invalid.getAll.mock.callCount(), 0);

  const failure = fixture();

  failure.readTree.mock.mockImplementation(async () => {
    throw new Error('unavailable');
  });
  await assert.rejects(failure.controller.loader({ params: { path: [] }, signal: signal() }), /unavailable/);
  assert.equal(failure.getAll.mock.callCount(), 0);
});

test('collector appends pages for the selected category, stops at null and retries a failed cursor', async () => {
  const { controller, getAll } = fixture({}, 'next.cursor');
  const args = { params: { path: ['dom', 'kruzhki'] }, signal: signal() };

  await controller.loader(args);
  assert.equal(controller.hasMore, true);
  getAll.mock.mockImplementationOnce(async () => {
    throw new Error('retry');
  });
  await assert.rejects(controller.loader(args), /retry/);
  getAll.mock.mockImplementation(async () =>
    Object.assign(new StoreOfferResultEntity(), {
      items: [],
      meta: { nextToken: null, limit: 50 },
    }),
  );
  const result = await controller.loader(args);

  assert.equal(result.offers.length, 1);
  assert.equal(getAll.mock.calls[1].arguments[0]?.nextToken, 'next.cursor');
  assert.equal(getAll.mock.calls[2].arguments[0]?.nextToken, 'next.cursor');
  assert.equal(getAll.mock.calls[2].arguments[0]?.categoryUuid, leafUuid);
  assert.equal(controller.hasMore, false);
  await controller.loader(args);
  assert.equal(getAll.mock.callCount(), 3);
});
