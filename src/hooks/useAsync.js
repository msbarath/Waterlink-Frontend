import { useState, useEffect, useCallback, useRef } from 'react'

const swrCache = new Map()

/**
 * Async data hook with race-condition protection, unmount safety,
 * optional SWR cacheKey, and a local `mutate` helper.
 */
export function useAsync(fn, deps = [], options = {}) {
  const { cacheKey = null, enabled = true, initialData = undefined } = options
  const cached = cacheKey ? swrCache.get(cacheKey) : undefined

  const [state, setState] = useState({
    data: cached !== undefined ? cached : initialData,
    loading: enabled && cached === undefined,
    error: null,
  })

  const mountedRef = useRef(true)
  const requestIdRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const run = useCallback(async () => {
    if (!enabled) return
    const reqId = ++requestIdRef.current
    setState((s) => ({
      data: s.data,
      loading: s.data === undefined,
      error: null,
    }))
    try {
      const data = await fn()
      if (!mountedRef.current || reqId !== requestIdRef.current) return
      if (cacheKey) swrCache.set(cacheKey, data)
      setState({ data, loading: false, error: null })
    } catch (err) {
      if (!mountedRef.current || reqId !== requestIdRef.current) return
      setState((s) => ({ data: s.data, loading: false, error: err?.message || 'Something went wrong' }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, cacheKey, ...deps])

  useEffect(() => {
    run()
  }, [run])

  const mutate = useCallback(
    (updater) => {
      setState((s) => {
        const nextData = typeof updater === 'function' ? updater(s.data) : updater
        if (cacheKey) swrCache.set(cacheKey, nextData)
        return { ...s, data: nextData }
      })
    },
    [cacheKey]
  )

  return { ...state, refetch: run, mutate }
}

export function clearAsyncCache(prefix) {
  if (!prefix) {
    swrCache.clear()
    return
  }
  for (const key of swrCache.keys()) {
    if (String(key).startsWith(prefix)) swrCache.delete(key)
  }
}
