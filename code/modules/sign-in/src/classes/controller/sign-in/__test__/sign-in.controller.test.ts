import 'reflect-metadata';

import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

import { type BindingRegistryInterface, Feature, RevalidateServiceInterface, UseBindings } from '@sellgar/app';
import { Application, Module, Route, Router, type ApplicationConfiguratorInterface } from '@sellgar/app/next';

import { AuthenticationServiceInterface } from '@library/domain';
import { SessionAuthenticationInterface, SessionRequestError } from '@library/session';

import { SignInBindings } from '../../../classes.bindings';
import { SignInControllerInterface } from '../sign-in-controller.interface';

@Module({ view: () => null })
class TestModule {}

const INPUT = { login: 'customer@example.invalid', password: 'test-password' };
const SESSION = { sessionUuid: 'session', userUuid: 'customer', expiresAt: '2099-01-01T00:00:00Z' };

const setup = (
  login: SessionAuthenticationInterface['login'],
  revalidate: RevalidateServiceInterface['revalidate'],
) => {
  class TestBindings {
    register(registry: BindingRegistryInterface): void {
      registry.bind(SessionAuthenticationInterface).toConstantValue({ login, refresh: async () => undefined });
      registry.bind(AuthenticationServiceInterface).toConstantValue({
        requestCode: async () => {
          throw new Error('Unexpected OTP request');
        },
        verifyCode: async () => {
          throw new Error('Unexpected OTP verification');
        },
        setPassword: async () => {
          throw new Error('Unexpected password setup');
        },
      });
    }
  }

  @UseBindings(SignInBindings)
  @Feature()
  class SignInFeature {}

  @UseBindings(TestBindings)
  class TestApplication extends Application {
    protected configure(app: ApplicationConfiguratorInterface): void {
      app.router(new Router({ routes: [new Route({ load: async () => ({ TestModule }) })] }));
      app.features([SignInFeature]);
    }

    async start() {
      this.compose();
      mock.method(this.getDependency(RevalidateServiceInterface), 'revalidate', revalidate);
      await this.initialize();
    }

    signIn() {
      return this.getFeaturesRuntime().action(SignInControllerInterface, INPUT);
    }

    get operation() {
      return this.getFeaturesRuntime().getActionState(SignInControllerInterface);
    }
  }

  return new TestApplication({
    routerBridge: { runtimeRetention: 'release', initialize() {}, commit() {}, back() {}, dispose() {} },
  });
};

test('sign-in updates the session without revalidating a route that core may leave', async () => {
  const operations: string[] = [];
  const app = setup(
    async (input, signal) => {
      assert.deepEqual(input, INPUT);
      assert.ok(signal instanceof AbortSignal);
      operations.push('login');

      return SESSION;
    },
    async (token, options) => {
      assert.equal(token, SignInControllerInterface);
      assert.ok(options?.signal instanceof AbortSignal);
      operations.push('revalidate');
    },
  );

  try {
    await app.start();
    assert.equal(await app.signIn(), undefined);
    assert.deepEqual(operations, ['login']);
    assert.equal(app.operation.error, undefined);
  } finally {
    await app.dispose();
  }
});

for (const [status, message] of [
  [401, 'Неверный логин или пароль.'],
  [429, 'Слишком много попыток. Попробуйте позже.'],
  [503, 'Не удалось войти. Проверьте соединение и попробуйте ещё раз.'],
] as const) {
  test(`HTTP ${status} is a form error and does not revalidate`, async () => {
    const app = setup(
      async () => {
        throw new SessionRequestError(status);
      },
      async () => assert.fail('Unexpected revalidation'),
    );

    try {
      await app.start();
      assert.deepEqual(await app.signIn(), { error: { type: 'server', message } });
      assert.equal(app.operation.error, undefined);
    } finally {
      await app.dispose();
    }
  });
}
