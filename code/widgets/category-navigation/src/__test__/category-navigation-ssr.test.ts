import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import React from 'react';
import { renderToString } from 'react-dom/server';

import { type BindingRegistryInterface, NavigateServiceInterface, param, segments, UseBindings } from '@sellgar/app';
import {
  Application,
  type ApplicationConfiguratorInterface,
  type ApplicationFactory,
  Module,
  Route,
  Router,
  useParams,
  WidgetHost,
} from '@sellgar/app/next';

import { CategoryServiceInterface } from '@library/domain';
import { CategoriesRoute } from '@library/navigation';

import { startRoutingApplication } from '../../../../library/sellgar.app.ui/next/application/runtime/routing-application';
import { ServerBridge } from '../../../../library/sellgar.app.ui/next/router/bridge/route-bridge';
import { captureRoutingSnapshot } from '../../../../library/sellgar.app.ui/next/router/runtime/routing-snapshot';
import { CategoryNavigationProvider } from '../../../../modules/categories/src/providers/category-navigation/category-navigation.provider';
import { CategoryNavigationWidget } from '../category-navigation.widget';
import { createTree } from './category.fixture';

const Content: React.FC = () => {
  const params = useParams<CategoriesRoute>();

  return React.createElement(WidgetHost, {
    token: CategoryNavigationWidget,
    runtimeKey: params.path.join('/'),
    props: { path: params.path },
  });
};

@Module({ view: Content, providers: [CategoryNavigationProvider] })
class TestModule {}

test('widget SSR, JSON transfer and token navigation preserve current/sibling links without a hydration request', async () => {
  let reads = 0;

  class Bindings {
    register(registry: BindingRegistryInterface): void {
      registry.bind(CategoryServiceInterface).toConstantValue({
        getTree: async () => {
          reads++;

          return createTree();
        },
      });
    }
  }

  @UseBindings(Bindings)
  class TestApplication extends Application {
    protected configure(app: ApplicationConfiguratorInterface): void {
      app.components({ fallback: 'UNPREPARED_WIDGET' });
      app.router(
        new Router({
          routes: [
            new Route({
              token: CategoriesRoute,
              address: segments('catalog', param('[[...path]]')),
              load: async () => ({ TestModule }),
            }),
          ],
        }),
      );
    }
  }

  const factory: ApplicationFactory = (context) => {
    if (!context?.routerBridge) throw new Error('Missing test bridge');

    return new TestApplication({ routerBridge: context.routerBridge });
  };
  const url = '/catalog/dom/tarelki';
  const server = await startRoutingApplication(factory, {}, new ServerBridge(url));
  let browser: Awaited<ReturnType<typeof startRoutingApplication>> | undefined;
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  try {
    const ServerView = server.app.createView();
    const html = renderToString(React.createElement(ServerView));

    assert.equal(reads, 1);
    assert.doesNotMatch(html, /UNPREPARED_WIDGET/);
    assert.match(html, /href="\/catalog\/dom"/);
    assert.match(html, /href="\/catalog\/dom\/kruzhki"/);
    assert.match(html, /aria-current="page"/);
    assert.doesNotMatch(html, /href="\/catalog\/dom\/tarelki"/);
    const snapshot = JSON.parse(JSON.stringify(captureRoutingSnapshot(server.app, url)));
    const bridge = new ServerBridge(url);

    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
    browser = await startRoutingApplication(factory, { snapshot: snapshot.states }, bridge, snapshot);
    const BrowserView = browser.app.createView();

    assert.equal(renderToString(React.createElement(BrowserView)), html);
    assert.equal(reads, 1, 'hydration must restore the widget result');
    await browser.app
      .getDependency(NavigateServiceInterface)
      .to(CategoriesRoute, { params: { path: ['turizm', 'kruzhki'] } });
    const moved = renderToString(React.createElement(BrowserView));

    assert.match(moved, /Походные кружки/);
    assert.match(moved, /href="\/catalog\/turizm"/);
    assert.match(moved, /aria-current="page"/);
    assert.doesNotMatch(moved, /Тарелки|Кружки для дома|UNPREPARED_WIDGET/);
    assert.equal(reads, 2);
    assert.equal(bridge.url, '/catalog/turizm/kruzhki');
  } finally {
    await browser?.dispose();
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');

    await server.dispose();
  }
});
