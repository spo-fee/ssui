import { type NextQueryOptions, useUrlQuery as useNextQuery } from 'ec-hooks/next';
import { parseAsEnum, type QueryInput, useUrlQuery } from 'ec-hooks/react-router';

const schema = { id: Number, active: parseAsEnum(['1', '2', '3']), enabled: Boolean };

export const useCheckQuery = () => {
  const [{ id, active, enabled }, setQuery] = useUrlQuery(schema);
  const options: NextQueryOptions = { shallow: true, scroll: false };
  const [, setNextQuery] = useNextQuery(schema, options);
  const values: [
    number | null | undefined,
    '1' | '2' | '3' | null | undefined,
    boolean | null | undefined,
  ] = [id, active, enabled];
  setQuery({ id: 0, active: '3', enabled: false });
  setNextQuery({ active: undefined });
  // @ts-expect-error 不允许写入未知字段
  setQuery({ other: '1' });
  // @ts-expect-error 枚举范围外的值
  setNextQuery({ active: '4' });
  // @ts-expect-error 数字字段不能写入字符串
  setQuery({ id: '3' });
  // @ts-expect-error null 只表示解析失败，删除用 undefined
  setQuery({ active: null });
  // @ts-expect-error 读取值可能缺失或非法
  const _required: number = id;
  return values;
};

interface RuleUrlQuery {
  id?: string;
  active?: string;
}

export const useCheckPlainQuery = () => {
  const [raw, setRaw] = useUrlQuery();
  const [rule, setRule] = useUrlQuery<RuleUrlQuery>();
  const [defaults] = useNextQuery<RuleUrlQuery>({ active: '1' });
  const [plain] = useNextQuery();
  const [, replace] = useUrlQuery(undefined, { navigateMode: 'replace' });
  const target: QueryInput<typeof schema> = { id: 7, active: '2' };
  const fields: (string | undefined)[] = [raw.id, rule.id, defaults.active, plain.id];
  setRaw({ id: 7, enabled: false });
  setRule(target);
  replace({ active: undefined });
  // @ts-expect-error 普通模式读取值不能当作数字或 any
  const _id: number = raw.id;
  // @ts-expect-error 泛型字段也只会读出字符串或 undefined
  const _ruleId: number = rule.id;
  // @ts-expect-error 泛型限制可读字段
  const _other = rule.other;
  // @ts-expect-error 泛型限制可写字段
  setRule({ other: 'x' });
  // @ts-expect-error 默认值必须为字符串
  useNextQuery<RuleUrlQuery>({ active: 1 });
  // @ts-expect-error 不混用解析器和默认值
  useUrlQuery({ id: Number, active: '1' });
  // @ts-expect-error null 不可写入
  const _invalid: QueryInput<typeof schema> = { id: null };
  return fields;
};
