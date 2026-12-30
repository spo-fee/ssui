export type QueryValue = string | number | boolean;
export type QueryParser = (value: string) => QueryValue | null | undefined;
export type QuerySchema = Record<string, QueryParser>;

/** 缺失或空值为 undefined，非空但解析失败为 null。 */
export type ParsedQuery<T extends QuerySchema> = {
  readonly [K in keyof T]?: NonNullable<ReturnType<T[K]>> | null;
};

export type QueryInput<T extends QuerySchema> = {
  [K in keyof T]?: NonNullable<ReturnType<T[K]>> | undefined;
};

export type QueryDefaults<T extends object = Record<string, string>> = Partial<
  Record<keyof T, string>
>;
export type QueryPatch<T extends object = Record<string, string>> = Partial<
  Record<keyof T, QueryValue | undefined>
>;

export interface QueryOptions {
  navigateMode?: 'push' | 'replace';
}

export interface NextQueryOptions extends QueryOptions {
  shallow?: boolean;
  scroll?: boolean;
}
