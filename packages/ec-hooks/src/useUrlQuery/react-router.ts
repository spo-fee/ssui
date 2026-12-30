import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { readQuery, updateQuery } from './index';
import type {
  ParsedQuery,
  QueryDefaults,
  QueryInput,
  QueryOptions,
  QueryPatch,
  QuerySchema,
} from './types';

export function useUrlQuery<T extends QuerySchema>(
  schema: T,
  options?: QueryOptions,
): readonly [ParsedQuery<T>, (values: QueryInput<T>) => void];
export function useUrlQuery<T extends object = Record<string, string>>(
  initialValues?: QueryDefaults<T>,
  options?: QueryOptions,
): readonly [QueryDefaults<T>, (values: QueryPatch<T>) => void];

export function useUrlQuery(
  config?: QuerySchema | QueryDefaults,
  { navigateMode = 'push' }: QueryOptions = {},
) {
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();
  const query = useMemo(() => {
    return readQuery(config, search);
  }, [config, search]);

  const setQuery = useCallback(
    (values: QueryPatch) => {
      navigate(
        { pathname, search: updateQuery(search, values), hash },
        { replace: navigateMode === 'replace', state },
      );
    },
    [navigate, pathname, search, hash, state, navigateMode],
  );

  return [query, setQuery] as const;
}
