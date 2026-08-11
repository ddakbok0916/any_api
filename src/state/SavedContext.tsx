import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { SavedItem } from '../types'

type SavedContextValue = {
  items: SavedItem[]
  save: (item: Omit<SavedItem, 'savedAt'>) => void
  remove: (id: string) => void
  isSaved: (id: string) => boolean
  clear: () => void
}

const SavedContext = createContext<SavedContextValue | null>(null)
const STORAGE_KEY = 'orbita-saved-v1'

export function SavedProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SavedItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') }
    catch { return [] }
  })

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) }, [items])

  const value = useMemo<SavedContextValue>(() => ({
    items,
    save: (item) => setItems((current) => current.some((saved) => saved.id === item.id)
      ? current.filter((saved) => saved.id !== item.id)
      : [{ ...item, savedAt: new Date().toISOString() }, ...current]),
    remove: (id) => setItems((current) => current.filter((item) => item.id !== id)),
    isSaved: (id) => items.some((item) => item.id === id),
    clear: () => setItems([]),
  }), [items])

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
}

export function useSaved() {
  const value = useContext(SavedContext)
  if (!value) throw new Error('SavedProvider가 필요합니다.')
  return value
}
