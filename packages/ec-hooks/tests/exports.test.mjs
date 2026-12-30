import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const root = dirname(require.resolve('ec-hooks/package.json'));

for (const entry of ['index', 'react-router', 'next']) {
  const id = entry === 'index' ? 'ec-hooks' : `ec-hooks/${entry}`;

  test(`${id} loads both ESM and CommonJS without a bundler`, async () => {
    assert.equal(fileURLToPath(import.meta.resolve(id)), join(root, 'es', entry + '.js'));
    assert.equal(require.resolve(id), join(root, 'lib', entry + '.js'));
    const esm = await import(id);
    const cjs = require(id);
    for (const api of [esm, cjs]) {
      assert.equal(api.parseQuery({ id: Number }, '?id=7').id, 7);
      assert.equal(
        api.updateQuery('?flag&id=7&tag=a&tag=b', { id: 8 }),
        '?flag&id=8&tag=a&tag=b',
      );
      assert.equal('default' in api, false);
      assert.equal(typeof api.parseAsEnum, 'function');
      if (entry === 'index') {
        assert.equal('useUrlQuery' in api, false);
      } else {
        assert.equal(typeof api.useUrlQuery, 'function');
      }
    }
  });

  test(`${id} resolves declarations matching the NodeNext module format`, () => {
    for (const [mode, dir] of [
      [ts.ModuleKind.ESNext, 'es'],
      [ts.ModuleKind.CommonJS, 'lib'],
    ]) {
      const { resolvedModule } = ts.resolveModuleName(
        id,
        fileURLToPath(import.meta.url),
        {
          moduleResolution: ts.ModuleResolutionKind.NodeNext,
          module: ts.ModuleKind.NodeNext,
        },
        ts.sys,
        undefined,
        undefined,
        mode,
      );
      assert.equal(resolvedModule?.resolvedFileName, join(root, dir, entry + '.d.ts'));
    }
  });
}

test('Umi can resolve the React Router entry without reading exports', () => {
  const dir = join(root, 'react-router');
  assert.equal(require.resolve(dir), require.resolve('ec-hooks/react-router'));
  const { module } = require(join(dir, 'package.json'));
  assert.equal(
    join(dir, module),
    fileURLToPath(import.meta.resolve('ec-hooks/react-router')),
  );
});
