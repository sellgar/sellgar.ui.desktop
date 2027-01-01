import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { instanceToPlain } from 'class-transformer';

import { type BindingRegistryInterface, NavigateServiceInterface, param, segments, UseBindings } from '@sellgar/app';
import {
  Application,
  type ApplicationConfiguratorInterface,
  type ApplicationFactory,
  Module,
  Route,
  Router,
} from '@sellgar/app/next';

import { CategoryNodeEntity, ConfigInterface } from '@library/domain';
import { CategoriesRoute } from '@library/navigation';

import { CategoryBinding } from '../../../../../../library/domain/src/classes/category/category.binding';
import { createStoreOffer } from '../../../../../../library/domain/src/classes/store/data/gateway/__test__/store-offer.fixture';
import { StoreBinding } from '../../../../../../library/domain/src/classes/store/store.binding';
import { HttpClientInterface } from '../../../../../../library/domain/src/infrastructure/http-client/http-client.interface';
import { startRoutingApplication } from '../../../../../../library/sellgar.app.ui/next/application/runtime/routing-application';
import { ServerBridge } from '../../../../../../library/sellgar.app.ui/next/router/bridge/route-bridge';
import { captureRoutingSnapshot } from '../../../../../../library/sellgar.app.ui/next/router/runtime/routing-snapshot';
import { CategoriesBindings } from '../../../../../../modules/categories/src/classes/classes.bindings';
import {
  createTree,
  leafUuid,
  otherLeafUuid,
} from '../../../../../../modules/categories/src/classes/controller/category/__test__/category.fixture';
import { CategoryControllerInterface } from '../../../../../../modules/categories/src/classes/controller/category/category-controller.interface';

const categoryImageUuid = '10000000-0000-4000-8000-000000000005';

const invalidCodes = [undefined, null, '', 'UPPER', 'bad/path', '..', 'a'.repeat(257)];

for (const path of [
  '',
  '/dom',
  '/dom/kruzhki',
  '/turizm/kruzhki',
  '/missing',
  '/dom/missing',
  '/kruzhki',
  ...invalidCodes.map((_code, index) => '/invalid-code-' + index),
]) {
  test(`category SSR ${path || '/'} resolves direct framework URL and hydrates without extra HTTP`, async () => {
    @UseBindings(CategoriesBindings)
    @Module({ view: () => null })
    class TestCategoryModule {}

    const reads: URL[] = [];
    const url = '/catalog' + path;

    class Bindings {
      register(registry: BindingRegistryInterface) {
        new CategoryBinding().register(registry);
        new StoreBinding().register(registry);
        registry.bind(ConfigInterface).toConstantValue({
          getGatewayUrl: () => 'http://gateway.test',
          getPublicGatewayUrl: () => 'http://gateway.test',
          getImageUrl: (uuid: string) => 'http://image.test/' + uuid,
          getImageUrlByPath: () => 'http://image.test',
          getSocketGatewayUrl: () => 'http://socket.test',
        });
        registry.bind(HttpClientInterface).toConstantValue({
          get: async (request) => {
            reads.push(request);
            if (request.pathname === '/v1/categories') {
              const tree = instanceToPlain(createTree());

              tree.nodes[0].images = [
                {
                  imageUuid: categoryImageUuid,
                  source: 's3',
                  path: 'images/category.png',
                  fileName: 'category.png',
                  sortOrder: 0,
                },
              ];

              if (path.startsWith('/invalid-code-'))
                tree.nodes[0].children[0].code = invalidCodes[Number(path.slice('/invalid-code-'.length))];

              return tree;
            }

            if (request.pathname === '/v1/products')
              return { items: [instanceToPlain(createStoreOffer())], meta: { limit: 50, nextToken: null } };

            throw new Error('Unexpected HTTP request');
          },
          request: async () => {
            throw new Error('Unexpected mutation');
          },
        });
      }
    }
    @UseBindings(Bindings)
    class TestApplication extends Application {
      protected configure(app: ApplicationConfiguratorInterface) {
        app.router(
          new Router({
            routes: [
              new Route({
                token: CategoriesRoute,
                address: segments('catalog', param('[[...path]]')),
                load: async () => ({ TestCategoryModule }),
              }),
            ],
          }),
        );
      }
    }
    const factory: ApplicationFactory = (context) => {
      const app = new TestApplication({ routerBridge: context!.routerBridge! });

      app.reporter([]);

      return app;
    };

    if (path.startsWith('/invalid-code-')) {
      const failed = await startRoutingApplication(factory, {}, new ServerBridge(url));

      try {
        assert.throws(() => captureRoutingSnapshot(failed.app, url));
        assert.equal(reads.filter((request) => request.pathname === '/v1/products').length, 0);
      } finally {
        await failed.dispose();
      }

      return;
    }

    const server = await startRoutingApplication(factory, {}, new ServerBridge(url));
    let browser: Awaited<ReturnType<typeof startRoutingApplication>> | undefined;
    const browserBridge = new ServerBridge(url);

    try {
      const snapshot = JSON.parse(JSON.stringify(captureRoutingSnapshot(server.app, url)));
      const beforeHydration = reads.length;

      browser = await startRoutingApplication(factory, { snapshot: snapshot.states }, browserBridge, snapshot);
      assert.equal(reads.length, beforeHydration);
      const route = browser.app.routingRuntime.getActiveRouteRuntimes().at(-1)!;
      const restored = route
        .getModuleRuntime()
        .getLoaderData<Awaited<ReturnType<CategoryControllerInterface['loader']>>>(CategoryControllerInterface);
      const valid = !['/missing', '/dom/missing', '/kruzhki'].includes(path);

      assert.equal(restored.found, valid);
      assert.equal(reads.filter((request) => request.pathname === '/v1/products').length, restored.isLeaf ? 1 : 0);
      if (path === '') {
        assert.ok(restored.nodes[0] instanceof CategoryNodeEntity);
        assert.equal(restored.nodes[0].images[0].imageUuid, categoryImageUuid);
        assert.equal(restored.nodes[0].images[0].fileName, 'category.png');
        assert.equal(restored.nodes[0].images[0].imageUrl, 'http://image.test/images/category.png');
      }

      if (path === '/dom/kruzhki') assert.equal(reads[1].searchParams.get('categoryUuid'), leafUuid);

      if (!valid) assert.deepEqual(restored.offers, []);

      if (path === '') {
        const navigate = browser.app.getDependency(NavigateServiceInterface);

        for (const branch of [
          { code: 'dom', uuid: leafUuid },
          { code: 'turizm', uuid: otherLeafUuid },
        ]) {
          await navigate.to(CategoriesRoute, { params: { path: [branch.code, 'kruzhki'] } });
          const page: Awaited<ReturnType<CategoryControllerInterface['loader']>> = browser.app.routingRuntime
            .getActiveRouteRuntimes()
            .at(-1)!
            .getModuleRuntime()
            .getLoaderData(CategoryControllerInterface);

          assert.equal(page.breadcrumbs.at(-1)?.uuid, branch.uuid);
          assert.equal(page.offers.length, 1, 'navigation must reset previous category collector');
          assert.equal(reads.at(-1)?.searchParams.get('categoryUuid'), branch.uuid);
          assert.equal(browserBridge.url, '/catalog/' + branch.code + '/kruzhki');
        }
        const beforeOverview = reads.filter((request) => request.pathname === '/v1/products').length;

        for (const path of [[], ['dom']]) {
          await navigate.to(CategoriesRoute, { params: { path } });
          const page: Awaited<ReturnType<CategoryControllerInterface['loader']>> = browser.app.routingRuntime
            .getActiveRouteRuntimes()
            .at(-1)!
            .getModuleRuntime()
            .getLoaderData(CategoryControllerInterface);

          assert.equal(page.isLeaf, false);
          assert.deepEqual(page.offers, [], 'returning from a leaf must not expose the previous product list');
          assert.equal(reads.filter((request) => request.pathname === '/v1/products').length, beforeOverview);
        }
        const beforeInvalid = reads.filter((request) => request.pathname === '/v1/products').length;

        await navigate.to(CategoriesRoute, { params: { path: ['dom', 'unknown'] } });
        assert.equal(reads.filter((request) => request.pathname === '/v1/products').length, beforeInvalid);
      }
    } finally {
      await browser?.dispose();
      await server.dispose();
    }
  });
}
