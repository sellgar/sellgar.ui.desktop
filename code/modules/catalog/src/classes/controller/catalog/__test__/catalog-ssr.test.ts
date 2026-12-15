import 'reflect-metadata';

import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { type BindingRegistryInterface, NavigateServiceInterface, Route, Router, UseBindings } from '@sellgar/app';
import { Application, type ApplicationConfiguratorInterface, Module } from '@sellgar/app/next';

import { StoreOfferEntity, StoreOfferResultEntity, StoreServiceInterface } from '@library/domain';

import { createStoreOffer } from '../../../../../../../library/domain/src/classes/store/data/gateway/__test__/store-offer.fixture.ts';
import {
  type ApplicationFactory,
  startRoutingApplication,
} from '../../../../../../../library/sellgar.app.ui/next/application/runtime/routing-application';
import { ServerBridge } from '../../../../../../../library/sellgar.app.ui/next/router/bridge/route-bridge';
import { captureRoutingSnapshot } from '../../../../../../../library/sellgar.app.ui/next/router/runtime/routing-snapshot';
import { CatalogBindings } from '../../../classes.bindings.ts';
import { CatalogControllerInterface } from '../catalog-controller.interface.ts';

@UseBindings(CatalogBindings)
@Module({ view: () => null })
class TestCatalog {}

class IndexRoute {}

const createFactory =
  (getAll: StoreServiceInterface['getAll']): ApplicationFactory =>
  (context) => {
    class Bindings {
      register(registry: BindingRegistryInterface) {
        registry.bind(StoreServiceInterface).toConstantValue({
          getAll,
          async findOfferByUuid() {
            throw new Error('Unused');
          },
        });
      }
    }

    @UseBindings(Bindings)
    class TestApplication extends Application {
      protected configure(config: ApplicationConfiguratorInterface) {
        config.router(new Router({ routes: [new Route({ token: IndexRoute, load: async () => ({ TestCatalog }) })] }));
      }
    }

    return new TestApplication({ routerBridge: context!.routerBridge! });
  };

const page = (nextToken: string | null) =>
  Object.assign(new StoreOfferResultEntity(), {
    items: [createStoreOffer()],
    meta: { limit: 50, nextToken },
  });

test('SSR restores domain results and Collector cursor without another GET; navigation starts a new collection', async () => {
  const serverRead = mock.fn<StoreServiceInterface['getAll']>(async () => page('next.cursor'));
  const url = '/?brandCode=first';
  const server = await startRoutingApplication(createFactory(serverRead), {}, new ServerBridge(url));
  let serialized: string;

  try {
    serialized = JSON.stringify(captureRoutingSnapshot(server.app, url));
    assert.equal(serverRead.mock.callCount(), 1);
  } finally {
    await server.dispose();
  }
  const snapshot = JSON.parse(serialized);
  const browserRead = mock.fn<StoreServiceInterface['getAll']>(async () => page(null));
  const browser = await startRoutingApplication(
    createFactory(browserRead),
    { snapshot: snapshot.states },
    new ServerBridge(url),
    snapshot,
  );

  try {
    const runtime = browser.app.routingRuntime.getActiveRouteRuntimes()[0]!.getModuleRuntime();
    const restored = runtime.getLoaderData(CatalogControllerInterface);

    assert.ok(Array.isArray(restored));
    assert.ok(restored[0] instanceof StoreOfferEntity);
    assert.equal(browserRead.mock.callCount(), 0);
    await runtime.revalidate();
    assert.equal(browserRead.mock.calls[0].arguments[0]!.nextToken, 'next.cursor');
    assert.equal(browserRead.mock.calls[0].arguments[0]!.brandCode, 'first');
    const continued = runtime.getLoaderData(CatalogControllerInterface);

    assert.equal(continued.length, 2);
    await runtime.revalidate();
    assert.equal(browserRead.mock.callCount(), 1);
    await browser.app.getDependency(NavigateServiceInterface).to(IndexRoute, { query: { brandCode: 'second' } });
    assert.equal(browserRead.mock.callCount(), 2);
    assert.equal(browserRead.mock.calls[1].arguments[0]!.nextToken, undefined);
    assert.equal(browserRead.mock.calls[1].arguments[0]!.brandCode, 'second');
  } finally {
    await browser.dispose();
  }
});
