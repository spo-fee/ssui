const React = require('react');
const { render } = require('@testing-library/react');
const { renderToString } = require('react-dom/server.node');
const { RouterContext } = require('next/dist/shared/lib/router-context.shared-runtime');
const { useUrlQuery, parseAsEnum } = require('../../src/next');

const schema = { id: Number, active: parseAsEnum(['1', '2', '3']) };
let router;
let result;

const Probe = ({ options, config }) => {
  result = useUrlQuery(config, options);
  return React.createElement('span', null, result[0].active ?? 'empty');
};

const page = (options, config = schema) => {
  return React.createElement(
    RouterContext.Provider,
    { value: { ...router } },
    React.createElement(Probe, { options, config }),
  );
};

beforeEach(() => {
  router = {
    isReady: true,
    pathname: '/rules/[id]',
    query: { id: '7', active: '2' },
    asPath: '/rules/7?active=2&source=list#section?x',
    push: jest.fn().mockResolvedValue(true),
    replace: jest.fn().mockResolvedValue(true),
  };
});

it('only exposes prototype-named fields when they are present in the URL', () => {
  const fields = { constructor: String, toString: String, ['__proto__']: String };
  const expectMissing = () => {
    for (const key of Object.keys(fields)) {
      expect(result[0][key]).toBeUndefined();
    }
  };
  renderToString(page(undefined, fields));
  expectMissing();
  router.isReady = false;
  const view = render(page(undefined, fields));
  expectMissing();
  router.isReady = true;
  router.asPath = '/rules/7?constructor=a&toString=b&__proto__=c';
  view.rerender(page(undefined, fields));
  expect(result[0].constructor).toBe('a');
  expect(result[0].toString).toBe('b');
  expect(result[0].__proto__).toBe('c');
});

it('avoids reading the browser URL during SSR and waits for the router', () => {
  expect(renderToString(page())).toContain('empty');
  router.isReady = false;
  const view = render(page());
  expect(result[0]).toEqual({});
  result[1]({ active: '1' });
  expect(router.push).not.toHaveBeenCalled();
  router.isReady = true;
  view.rerender(page());
  expect(result).toHaveLength(2);
  expect(result[0]).toEqual({ active: '2' });
  router.asPath = '/rules/7?active=4';
  view.rerender(page());
  expect(result[0].active).toBeNull();
});

it('keeps dynamic path segments and hash separate from query parameters', async () => {
  render(page());
  await expect(result[1]({ active: '3' })).resolves.toBe(true);
  expect(router.push).toHaveBeenCalledWith(
    '/rules/7?active=3&source=list#section?x',
    undefined,
    { shallow: true, scroll: false },
  );
});

it('supports replace and removal of the last key', () => {
  router.asPath = '/rules/7?active=2#intro';
  render(page({ navigateMode: 'replace', shallow: false, scroll: true }));
  result[1]({ active: undefined });
  expect(router.replace).toHaveBeenCalledWith('/rules/7#intro', undefined, {
    shallow: false,
    scroll: true,
  });
});

it('waits for readiness before applying string defaults and excludes path variables', () => {
  const defaults = { active: '1', enabled: 'false' };
  expect(renderToString(page(undefined, defaults))).toContain('empty');
  router.isReady = false;
  const view = render(page(undefined, defaults));
  expect(result[0]).toEqual({});
  router.isReady = true;
  view.rerender(page(undefined, defaults));
  expect(result[0]).toEqual({ active: '2', source: 'list', enabled: 'false' });
  router.asPath = '/rules/7?active=&enabled';
  view.rerender(page(undefined, defaults));
  expect(result[0].active).toBe('');
  expect(result[0].enabled).toBeUndefined();
  router.asPath = '/rules/7';
  view.rerender(page(undefined, defaults));
  expect(result[0]).toEqual(defaults);
});

it('reads and replaces untyped parameters without a config', async () => {
  const Plain = () => {
    result = useUrlQuery(undefined, { navigateMode: 'replace' });
    return null;
  };
  render(
    React.createElement(
      RouterContext.Provider,
      { value: router },
      React.createElement(Plain),
    ),
  );
  expect(result[0]).toEqual({ active: '2', source: 'list' });
  await expect(result[1]({ active: undefined, enabled: false })).resolves.toBe(true);
  expect(router.replace).toHaveBeenCalledWith(
    '/rules/7?source=list&enabled=false#section?x',
    undefined,
    { shallow: true, scroll: false },
  );
});
