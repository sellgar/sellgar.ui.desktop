import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  ApplicationStoreInterface,
  type BindingRegistryInterface,
  NotificationServiceInterface,
  UseBindings,
} from '@sellgar/app';
import {
  Application,
  type ApplicationConfiguratorInterface,
  type ApplicationFactory,
  Route,
  Router,
} from '@sellgar/app/next';

import { ConfigInterface, PersonEntity, ProfileEntity } from '@library/domain';
import { ProfileModule } from '@module/profile';

import { ProfileBinding } from '../../../../../../library/domain/src/classes/profile/profile.binding';
import { HttpClientInterface } from '../../../../../../library/domain/src/infrastructure/http-client/http-client.interface';
import { startRoutingApplication } from '../../../../../../library/sellgar.app.ui/next/application/runtime/routing-application';
import { ServerBridge } from '../../../../../../library/sellgar.app.ui/next/router/bridge/route-bridge';
import { captureRoutingSnapshot } from '../../../../../../library/sellgar.app.ui/next/router/runtime/routing-snapshot';
import { ProfileControllerInterface } from '../../../../../../modules/profile/src/classes/controller/profile/profile-controller.interface';
import { ResolveAuthStateInitializer } from '../../initializers/resolve-auth-state.initializer';

const UUID = '00000000-0000-4000-8000-000000000001';

for (const missing of [false, true]) {
  test(`profile SSR restores ${missing ? 'an empty' : 'a populated'} profile and saves without a second GET`, async () => {
    let reads = 0;
    let writes = 0;
    const person = { uuid: UUID, name: 'Buyer', surname: null, patronymic: null, birthday: null, sex: null };

    class Bindings {
      register(registry: BindingRegistryInterface) {
        new ProfileBinding().register(registry);
        registry.bind(ConfigInterface).toConstantValue({
          getGatewayUrl: () => 'http://gateway.test',
          getPublicGatewayUrl: () => 'http://gateway.test',
          getImageUrl: () => 'http://image.test',
          getImageUrlByPath: (path) => `https://cdn.example.test${path}`,
          getSocketGatewayUrl: () => 'http://socket.test',
        });
        registry.bind(NotificationServiceInterface).toConstantValue({ show: () => ({ id: 'saved', close() {} }) });
        registry.bind(HttpClientInterface).toConstantValue({
          get: async () => {
            throw new Error('Unexpected GET');
          },
          request: async (_url, input) => {
            if (input.method === 'GET') {
              reads++;

              return { user: { uuid: UUID }, person: missing ? null : person };
            }

            writes++;

            return { user: { uuid: UUID }, person: { ...person, name: Reflect.get(input.body!, 'name') } };
          },
        });
      }
    }
    @UseBindings(Bindings)
    class TestApplication extends Application {
      protected configure(app: ApplicationConfiguratorInterface) {
        app.initializers([ResolveAuthStateInitializer]);
        app.router(new Router({ routes: [new Route({ load: async () => ({ ProfileModule }) })] }));
      }
    }
    const factory: ApplicationFactory = (context) => new TestApplication({ routerBridge: context!.routerBridge! });
    const server = await startRoutingApplication(factory, {}, new ServerBridge('/'));
    let browser;

    try {
      const snapshot = JSON.parse(JSON.stringify(captureRoutingSnapshot(server.app, '/')));

      browser = await startRoutingApplication(factory, { snapshot: snapshot.states }, new ServerBridge('/'), snapshot);
      assert.equal(reads, 1);
      const route = browser.app.routingRuntime.getActiveRouteRuntimes()[0]!;
      const runtime = route.getModuleRuntime();
      const restored = runtime.getLoaderData(ProfileControllerInterface);

      assert.equal(restored === null, missing);
      if (!missing) assert.ok(restored instanceof PersonEntity);

      await route.action(ProfileControllerInterface, { name: 'Updated' });
      assert.equal(writes, 1);
      assert.equal(reads, 1);
      assert.equal(runtime.getLoaderData<PersonEntity>(ProfileControllerInterface).name, 'Updated');
      assert.equal(browser.app.getDependency(ApplicationStoreInterface).get(ProfileEntity)?.person?.name, 'Updated');
    } finally {
      await browser?.dispose();
      await server.dispose();
    }
  });
}
