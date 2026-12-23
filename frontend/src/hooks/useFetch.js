import { useCallback, useEffect, useRef, useState } from 'react';

// Loads data when the page opens and again whenever a value in "dependencies" changes.
// const { data, loading, error, reload } = useFetch(() => sourceService.list(), []);
export function useFetch(load, dependencies) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const lastRequest = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(async () => {
    const thisRequest = ++lastRequest.current;
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await load();
      // Ignore slow answers that were overtaken by a newer request
      if (thisRequest === lastRequest.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (thisRequest === lastRequest.current) setState({ data: null, loading: false, error });
    }
  }, dependencies);

  useEffect(() => {
    reload();
    return () => { lastRequest.current += 1; };
  }, [reload]);

  const setData = useCallback((data) => setState({ data, loading: false, error: null }), []);
  return { ...state, reload, setData };
}
