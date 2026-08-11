import type { CultureItem, FoodProduct, GeoSignal, IndicatorSeries, KnowledgeNode, SpeciesRecord } from '../types'

const JSON_HEADERS = { Accept: 'application/json' }

async function getJson<T>(url: string, timeout = 12000): Promise<T> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)
  try {
    const response = await fetch(url, { headers: JSON_HEADERS, signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json() as T
  } finally {
    window.clearTimeout(timer)
  }
}

function categoryToKind(category = ''): GeoSignal['kind'] {
  const key = category.toLowerCase()
  if (key.includes('wildfire')) return 'wildfire'
  if (key.includes('storm')) return 'storm'
  if (key.includes('volcano')) return 'volcano'
  if (key.includes('flood')) return 'flood'
  return 'other'
}

export async function fetchEarthSignals(): Promise<GeoSignal[]> {
  const [eonet, usgs] = await Promise.allSettled([
    getJson<any>('https://eonet.gsfc.nasa.gov/api/v3/events/geojson?status=open&limit=80'),
    getJson<any>('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson'),
  ])

  const signals: GeoSignal[] = []
  if (eonet.status === 'fulfilled') {
    for (const event of eonet.value.features ?? []) {
      const coordinates = event.geometry?.type === 'Point'
        ? event.geometry.coordinates
        : event.geometry?.coordinates?.[0]?.[0]
      if (!coordinates || coordinates.length < 2) continue
      signals.push({
        id: `eonet-${event.id}`,
        kind: categoryToKind(event.properties?.categories?.[0]?.id),
        title: event.properties?.title || '이름 없는 자연 사건',
        longitude: Number(coordinates[0]),
        latitude: Number(coordinates[1]),
        date: event.properties?.date || new Date().toISOString(),
        magnitude: Number(event.properties?.magnitudeValue) || undefined,
        detail: event.properties?.categories?.map((item: any) => item.title).join(' · ') || '자연 사건',
        source: 'NASA EONET',
        url: event.properties?.sources?.[0]?.url,
      })
    }
  }
  if (usgs.status === 'fulfilled') {
    for (const quake of usgs.value.features ?? []) {
      const [longitude, latitude, depth] = quake.geometry?.coordinates ?? []
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue
      signals.push({
        id: `usgs-${quake.id}`,
        kind: 'quake',
        title: quake.properties?.place || '위치 미상 지진',
        longitude,
        latitude,
        date: new Date(quake.properties?.time).toISOString(),
        magnitude: quake.properties?.mag,
        detail: `규모 ${quake.properties?.mag?.toFixed?.(1) ?? '-'} · 깊이 ${Math.round(depth ?? 0)}km`,
        source: 'USGS',
        url: quake.properties?.url,
      })
    }
  }
  if (!signals.length) throw new Error('지구 신호를 가져오지 못했습니다.')
  return signals.sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

export async function fetchSpecies(query = 'Korea'): Promise<SpeciesRecord[]> {
  const params = new URLSearchParams({
    limit: '24',
    hasCoordinate: 'true',
    mediaType: 'StillImage',
    occurrenceStatus: 'PRESENT',
  })
  if (query.trim().toLowerCase() === 'korea' || query.trim() === '한국') {
    params.set('country', 'KR')
  } else {
    const match = await getJson<any>(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(query.trim())}`)
    if (match.usageKey) params.set('taxonKey', String(match.usageKey))
    else params.set('scientificName', query.trim())
  }

  const payload = await getJson<any>(`https://api.gbif.org/v1/occurrence/search?${params}`)
  return (payload.results ?? []).map((item: any): SpeciesRecord => ({
    id: String(item.key),
    scientificName: item.scientificName || item.species || '미분류 생물',
    commonName: item.vernacularName || item.genericName || item.species || '이름 정보 없음',
    country: item.country || item.countryCode || '지역 미상',
    locality: item.locality || item.stateProvince || item.municipality || '상세 위치 없음',
    date: item.eventDate || item.year?.toString() || '날짜 미상',
    image: item.media?.[0]?.identifier || item.media?.[0]?.references,
    latitude: item.decimalLatitude,
    longitude: item.decimalLongitude,
    kingdom: item.kingdom,
  }))
}

async function fetchMet(query: string): Promise<CultureItem[]> {
  const search = await getJson<any>(`https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=${encodeURIComponent(query)}`)
  const ids = (search.objectIDs ?? []).slice(0, 10)
  const objects = await Promise.allSettled(ids.map((id: number) => getJson<any>(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`)))
  return objects.flatMap((result): CultureItem[] => {
    if (result.status !== 'fulfilled' || !result.value.primaryImageSmall) return []
    const item = result.value
    return [{
      id: `met-${item.objectID}`,
      source: 'The Met',
      title: item.title || '제목 미상',
      creator: item.artistDisplayName || item.culture || '작자 미상',
      date: item.objectDate || '연대 미상',
      image: item.primaryImageSmall,
      detail: [item.medium, item.department].filter(Boolean).join(' · '),
      url: item.objectURL,
      tags: (item.tags ?? []).slice(0, 4).map((tag: any) => tag.term),
    }]
  })
}

async function fetchLoc(query: string): Promise<CultureItem[]> {
  const params = new URLSearchParams({ q: query, fo: 'json', c: '12', fa: 'digitized:true' })
  const payload = await getJson<any>(`https://www.loc.gov/photos/?${params}`)
  return (payload.results ?? []).flatMap((item: any): CultureItem[] => {
    const image = item.image_url?.[1] || item.image_url?.[0]
    if (!image) return []
    return [{
      id: `loc-${item.id || item.url}`,
      source: 'Library of Congress',
      title: item.title || '제목 미상',
      creator: item.contributor?.[0] || item.creator || '제작자 미상',
      date: item.date || '연대 미상',
      image,
      detail: [item.original_format?.[0], item.location?.[0]].filter(Boolean).join(' · '),
      url: item.url,
      tags: (item.subject ?? []).slice(0, 4),
    }]
  })
}

export async function fetchCulture(query = 'Korea'): Promise<CultureItem[]> {
  const [met, loc] = await Promise.allSettled([fetchMet(query), fetchLoc(query)])
  const items = [
    ...(met.status === 'fulfilled' ? met.value : []),
    ...(loc.status === 'fulfilled' ? loc.value : []),
  ]
  if (!items.length) throw new Error('문화 자료를 가져오지 못했습니다.')
  return items
}

const INDICATORS = [
  { code: 'SP.POP.TOTL', name: '인구', unit: '명', color: '#d7ff68' },
  { code: 'NY.GDP.PCAP.CD', name: '1인당 GDP', unit: 'US$', color: '#7cb8ff' },
  { code: 'SP.DYN.LE00.IN', name: '기대수명', unit: '세', color: '#6ee7d8' },
  { code: 'IT.NET.USER.ZS', name: '인터넷 이용률', unit: '%', color: '#ff987a' },
]

export async function fetchIndicators(country = 'KOR'): Promise<IndicatorSeries[]> {
  const responses = await Promise.all(INDICATORS.map(async (indicator) => {
    const payload = await getJson<any>(`https://api.worldbank.org/v2/country/${country}/indicator/${indicator.code}?format=json&date=1990:2026&per_page=50`)
    return {
      ...indicator,
      values: (payload?.[1] ?? [])
        .filter((point: any) => Number(point.date) >= 1990)
        .map((point: any) => ({ year: point.date, value: point.value }))
        .reverse(),
    } as IndicatorSeries
  }))
  return responses
}

export async function fetchFoods(query = 'chocolate'): Promise<FoodProduct[]> {
  const params = new URLSearchParams({
    search_terms: query,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '20',
    fields: 'code,product_name,brands,image_front_small_url,nutriscore_grade,nova_group,nutriments,labels_tags',
  })
  const payload = await getJson<any>(`https://world.openfoodfacts.org/cgi/search.pl?${params}`, 15000)
  return (payload.products ?? []).filter((item: any) => item.product_name).map((item: any): FoodProduct => ({
    id: item.code,
    name: item.product_name,
    brand: item.brands || '브랜드 정보 없음',
    image: item.image_front_small_url,
    nutriScore: (item.nutriscore_grade || '?').toUpperCase(),
    novaGroup: item.nova_group,
    calories: item.nutriments?.['energy-kcal_100g'],
    sugars: item.nutriments?.sugars_100g,
    proteins: item.nutriments?.proteins_100g,
    labels: (item.labels_tags ?? []).slice(0, 4).map((label: string) => label.replace(/^..:/, '').replaceAll('-', ' ')),
  }))
}

export async function fetchKnowledge(query = '대한민국'): Promise<KnowledgeNode[]> {
  const sparql = `
    SELECT ?item ?itemLabel ?itemDescription WHERE {
      SERVICE wikibase:mwapi {
        bd:serviceParam wikibase:endpoint "www.wikidata.org";
                        wikibase:api "EntitySearch";
                        mwapi:search "${query.replaceAll('"', '\\"')}";
                        mwapi:language "ko".
        ?item wikibase:apiOutputItem mwapi:item.
      }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "ko,en". }
    } LIMIT 18`
  const params = new URLSearchParams({ query: sparql, format: 'json' })
  const payload = await getJson<any>(`https://query.wikidata.org/sparql?${params}`, 18000)
  return (payload.results?.bindings ?? []).map((binding: any): KnowledgeNode => ({
    id: binding.item.value.split('/').pop(),
    label: binding.itemLabel?.value || '이름 없음',
    description: binding.itemDescription?.value || '설명 정보가 없습니다.',
    url: binding.item.value,
  }))
}

export async function fetchKnowledgeRelations(qid: string): Promise<KnowledgeNode[]> {
  const sparql = `
    SELECT DISTINCT ?item ?itemLabel ?itemDescription WHERE {
      { wd:${qid} ?p ?item. ?property wikibase:directClaim ?p. FILTER(isIRI(?item)) }
      UNION
      { ?item ?p wd:${qid}. ?property wikibase:directClaim ?p. }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "ko,en". }
    } LIMIT 24`
  const params = new URLSearchParams({ query: sparql, format: 'json' })
  const payload = await getJson<any>(`https://query.wikidata.org/sparql?${params}`, 18000)
  return (payload.results?.bindings ?? []).map((binding: any): KnowledgeNode => ({
    id: binding.item.value.split('/').pop(),
    label: binding.itemLabel?.value || '이름 없음',
    description: binding.itemDescription?.value || '연결된 지식 항목',
    url: binding.item.value,
  }))
}
