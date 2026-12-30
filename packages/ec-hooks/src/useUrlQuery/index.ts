import type {
  ParsedQuery,
  QueryDefaults,
  QueryParser,
  QueryPatch,
  QuerySchema,
  QueryValue,
} from './types';

const serializeValue = (value: QueryValue) => {
  const text = String(value);
  if (typeof value !== 'number' || !text.includes('e-')) {
    return text;
  }
  // Number 解析器只接受十进制。展开小数的负指数，保留原有效数字。
  const [mantissa, exponent] = String(Math.abs(value)).split('e-');
  const zeros = '0'.repeat(Number(exponent) - 1);
  return `${value < 0 ? '-' : ''}0.${zeros}${mantissa.replace('.', '')}`;
};

/** 按 URL 中的文本匹配，返回原枚举值及其字面量类型。 */
export const parseAsEnum = <const T extends readonly (string | number)[]>(values: T) => {
  return (raw: string): T[number] | undefined => {
    // 优先保留旧链接及字符串枚举的精确匹配。
    const exact = values.find((item) => {
      return String(item) === raw;
    });
    return (
      exact ??
      values.find((item) => {
        return typeof item === 'number' && serializeValue(item) === raw;
      })
    );
  };
};

const parseValue = (raw: string, parser: QueryParser) => {
  if (parser === Boolean) {
    if (raw === 'true' || raw === '1') {
      return true;
    }
    if (raw === 'false' || raw === '0') {
      return false;
    }
    return null;
  }
  if (parser === Number) {
    if (!/^[+-]?\d+(?:\.\d+)?$/.test(raw)) {
      return null;
    }
    const value = Number(raw);
    return Math.abs(value) <= Number.MAX_SAFE_INTEGER ? value : null;
  }
  return parser(raw) ?? null;
};

/** 只读取声明过的查询字段。重复参数按首值处理。 */
export function parseQuery<T extends QuerySchema>(
  schema: T,
  search: string,
): ParsedQuery<T>;

export function parseQuery(schema: QuerySchema, search: string) {
  const params = new URLSearchParams(search);
  const query: Record<string, QueryValue | null> = Object.create(null);
  for (const key of Object.keys(schema)) {
    const raw = params.get(key);
    if (raw !== null && raw !== '') {
      query[key] = parseValue(raw, schema[key]);
    }
  }
  return query;
}

// URLSearchParams 本身会把 ?key 和 ?key= 都解析成空串，保留原始片段以区分两者。
function* entries(search: string) {
  for (const part of search.replace(/^\?/, '').split('&')) {
    if (!part) {
      continue;
    }
    // Babel loose 模式会把迭代器解构编译成下标访问。
    const [[key, value]] = Array.from(new URLSearchParams(`?${part}`));
    yield { key, value: part.includes('=') ? value : undefined, part };
  }
}

const isSchema = (config: QuerySchema | QueryDefaults): config is QuerySchema => {
  return Object.values(config).some((value) => {
    return typeof value === 'function';
  });
};

export const readQuery = (config: QuerySchema | QueryDefaults = {}, search: string) => {
  if (isSchema(config)) {
    return parseQuery(config, search);
  }

  const query: QueryDefaults = Object.assign(Object.create(null), config);
  const seen = new Set<string>();
  for (const { key, value } of entries(search)) {
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    if (value === undefined) {
      delete query[key];
    } else {
      query[key] = value;
    }
  }
  return query;
};

/** 仅替换指定字段，保留其余参数的顺序、重复值及无等号形式。 */
export const updateQuery = (search: string, values: QueryPatch) => {
  const pending = new Map(Object.entries(values));
  const parts: string[] = [];

  const append = (key: string, value: QueryValue | undefined) => {
    if (value !== undefined) {
      parts.push(new URLSearchParams([[key, serializeValue(value)]]).toString());
    }
  };

  for (const { key, part } of entries(search)) {
    if (!Object.hasOwn(values, key)) {
      parts.push(part);
    } else if (pending.has(key)) {
      append(key, pending.get(key));
      pending.delete(key);
    }
  }
  for (const [key, value] of pending) {
    append(key, value);
  }
  return parts.length ? `?${parts.join('&')}` : '';
};
