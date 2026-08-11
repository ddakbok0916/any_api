import type {
  AircraftState, ArtRecord, BookRecord, CityBundle, CityPlace, ClimateBundle,
  CultureItem, FoodProduct, GeoSignal, IndicatorSeries, KnowledgeNode,
  MoleculeRecord, PaperRecord, ResearchBundle, SpeciesRecord, WikiTrend,
} from '../types'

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

async function getCachedJson<T>(url: string, ttl = 10 * 60 * 1000, timeout = 12000): Promise<T> {
  const cacheKey = `orbita:${url}`
  try {
    const cached = sessionStorage.getItem(cacheKey)
    if (cached) {
      const record = JSON.parse(cached) as { savedAt: number; data: T }
      if (Date.now() - record.savedAt < ttl) return record.data
    }
  } catch { /* 저장 공간을 사용할 수 없어도 네트워크 요청은 계속합니다. */ }

  const data = await getJson<T>(url, timeout)
  try { sessionStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), data })) } catch { /* 캐시 생략 */ }
  return data
}

function finiteOrNull(value: unknown): number | null {
  const number = Number(value)
  return Number.isFinite(number) && number !== -999 ? number : null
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

export async function fetchClimate(query = '서울'): Promise<ClimateBundle> {
  const geocoding = await getCachedJson<any>(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=ko&format=json`,
    24 * 60 * 60 * 1000,
  )
  const place = geocoding.results?.[0]
  if (!place) throw new Error('도시를 찾지 못했습니다. 다른 이름으로 검색해 보세요.')

  const latitude = Number(place.latitude)
  const longitude = Number(place.longitude)
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&forecast_days=3&timezone=auto`
  const airUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=pm10,pm2_5,ozone,european_aqi,uv_index&hourly=pm2_5&forecast_days=3&timezone=auto`

  const end = new Date(Date.now() - 3 * 86400000)
  const start = new Date(end.getTime() - 11 * 86400000)
  const dateKey = (date: Date) => date.toISOString().slice(0, 10).replaceAll('-', '')
  const powerUrl = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=ALLSKY_SFC_SW_DWN,T2M,PRECTOTCORR&community=RE&longitude=${longitude}&latitude=${latitude}&start=${dateKey(start)}&end=${dateKey(end)}&format=JSON`

  const [weather, air, power] = await Promise.allSettled([
    getCachedJson<any>(weatherUrl, 12 * 60 * 1000),
    getCachedJson<any>(airUrl, 20 * 60 * 1000),
    getCachedJson<any>(powerUrl, 6 * 60 * 60 * 1000, 18000),
  ])
  if (weather.status === 'rejected' && air.status === 'rejected' && power.status === 'rejected') {
    throw new Error('기후 관측소에 연결하지 못했습니다.')
  }

  const weatherData = weather.status === 'fulfilled' ? weather.value : {}
  const airData = air.status === 'fulfilled' ? air.value : {}
  const airByTime = new Map<string, number | null>((airData.hourly?.time ?? []).map((time: string, index: number) => [time, finiteOrNull(airData.hourly?.pm2_5?.[index])]))
  const hourly = (weatherData.hourly?.time ?? airData.hourly?.time ?? []).slice(0, 48).map((time: string, index: number) => ({
    time,
    temperature: finiteOrNull(weatherData.hourly?.temperature_2m?.[index]),
    precipitationProbability: finiteOrNull(weatherData.hourly?.precipitation_probability?.[index]),
    pm25: airByTime.get(time) ?? finiteOrNull(airData.hourly?.pm2_5?.[index]),
  }))

  const powerData = power.status === 'fulfilled' ? power.value.properties?.parameter ?? {} : {}
  const powerDates = Object.keys(powerData.ALLSKY_SFC_SW_DWN ?? powerData.T2M ?? {}).sort()

  return {
    location: [place.name, place.admin1, place.country].filter(Boolean).join(' · '),
    latitude,
    longitude,
    timezone: weatherData.timezone || place.timezone || 'Local time',
    current: {
      temperature: finiteOrNull(weatherData.current?.temperature_2m),
      apparentTemperature: finiteOrNull(weatherData.current?.apparent_temperature),
      windSpeed: finiteOrNull(weatherData.current?.wind_speed_10m),
      weatherCode: finiteOrNull(weatherData.current?.weather_code),
      pm25: finiteOrNull(airData.current?.pm2_5),
      pm10: finiteOrNull(airData.current?.pm10),
      ozone: finiteOrNull(airData.current?.ozone),
      uvIndex: finiteOrNull(airData.current?.uv_index),
      europeanAqi: finiteOrNull(airData.current?.european_aqi),
    },
    hourly,
    power: powerDates.map((date) => ({
      date,
      solar: finiteOrNull(powerData.ALLSKY_SFC_SW_DWN?.[date]),
      temperature: finiteOrNull(powerData.T2M?.[date]),
      precipitation: finiteOrNull(powerData.PRECTOTCORR?.[date]),
    })),
    sources: [weather.status === 'fulfilled' || air.status === 'fulfilled' ? 'OPEN-METEO' : '', power.status === 'fulfilled' ? 'NASA POWER' : ''].filter(Boolean),
  }
}

export async function fetchMolecules(query = 'caffeine'): Promise<MoleculeRecord[]> {
  const ids = await getCachedJson<any>(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(query)}/cids/JSON`, 24 * 60 * 60 * 1000)
  const cids = (ids.IdentifierList?.CID ?? []).slice(0, 8)
  if (!cids.length) throw new Error('일치하는 화합물을 찾지 못했습니다.')
  const fields = 'Title,MolecularFormula,MolecularWeight,XLogP,HBondDonorCount,HBondAcceptorCount,Complexity,IUPACName'
  const payload = await getCachedJson<any>(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${cids.join(',')}/property/${fields}/JSON`, 24 * 60 * 60 * 1000, 18000)
  return (payload.PropertyTable?.Properties ?? []).map((item: any): MoleculeRecord => ({
    cid: Number(item.CID),
    title: item.Title || query,
    iupacName: item.IUPACName || '이름 정보 없음',
    molecularFormula: item.MolecularFormula || '-',
    molecularWeight: String(item.MolecularWeight ?? '-'),
    xlogp: finiteOrNull(item.XLogP),
    hydrogenBondDonorCount: finiteOrNull(item.HBondDonorCount),
    hydrogenBondAcceptorCount: finiteOrNull(item.HBondAcceptorCount),
    complexity: finiteOrNull(item.Complexity),
    image: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${item.CID}/PNG?record_type=2d&image_size=large`,
    url: `https://pubchem.ncbi.nlm.nih.gov/compound/${item.CID}`,
  }))
}

export async function fetchWikiTrends(language = 'ko'): Promise<WikiTrend[]> {
  const target = new Date(Date.now() - 2 * 86400000)
  const year = target.getUTCFullYear()
  const month = String(target.getUTCMonth() + 1).padStart(2, '0')
  const day = String(target.getUTCDate()).padStart(2, '0')
  const top = await getCachedJson<any>(`https://wikimedia.org/api/rest_v1/metrics/pageviews/top/${language}.wikipedia.org/all-access/${year}/${month}/${day}`, 60 * 60 * 1000)
  const articles = (top.items?.[0]?.articles ?? [])
    .filter((item: any) => !String(item.article).startsWith('특수:') && !String(item.article).startsWith('Special:') && item.article !== 'Main_Page' && item.article !== '대문')
    .slice(0, 18)

  const titles = articles.slice(0, 15).map((item: any) => String(item.article).replaceAll('_', ' '))
  let details: Record<string, any> = {}
  try {
    const meta = await getCachedJson<any>(`https://${language}.wikipedia.org/w/api.php?action=query&prop=pageimages%7Cdescription&piprop=thumbnail&pithumbsize=500&titles=${encodeURIComponent(titles.join('|'))}&format=json&origin=*`, 60 * 60 * 1000)
    details = Object.fromEntries(Object.values(meta.query?.pages ?? {}).map((page: any) => [String(page.title).replaceAll('_', ' '), page]))
  } catch { /* 조회수 데이터만으로도 화면을 구성합니다. */ }

  return articles.map((item: any, index: number): WikiTrend => {
    const title = String(item.article).replaceAll('_', ' ')
    const detail = details[title]
    return {
      rank: index + 1,
      title,
      views: Number(item.views) || 0,
      description: detail?.description || '지금 많은 사람들이 읽고 있는 위키백과 문서입니다.',
      image: detail?.thumbnail?.source,
      url: `https://${language}.wikipedia.org/wiki/${encodeURIComponent(item.article)}`,
    }
  })
}

export async function fetchResearch(query = 'climate'): Promise<ResearchBundle> {
  const booksUrl = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=10&fields=key,title,author_name,first_publish_year,cover_i,edition_count,subject`
  const papersUrl = `https://api.crossref.org/works?query.title=${encodeURIComponent(query)}&rows=10&select=DOI,title,author,published,container-title,is-referenced-by-count,type,URL`
  const artUrl = `https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(query)}&limit=10&fields=id,title,artist_display,date_display,image_id,place_of_origin,medium_display`
  const [booksResponse, papersResponse, artResponse] = await Promise.allSettled([
    getCachedJson<any>(booksUrl, 30 * 60 * 1000, 16000),
    getCachedJson<any>(papersUrl, 30 * 60 * 1000, 16000),
    getCachedJson<any>(artUrl, 30 * 60 * 1000, 16000),
  ])
  if (booksResponse.status === 'rejected' && papersResponse.status === 'rejected' && artResponse.status === 'rejected') {
    throw new Error('책·논문·미술 아카이브에 연결하지 못했습니다.')
  }

  const books: BookRecord[] = booksResponse.status === 'fulfilled' ? (booksResponse.value.docs ?? []).map((item: any) => ({
    id: item.key,
    title: item.title || '제목 없음',
    authors: (item.author_name ?? []).slice(0, 3),
    year: item.first_publish_year,
    editions: Number(item.edition_count) || 0,
    subjects: (item.subject ?? []).slice(0, 4),
    cover: item.cover_i ? `https://covers.openlibrary.org/b/id/${item.cover_i}-L.jpg` : undefined,
    url: `https://openlibrary.org${item.key}`,
  })) : []

  const papers: PaperRecord[] = papersResponse.status === 'fulfilled' ? (papersResponse.value.message?.items ?? []).map((item: any) => ({
    id: item.DOI,
    title: item.title?.[0] || '제목 없음',
    authors: (item.author ?? []).slice(0, 4).map((author: any) => [author.given, author.family].filter(Boolean).join(' ')),
    year: item.published?.['date-parts']?.[0]?.[0],
    journal: item['container-title']?.[0] || '저널 정보 없음',
    citations: Number(item['is-referenced-by-count']) || 0,
    type: item.type || 'work',
    url: item.URL || `https://doi.org/${item.DOI}`,
  })) : []

  const artworks: ArtRecord[] = artResponse.status === 'fulfilled' ? (artResponse.value.data ?? []).map((item: any) => ({
    id: String(item.id),
    title: item.title || '제목 없음',
    artist: item.artist_display || '작가 정보 없음',
    date: item.date_display || '연대 정보 없음',
    origin: item.place_of_origin || '지역 정보 없음',
    medium: item.medium_display || '재료 정보 없음',
    image: item.image_id ? `https://www.artic.edu/iiif/2/${item.image_id}/full/843,/0/default.jpg` : undefined,
    url: `https://www.artic.edu/artworks/${item.id}`,
  })) : []

  return {
    query,
    books,
    papers,
    artworks,
    sources: [booksResponse.status === 'fulfilled' ? 'OPEN LIBRARY' : '', papersResponse.status === 'fulfilled' ? 'CROSSREF' : '', artResponse.status === 'fulfilled' ? 'ART INSTITUTE CHICAGO' : ''].filter(Boolean),
  }
}

const CITY_PRESETS: Record<string, { name: string; latitude: number; longitude: number }> = {
  seoul: { name: '서울', latitude: 37.5665, longitude: 126.978 },
  tokyo: { name: '도쿄', latitude: 35.6762, longitude: 139.6503 },
  paris: { name: '파리', latitude: 48.8566, longitude: 2.3522 },
  london: { name: '런던', latitude: 51.5072, longitude: -0.1276 },
  singapore: { name: '싱가포르', latitude: 1.3521, longitude: 103.8198 },
}

function placeCategory(tags: Record<string, string>): CityPlace['category'] {
  if (tags.amenity === 'hospital' || tags.amenity === 'clinic') return 'health'
  if (tags.amenity === 'library') return 'knowledge'
  if (tags.amenity === 'shelter') return 'safety'
  if (tags.amenity === 'drinking_water') return 'water'
  if (tags.leisure === 'park') return 'park'
  return 'culture'
}

export async function fetchCityPulse(cityKey = 'seoul'): Promise<CityBundle> {
  const city = CITY_PRESETS[cityKey] || CITY_PRESETS.seoul
  const query = `[out:json][timeout:16];(node["amenity"~"hospital|clinic|library|shelter|drinking_water"](around:3500,${city.latitude},${city.longitude});nwr["leisure"="park"](around:3500,${city.latitude},${city.longitude});nwr["tourism"="museum"](around:3500,${city.latitude},${city.longitude}););out center 70;`
  const overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
  const box = 2.2
  const openskyUrl = `https://opensky-network.org/api/states/all?lamin=${city.latitude - box}&lomin=${city.longitude - box}&lamax=${city.latitude + box}&lomax=${city.longitude + box}`
  const [placesResponse, aircraftResponse] = await Promise.allSettled([
    getCachedJson<any>(overpassUrl, 20 * 60 * 1000, 22000),
    getCachedJson<any>(openskyUrl, 2 * 60 * 1000, 18000),
  ])
  if (placesResponse.status === 'rejected' && aircraftResponse.status === 'rejected') {
    throw new Error('도시 공간 데이터에 연결하지 못했습니다.')
  }

  const places: CityPlace[] = placesResponse.status === 'fulfilled' ? (placesResponse.value.elements ?? []).flatMap((item: any): CityPlace[] => {
    const latitude = finiteOrNull(item.lat ?? item.center?.lat)
    const longitude = finiteOrNull(item.lon ?? item.center?.lon)
    if (latitude == null || longitude == null) return []
    const tags = item.tags ?? {}
    const category = placeCategory(tags)
    const labels: Record<CityPlace['category'], string> = { health: '의료', knowledge: '도서관', safety: '대피', water: '식수', park: '공원', culture: '문화' }
    return [{
      id: `${item.type}-${item.id}`,
      name: tags['name:ko'] || tags.name || `${labels[category]} 시설`,
      category,
      latitude,
      longitude,
      detail: [labels[category], tags.operator, tags.opening_hours].filter(Boolean).join(' · '),
    }]
  }) : []

  const aircraft: AircraftState[] = aircraftResponse.status === 'fulfilled' ? (aircraftResponse.value.states ?? []).flatMap((state: any[]): AircraftState[] => {
    const longitude = finiteOrNull(state[5])
    const latitude = finiteOrNull(state[6])
    if (latitude == null || longitude == null || state[8]) return []
    return [{
      id: String(state[0]),
      callsign: String(state[1] || state[0]).trim(),
      country: state[2] || '국가 정보 없음',
      latitude,
      longitude,
      altitude: finiteOrNull(state[13] ?? state[7]),
      velocity: finiteOrNull(state[9]),
      heading: finiteOrNull(state[10]),
    }]
  }).slice(0, 80) : []

  return {
    city: city.name,
    latitude: city.latitude,
    longitude: city.longitude,
    places,
    aircraft,
    sources: [placesResponse.status === 'fulfilled' ? 'OPENSTREETMAP OVERPASS' : '', aircraftResponse.status === 'fulfilled' ? 'OPENSKY' : ''].filter(Boolean),
  }
}
