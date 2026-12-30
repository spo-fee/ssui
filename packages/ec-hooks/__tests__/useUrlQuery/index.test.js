const { parseAsEnum, parseQuery, updateQuery } = require('../../src');

const schema = {
  id: Number,
  name: String,
  enabled: Boolean,
  active: parseAsEnum(['1', '2', '3']),
  state: parseAsEnum([0, 1]),
};

it('reads only configured fields, keeps the first duplicate and preserves falsy values', () => {
  expect(
    parseQuery(schema, '?id=0&name=007&enabled=false&active=2&active=3&state=0&extra=a'),
  ).toEqual({
    id: 0,
    name: '007',
    enabled: false,
    active: '2',
    state: 0,
  });
});

it('distinguishes empty and missing fields from malformed inputs', () => {
  const result = parseQuery(schema, '?id=&enabled&active=4&state=none');
  expect(result.id).toBeUndefined();
  expect(result.name).toBeUndefined();
  expect(result.enabled).toBeUndefined();
  expect(result.active).toBeNull();
  expect(result.state).toBeNull();
});

it.each(['12abc', 'NaN', 'Infinity', '9007199254740992', ' ', '0x1', '1e3', '.5', '1.'])(
  'rejects invalid number %p',
  (id) => {
    expect(parseQuery(schema, 'id=' + encodeURIComponent(id)).id).toBeNull();
  },
);

it.each([
  ['true', true],
  ['1', true],
  ['false', false],
  ['0', false],
  ['yes', null],
])('parses boolean %s', (value, expected) => {
  expect(parseQuery(schema, 'enabled=' + value).enabled).toBe(expected);
});

it('supports a field parser that rejects negative or fractional IDs', () => {
  const config = {
    id: (raw) => {
      return /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw))
        ? Number(raw)
        : undefined;
    },
  };
  expect(parseQuery(config, '?id=123').id).toBe(123);
  expect(parseQuery(config, '?id=-1').id).toBeNull();
  expect(parseQuery(config, '?id=1.5').id).toBeNull();
});

it('merges and deletes keys without destroying arrays or double encoding text', () => {
  const search = updateQuery('?id=3&tag=a&tag=b&time=1', {
    id: 0,
    name: '中 +&',
    enabled: false,
    time: undefined,
  });
  expect(parseQuery(schema, search)).toEqual({ id: 0, name: '中 +&', enabled: false });
  expect(new URLSearchParams(search).getAll('tag')).toEqual(['a', 'b']);
  expect(new URLSearchParams(search).has('time')).toBe(false);
  expect(updateQuery('?id=3', { id: undefined })).toBe('');
});

it('preserves bare parameters and replaces every occurrence of a decoded key', () => {
  expect(updateQuery('?flag&empty=&%69d=1&id=2&tag=%2B', { id: 0, 'a b': '' })).toBe(
    '?flag&empty=&id=0&tag=%2B&a+b=',
  );
});
