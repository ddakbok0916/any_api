export type ViewKey =
  | 'overview'
  | 'earth'
  | 'climate'
  | 'life'
  | 'molecules'
  | 'culture'
  | 'research'
  | 'pulse'
  | 'society'
  | 'city'
  | 'food'
  | 'knowledge'
  | 'saved'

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

export type ClimateHour = {
  time: string
  temperature: number | null
  precipitationProbability: number | null
  pm25: number | null
}

export type PowerDay = {
  date: string
  solar: number | null
  temperature: number | null
  precipitation: number | null
}

export type ClimateBundle = {
  location: string
  latitude: number
  longitude: number
  timezone: string
  current: {
    temperature: number | null
    apparentTemperature: number | null
    windSpeed: number | null
    weatherCode: number | null
    pm25: number | null
    pm10: number | null
    ozone: number | null
    uvIndex: number | null
    europeanAqi: number | null
  }
  hourly: ClimateHour[]
  power: PowerDay[]
  sources: string[]
}

export type MoleculeRecord = {
  cid: number
  title: string
  iupacName: string
  molecularFormula: string
  molecularWeight: string
  xlogp: number | null
  hydrogenBondDonorCount: number | null
  hydrogenBondAcceptorCount: number | null
  complexity: number | null
  image: string
  url: string
}

export type WikiTrend = {
  rank: number
  title: string
  views: number
  description: string
  image?: string
  url: string
}

export type BookRecord = {
  id: string
  title: string
  authors: string[]
  year?: number
  editions: number
  subjects: string[]
  cover?: string
  url: string
}

export type PaperRecord = {
  id: string
  title: string
  authors: string[]
  year?: number
  journal: string
  citations: number
  type: string
  url: string
}

export type ArtRecord = {
  id: string
  title: string
  artist: string
  date: string
  origin: string
  medium: string
  image?: string
  url: string
}

export type ResearchBundle = {
  query: string
  books: BookRecord[]
  papers: PaperRecord[]
  artworks: ArtRecord[]
  sources: string[]
}

export type CityPlace = {
  id: string
  name: string
  category: 'health' | 'knowledge' | 'safety' | 'water' | 'park' | 'culture'
  latitude: number
  longitude: number
  detail: string
}

export type AircraftState = {
  id: string
  callsign: string
  country: string
  latitude: number
  longitude: number
  altitude: number | null
  velocity: number | null
  heading: number | null
}

export type CityBundle = {
  city: string
  latitude: number
  longitude: number
  places: CityPlace[]
  aircraft: AircraftState[]
  sources: string[]
}
