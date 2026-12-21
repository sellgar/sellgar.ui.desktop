import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  type BindingRegistryInterface,
  Inject,
  Provider,
  SessionRuntimeStateInterface,
  UnauthorizedException,
  UseBindings,
} from '@sellgar/app';
import { ApplicationStoreInterface } from '@sellgar/app';
import {
  Application,
  type ApplicationConfiguratorInterface,
  type ApplicationFactory,
  Module,
  Route,
  Router,
} from '@sellgar/app/next';

import { ConfigInterface, ProfileEntity } from '@library/domain';

import { ProfileBinding } from '../../../../../../library/domain/src/classes/profile/profile.binding';
import { HttpClientInterface } from '../../../../../../library/domain/src/infrastructure/http-client/http-client.interface';
import { startRoutingApplication } from '../../../../../../library/sellgar.app.ui/next/application/runtime/routing-application';
import { ServerBridge } from '../../../../../../library/sellgar.app.ui/next/router/bridge/route-bridge';
import { captureRoutingSnapshot } from '../../../../../../library/sellgar.app.ui/next/router/runtime/routing-snapshot';
import { ResolveAuthStateInitializer } from '../resolve-auth-state.initializer';

@Module({ view: () => null })
class TestModule {}

for (const authenticated of [true, false]) {
  test(`application waits for the ${authenticated ? 'authenticated' : 'anonymous'} profile before preparing providers and restores without HTTP`, async () => {
    let finish!: () => void;
    let started!: () => void;
    let reads = 0;
    let preparations = 0;
    const reading = new Promise<void>((resolve) => {
      started = resolve;
    });
    const deferred = new Promise<void>((resolve) => {
      finish = resolve;
    });

    class Bindings {
      register(registry: BindingRegistryInterface) {
        new ProfileBinding().register(registry);
        registry.bind(ConfigInterface).toConstantValue({
          getGatewayUrl: () => 'http://gateway.test',
          getPublicGatewayUrl: () => 'http://gateway.test',
          getSocketGatewayUrl: () => 'http://socket.test',
          getImageUrl: () => 'http://image.test',
          getImageUrlByPath: (path) => `https://cdn.example.test${path}`,
        });
        registry.bind(HttpClientInterface).toConstantValue({
          get: async () => {
            throw new Error('Unexpected HTTP get');
          },
          request: async () => {
            reads++;
            started();
            await deferred;
            if (!authenticated) throw new UnauthorizedException('Anonymous');

            return { user: { uuid: '00000000-0000-4000-8000-000000000001' }, person: null };
          },
        });
      }
    }
    @Provider()
    class Prepared {
      constructor(@Inject(SessionRuntimeStateInterface) private readonly session: SessionRuntimeStateInterface) {}

      prepare() {
        assert.equal(this.session.phase, authenticated ? 'authenticated' : 'anonymous');
        preparations++;
      }

      dispose() {}
    }
    @UseBindings(Bindings)
    class TestApplication extends Application {
      protected configure(config: ApplicationConfiguratorInterface) {
        config.initializers([ResolveAuthStateInitializer]);
        config.providers([Prepared]);
        config.router(new Router({ routes: [new Route({ load: async () => ({ TestModule }) })] }));
      }
    }
    const factory: ApplicationFactory = (context) => new TestApplication({ routerBridge: context!.routerBridge! });
    const preparing = startRoutingApplication(factory, {}, new ServerBridge('/'));

    await reading;
    assert.equal(preparations, 0);
    finish();
    const server = await preparing;
    let browser;

    try {
      assert.equal(preparations, 1);
      const snapshot = JSON.parse(JSON.stringify(captureRoutingSnapshot(server.app, '/')));

      browser = await startRoutingApplication(factory, { snapshot: snapshot.states }, new ServerBridge('/'), snapshot);
      assert.equal(reads, 1);
      assert.equal(preparations, 2);
      const profile = browser.app.getDependency(ApplicationStoreInterface).get(ProfileEntity);

      assert.equal(profile instanceof ProfileEntity, authenticated);
    } finally {
      await browser?.dispose();
      await server.dispose();
    }
  });
}
