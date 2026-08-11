export type ViewKey = 'overview' | 'earth' | 'life' | 'culture' | 'society' | 'food' | 'knowledge' | 'saved'

export type FeedState<T> = {
  data: T
  loading: boolean
  error: string | null
  updatedAt: Date | null
  isFallback: boolean
}

export type GeoSignal = {
  id: string
  kind: 'quake' | 'wildfire' | 'storm' | 'volcano' | 'flood' | 'other'
  title: string
  latitude: number
  longitude: number
  date: string
  magnitude?: number
  detail: string
  source: 'NASA EONET' | 'USGS'
  url?: string
}

export type SpeciesRecord = {
  id: string
  scientificName: string
  commonName: string
  country: string
  locality: string
  date: string
  image?: string
  latitude?: number
  longitude?: number
  kingdom?: string
}

export type CultureItem = {
  id: string
  source: 'The Met' | 'Library of Congress'
  title: string
  creator: string
  date: string
  image?: string
  detail: string
  url: string
  tags: string[]
}

export type IndicatorPoint = { year: string; value: number | null }

export type IndicatorSeries = {
  code: string
  name: string
  unit: string
  color: string
  values: IndicatorPoint[]
}

export type FoodProduct = {
  id: string
  name: string
  brand: string
  image?: string
  nutriScore: string
  novaGroup?: number
  calories?: number
  sugars?: number
  proteins?: number
  labels: string[]
}

export type KnowledgeNode = {
  id: string
  label: string
  description: string
  url: string
}

export type SavedItem = {
  id: string
  type: string
  title: string
  subtitle: string
  image?: string
  url?: string
  savedAt: string
}
