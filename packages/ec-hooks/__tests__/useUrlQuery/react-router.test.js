const React = require('react');
const { act, render } = require('@testing-library/react');
const {
  MemoryRouter,
  useLocation,
  useNavigate,
  useNavigationType,
} = require('react-router-dom');
const { useUrlQuery, parseAsEnum } = require('../../src/react-router');

const schema = { id: Number, active: parseAsEnum(['1', '2', '3']), enabled: Boolean };

const mount = (options, config, search = '?id=7&active=4&extra=yes') => {
  const current = {};
  const Probe = () => {
    current.result = useUrlQuery(config, options);
    current.location = useLocation();
    current.navigate = useNavigate();
    current.action = useNavigationType();
    return null;
  };
  const entry = {
    pathname: '/rules',
    search,
    hash: '#detail',
    state: { from: 'list' },
  };
  render(
    React.createElement(
      MemoryRouter,
      { initialEntries: [entry] },
      React.createElement(Probe),
    ),
  );
  return current;
};

it('pushes a typed patch and restores the previous URL when navigating back', () => {
  const current = mount(undefined, schema);
  expect(current.result).toHaveLength(2);
  expect(current.result[0]).toEqual({ id: 7, active: null });
  act(() => {
    current.result[1]({ active: '2', enabled: false });
  });
  expect(current.action).toBe('PUSH');
  expect(current.result[0]).toEqual({ id: 7, active: '2', enabled: false });
  expect(current.location).toMatchObject({
    pathname: '/rules',
    hash: '#detail',
    state: { from: 'list' },
  });
  expect(new URLSearchParams(current.location.search).get('extra')).toBe('yes');
  act(() => {
    current.navigate(-1);
  });
  expect(current.result[0]).toEqual({ id: 7, active: null });
});

it('replaces without adding a history entry', () => {
  const current = mount({ navigateMode: 'replace' }, schema);
  act(() => {
    current.result[1]({ active: undefined });
  });
  expect(current.action).toBe('REPLACE');
  expect(current.result[0]).toEqual({ id: 7 });
});

it('reads all fields as strings and accepts scalar updates without a schema', () => {
  const current = mount();
  expect(current.result[0]).toEqual({ id: '7', active: '4', extra: 'yes' });
  act(() => {
    current.result[1]({ id: 0, enabled: false, extra: undefined });
  });
  expect(current.result[0]).toEqual({ id: '0', active: '4', enabled: 'false' });
});

it('only applies defaults to missing fields and keeps the first decoded key', () => {
  const current = mount(
    undefined,
    { active: '1', name: 'demo', source: 'list' },
    '?%61ctive&active=2&name=&tag=a+b&tag=c&__proto__=ok',
  );
  expect(current.result[0].active).toBeUndefined();
  expect(current.result[0].name).toBe('');
  expect(current.result[0].source).toBe('list');
  expect(current.result[0].tag).toBe('a b');
  expect(current.result[0].__proto__).toBe('ok');
  act(() => {
    current.result[1]({ other: true });
  });
  expect(current.result[0].active).toBeUndefined();
  expect(current.location.search).toContain('%61ctive&active=2&name=&tag=a+b&tag=c');
});

it('restores a string default after deleting all overrides with replace', () => {
  const current = mount(
    { navigateMode: 'replace' },
    { active: '1' },
    '?active=2&active=3',
  );
  expect(current.result[0].active).toBe('2');
  act(() => {
    current.result[1]({ active: undefined });
  });
  expect(current.action).toBe('REPLACE');
  expect(current.location.search).toBe('');
  expect(current.result[0]).toEqual({ active: '1' });
});
