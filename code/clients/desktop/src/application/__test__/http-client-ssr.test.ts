import 'reflect-metadata';

import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';

import { type BindingRegistryInterface, UseBindings } from '@sellgar/app';
import { Application, type ApplicationConfiguratorInterface, Module, Route, Router } from '@sellgar/app/next';

import { DeviceServiceInterface } from '@library/domain';

import { HttpClientBinding } from '../../../../../library/domain/src/infrastructure/http-client/http-client.binding';
import { HttpClientInterface } from '../../../../../library/domain/src/infrastructure/http-client/http-client.interface';
import { startRoutingApplication } from '../../../../../library/sellgar.app.ui/next/application/runtime/routing-application';
import { ServerBridge } from '../../../../../library/sellgar.app.ui/next/router/bridge/route-bridge';
import { captureRoutingSnapshot } from '../../../../../library/sellgar.app.ui/next/router/runtime/routing-snapshot';

@Module({ view: () => null })
class TestModule {}

class Bindings {
  register(registry: BindingRegistryInterface) {
    new HttpClientBinding().register(registry);
    registry.bind(DeviceServiceInterface).toConstantValue({ getUniqueId: () => 'request-device' });
  }
}

@UseBindings(Bindings)
class TestApplication extends Application {
  protected configure(config: ApplicationConfiguratorInterface) {
    config.router(new Router({ routes: [new Route({ load: async () => ({ TestModule }) })] }));
  }
}

test('SSR HTTP requests use their framework request context and exclude credentials from public requests and transfer', async () => {
  const server = createServer((request, response) => {
    response.setHeader('Content-Type', 'application/json');
    response.end(
      JSON.stringify({
        cookie: request.headers.cookie ?? null,
        userAgent: request.headers['user-agent'] ?? null,
        device: request.headers['x-device-id'] ?? null,
        authorization: request.headers.authorization ?? null,
      }),
    );
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();

  assert.ok(address && typeof address !== 'string');
  const url = new URL(`http://127.0.0.1:${address.port}/profile`);
  const applications: Awaited<ReturnType<typeof startRoutingApplication>>[] = [];

  try {
    for (const user of ['first', 'second']) {
      applications.push(
        await startRoutingApplication(
          (context) => new TestApplication({ routerBridge: context!.routerBridge! }),
          { request: { headers: { cookie: `session=${user}`, 'user-agent': user, authorization: 'not-forwarded' } } },
          new ServerBridge('/'),
        ),
      );
    }

    const responses = await Promise.all(
      applications.map(({ app }) =>
        app.getDependency(HttpClientInterface).request(url, { method: 'GET', withSession: true }),
      ),
    );

    assert.deepEqual(
      responses,
      ['first', 'second'].map((user) => ({
        cookie: `session=${user}`,
        userAgent: user,
        device: 'request-device',
        authorization: null,
      })),
    );

    const publicResponse = await applications[0].app.getDependency(HttpClientInterface).get(url);

    assert.equal(Reflect.get(publicResponse as object, 'cookie'), null);
    assert.equal(Reflect.get(publicResponse as object, 'device'), null);
    for (const { app } of applications) {
      const snapshot = JSON.stringify(captureRoutingSnapshot(app, '/'));

      assert.equal(snapshot.includes('session=first'), false);
      assert.equal(snapshot.includes('session=second'), false);
      assert.equal(snapshot.includes('not-forwarded'), false);
    }
  } finally {
    try {
      await Promise.all(applications.map(({ dispose }) => dispose()));
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    }
  }
});
