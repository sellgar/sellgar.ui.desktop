import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CategoryNavigationController } from '../classes/controller/category-navigation/category-navigation.controller';
import { createTree } from './category.fixture';

test('widget requests its own tree with the loader signal and resolves current and siblings under their actual parent', async () => {
  const signal = new AbortController().signal;
  let reads = 0;
  const controller = new CategoryNavigationController({
    getTree: async (received) => {
      assert.equal(received, signal);
      reads++;

      return createTree();
    },
  });
  const data = await controller.loader({ props: { path: ['dom', 'tarelki'] }, signal });

  assert.equal(reads, 1);
  assert.equal(data.parent?.code, 'dom');
  assert.equal(data.current?.code, 'tarelki');
  assert.deepEqual(
    data.siblings.map((category) => category.code),
    ['kruzhki'],
  );
  assert.deepEqual(data.parentPath, ['dom']);
});

test('the only child remains current, and identical codes in another branch do not supply its siblings', async () => {
  const controller = new CategoryNavigationController({ getTree: async () => createTree() });
  const data = await controller.loader({
    props: { path: ['turizm', 'kruzhki'] },
    signal: new AbortController().signal,
  });

  assert.equal(data.parent?.name, 'Туризм');
  assert.equal(data.current?.name, 'Походные кружки');
  assert.deepEqual(data.siblings, []);
  assert.deepEqual(data.parentPath, ['turizm']);
});

test('root categories use the catalog as their parent and expose other root categories as siblings', async () => {
  const controller = new CategoryNavigationController({ getTree: async () => createTree() });
  const data = await controller.loader({ props: { path: ['dom'] }, signal: new AbortController().signal });

  assert.equal(data.parent, null);
  assert.equal(data.current?.name, 'Дом');
  assert.deepEqual(
    data.siblings.map((category) => category.code),
    ['turizm'],
  );
  assert.deepEqual(data.parentPath, []);
});

test('empty, missing and wrong-parent paths never expose categories from an unrelated branch', async () => {
  const controller = new CategoryNavigationController({ getTree: async () => createTree() });

  for (const path of [[], ['missing'], ['turizm', 'tarelki'], ['dom', 'kruzhki', 'missing']]) {
    const data = await controller.loader({ props: { path }, signal: new AbortController().signal });

    assert.deepEqual(data, { parent: null, current: null, siblings: [], parentPath: [] });
  }
});

test('tree failures and cancellation propagate to the widget runtime', async () => {
  const failure = new Error('tree unavailable');
  const controller = new CategoryNavigationController({
    getTree: async () => {
      throw failure;
    },
  });

  await assert.rejects(controller.loader({ props: { path: ['dom'] }, signal: new AbortController().signal }), failure);
  const abort = new AbortController();
  const cancelled = new CategoryNavigationController({
    getTree: async (signal) => {
      signal?.throwIfAborted();

      return createTree();
    },
  });

  abort.abort();
  await assert.rejects(cancelled.loader({ props: { path: ['dom'] }, signal: abort.signal }), { name: 'AbortError' });
});
