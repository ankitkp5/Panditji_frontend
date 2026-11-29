import { useState, useEffect, useCallback } from 'react';
import { getErrorMessage } from '../api/client';

/**
 * Data load karne ka chhota helper: { data, loading, error, reload, refresh, setData }
 * reload  = spinner ke saath. refresh = chupchap (realtime updates ke liye).
 */
export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async (silent = false) => {
    if (!silent) { setLoading(true); setError(''); }
    try {
      setData(await fetcher());
      if (silent) setError('');
    } catch (e) {
      if (!silent) setError(getErrorMessage(e));
    } finally {
      if (!silent) setLoading(false);
    }
  }, deps);

  useEffect(() => {
    load();
  }, [load]);

  const reload = useCallback(() => load(false), [load]);
  const refresh = useCallback(() => load(true), [load]);

  return { data, loading, error, reload, refresh, setData };
}
