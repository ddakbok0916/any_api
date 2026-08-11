import { useCallback, useEffect, useRef, useState } from 'react'
import type { FeedState } from '../types'

export function useFeed<T>(loader: () => Promise<T>, fallback: T, dependencies: unknown[] = []) {
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  const [state, setState] = useState<FeedState<T>>({
    data: fallback,
    loading: true,
    error: null,
    updatedAt: null,
    isFallback: false,
  })

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }))
    try {
      const data = await loaderRef.current()
      setState({ data, loading: false, error: null, updatedAt: new Date(), isFallback: false })
    } catch (error) {
      const message = error instanceof Error ? error.message : '데이터를 불러오지 못했습니다.'
      setState({ data: fallback, loading: false, error: message, updatedAt: new Date(), isFallback: true })
    }
  }, dependencies) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { void load() }, [load])

  return { ...state, reload: load }
}
