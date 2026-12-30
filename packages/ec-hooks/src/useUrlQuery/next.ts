import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router.js';
import { readQuery, updateQuery } from './index';
import type {
  NextQueryOptions,
  ParsedQuery,
  QueryDefaults,
  QueryInput,
  QueryPatch,
  QuerySchema,
} from './types';

/** Next.js Pages Router。仅解析 asPath 的查询部分，避免混入动态路由参数。 */
export function useUrlQuery<T extends QuerySchema>(
  schema: T,
  options?: NextQueryOptions,
): readonly [ParsedQuery<T>, (values: QueryInput<T>) => Promise<boolean> | undefined];
export function useUrlQuery<T extends object = Record<string, string>>(
  initialValues?: QueryDefaults<T>,
  options?: NextQueryOptions,
): readonly [QueryDefaults<T>, (values: QueryPatch<T>) => Promise<boolean> | undefined];

export function useUrlQuery(
  config?: QuerySchema | QueryDefaults,
  { navigateMode = 'push', shallow = true, scroll = false }: NextQueryOptions = {},
) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(router.isReady);
  }, [router.isReady]);

  const asPath = ready && router.isReady ? router.asPath : '';
  const hashIndex = asPath.indexOf('#');
  const hash = hashIndex < 0 ? '' : asPath.slice(hashIndex);
  const path = asPath.slice(0, asPath.length - hash.length);
  const searchIndex = path.indexOf('?');
  const pathname = searchIndex < 0 ? path : path.slice(0, searchIndex);
  const search = searchIndex < 0 ? '' : path.slice(searchIndex);
  const query = useMemo(() => {
    return readQuery(asPath ? config : undefined, search);
  }, [config, search, asPath]);

  const setQuery = useCallback(
    (values: QueryPatch) => {
      if (!asPath) {
        return;
      }
      const url = `${pathname}${updateQuery(search, values)}${hash}`;
      return router[navigateMode](url, undefined, { shallow, scroll });
    },
    [router, asPath, pathname, search, hash, navigateMode, shallow, scroll],
  );

  return [query, setQuery] as const;
}
