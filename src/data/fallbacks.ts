import type {
  CityBundle, ClimateBundle, CultureItem, FoodProduct, GeoSignal, IndicatorSeries,
  KnowledgeNode, MoleculeRecord, ResearchBundle, SpeciesRecord, WikiTrend,
} from '../types'

export const fallbackSignals: GeoSignal[] = [
  { id: 'demo-q1', kind: 'quake', title: '북태평양 지진 활동', latitude: 38.2, longitude: 142.1, date: '2026-08-10T03:20:00Z', magnitude: 5.4, detail: '깊이 42km · 데모 데이터', source: 'USGS' },
  { id: 'demo-e1', kind: 'wildfire', title: '서부 산림 화재 관측', latitude: 40.1, longitude: -121.2, date: '2026-08-09T00:00:00Z', detail: '활성 자연 사건 · 데모 데이터', source: 'NASA EONET' },
  { id: 'demo-e2', kind: 'storm', title: '서태평양 열대성 폭풍', latitude: 21.8, longitude: 132.4, date: '2026-08-08T00:00:00Z', detail: '이동 경로 추적 · 데모 데이터', source: 'NASA EONET' },
  { id: 'demo-e3', kind: 'volcano', title: '에트나 화산 활동', latitude: 37.75, longitude: 14.99, date: '2026-08-05T00:00:00Z', detail: '화산 활동 관측 · 데모 데이터', source: 'NASA EONET' },
]

export const fallbackSpecies: SpeciesRecord[] = [
  { id: 'sp-1', scientificName: 'Pica serica', commonName: '까치', country: '대한민국', locality: '서울', date: '2026-06-14', kingdom: 'Animalia' },
  { id: 'sp-2', scientificName: 'Acer palmatum', commonName: '단풍나무', country: '대한민국', locality: '경기', date: '2026-05-22', kingdom: 'Plantae' },
  { id: 'sp-3', scientificName: 'Papilio xuthus', commonName: '호랑나비', country: '대한민국', locality: '서울', date: '2026-05-05', kingdom: 'Animalia' },
]

export const fallbackCulture: CultureItem[] = [
  { id: 'met-45734', source: 'The Met', title: 'Quail and Millet', creator: 'Kiyohara Yukinobu', date: '17세기 후반', image: 'https://images.metmuseum.org/CRDImages/as/web-large/DP251139.jpg', detail: '비단에 먹과 채색', url: 'https://www.metmuseum.org/art/collection/search/45734', tags: ['새', '일본', '회화'] },
  { id: 'met-437133', source: 'The Met', title: 'Wheat Field with Cypresses', creator: 'Vincent van Gogh', date: '1889', image: 'https://images.metmuseum.org/CRDImages/ep/web-large/DT1567.jpg', detail: '캔버스에 유채', url: 'https://www.metmuseum.org/art/collection/search/437133', tags: ['풍경', '회화'] },
]

export const fallbackIndicators: IndicatorSeries[] = [
  { code: 'SP.POP.TOTL', name: '인구', unit: '명', color: '#d7ff68', values: [{ year: '2000', value: 47008111 }, { year: '2005', value: 48184561 }, { year: '2010', value: 49554112 }, { year: '2015', value: 51014947 }, { year: '2020', value: 51836239 }, { year: '2024', value: 51751065 }] },
  { code: 'SP.DYN.LE00.IN', name: '기대수명', unit: '세', color: '#6ee7d8', values: [{ year: '2000', value: 76 }, { year: '2005', value: 78 }, { year: '2010', value: 80 }, { year: '2015', value: 82 }, { year: '2020', value: 83.4 }, { year: '2024', value: 84 }] },
]

export const fallbackFoods: FoodProduct[] = [
  { id: '3017620422003', name: '헤이즐넛 코코아 스프레드', brand: 'Nutella', nutriScore: 'E', novaGroup: 4, calories: 539, sugars: 56.3, proteins: 6.3, labels: ['팜유', '고당류'] },
  { id: '5449000000996', name: '탄산음료', brand: 'Coca-Cola', nutriScore: 'E', novaGroup: 4, calories: 42, sugars: 10.6, proteins: 0, labels: ['고당류'] },
]

export const fallbackKnowledge: KnowledgeNode[] = [
  { id: 'Q884', label: '대한민국', description: '동아시아의 국가', url: 'https://www.wikidata.org/wiki/Q884' },
  { id: 'Q8684', label: '서울특별시', description: '대한민국의 수도', url: 'https://www.wikidata.org/wiki/Q8684' },
  { id: 'Q12583', label: '한강', description: '대한민국의 강', url: 'https://www.wikidata.org/wiki/Q12583' },
]

export const fallbackClimate: ClimateBundle = {
  location: '서울 · 대한민국',
  latitude: 37.5665,
  longitude: 126.978,
  timezone: 'Asia/Seoul',
  current: { temperature: 27.4, apparentTemperature: 29.1, windSpeed: 8.6, weatherCode: 2, pm25: 18, pm10: 31, ozone: 72, uvIndex: 5.2, europeanAqi: 38 },
  hourly: Array.from({ length: 24 }, (_, index) => ({
    time: new Date(Date.now() + index * 3600000).toISOString(),
    temperature: 25 + Math.sin(index / 4) * 4,
    precipitationProbability: Math.max(0, Math.round(35 + Math.sin(index / 3) * 30)),
    pm25: Math.max(7, Math.round(17 + Math.cos(index / 5) * 8)),
  })),
  power: Array.from({ length: 10 }, (_, index) => ({
    date: `202608${String(index + 1).padStart(2, '0')}`,
    solar: 3.8 + Math.sin(index) * 1.5,
    temperature: 26 + Math.cos(index / 2) * 2,
    precipitation: index % 4 === 0 ? 8.5 : 0.4,
  })),
  sources: ['OPEN-METEO', 'NASA POWER'],
}

export const fallbackMolecules: MoleculeRecord[] = [
  {
    cid: 2519,
    title: 'Caffeine',
    iupacName: '1,3,7-trimethylpurine-2,6-dione',
    molecularFormula: 'C8H10N4O2',
    molecularWeight: '194.19',
    xlogp: -0.1,
    hydrogenBondDonorCount: 0,
    hydrogenBondAcceptorCount: 6,
    complexity: 293,
    image: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/2519/PNG?record_type=2d&image_size=large',
    url: 'https://pubchem.ncbi.nlm.nih.gov/compound/2519',
  },
]

export const fallbackWikiTrends: WikiTrend[] = [
  { rank: 1, title: '대한민국', views: 184210, description: '동아시아의 한반도 남부에 위치한 국가', url: 'https://ko.wikipedia.org/wiki/대한민국' },
  { rank: 2, title: '인공지능', views: 142080, description: '지능적인 기계와 소프트웨어를 만드는 컴퓨터 과학 분야', url: 'https://ko.wikipedia.org/wiki/인공지능' },
  { rank: 3, title: '기후 변화', views: 118430, description: '지구 기후 체계에서 나타나는 장기적인 변화', url: 'https://ko.wikipedia.org/wiki/기후_변화' },
  { rank: 4, title: '우주', views: 97520, description: '천체와 물질, 에너지가 존재하는 모든 시공간', url: 'https://ko.wikipedia.org/wiki/우주' },
  { rank: 5, title: '양자역학', views: 86210, description: '미시 세계의 물리 현상을 설명하는 이론', url: 'https://ko.wikipedia.org/wiki/양자역학' },
  { rank: 6, title: '생물 다양성', views: 74880, description: '지구에 존재하는 생명체의 다양한 형태', url: 'https://ko.wikipedia.org/wiki/생물_다양성' },
]

export const fallbackResearch: ResearchBundle = {
  query: 'climate',
  books: [
    { id: '/works/OL45804W', title: 'The Climate Book', authors: ['Greta Thunberg'], year: 2022, editions: 12, subjects: ['Climate change', 'Environment'], url: 'https://openlibrary.org/works/OL45804W' },
    { id: '/works/OL82563W', title: 'Silent Spring', authors: ['Rachel Carson'], year: 1962, editions: 154, subjects: ['Ecology', 'Pesticides'], url: 'https://openlibrary.org/works/OL82563W' },
  ],
  papers: [
    { id: '10.0000/sample-1', title: 'Climate systems and a changing planet', authors: ['Sample Research Group'], year: 2024, journal: 'Earth Systems Review', citations: 128, type: 'journal-article', url: 'https://search.crossref.org/?q=climate' },
    { id: '10.0000/sample-2', title: 'Urban resilience under extreme heat', authors: ['Open Data Lab'], year: 2023, journal: 'Cities & Climate', citations: 74, type: 'journal-article', url: 'https://search.crossref.org/?q=urban+climate' },
  ],
  artworks: [
    { id: '16568', title: 'Sky above Clouds IV', artist: 'Georgia O’Keeffe', date: '1965', origin: 'United States', medium: 'Oil on canvas', image: 'https://www.artic.edu/iiif/2/12c47b4f-54ce-3479-7b32-d9f8b83c472c/full/843,/0/default.jpg', url: 'https://www.artic.edu/artworks/100858' },
  ],
  sources: ['OPEN LIBRARY', 'CROSSREF', 'ART INSTITUTE CHICAGO'],
}

export const fallbackCity: CityBundle = {
  city: '서울',
  latitude: 37.5665,
  longitude: 126.978,
  places: [
    { id: 'sample-library', name: '서울도서관', category: 'knowledge', latitude: 37.5662, longitude: 126.9779, detail: '도서관 · 공공 문화시설' },
    { id: 'sample-park', name: '남산공원', category: 'park', latitude: 37.5512, longitude: 126.9882, detail: '공원 · 도시 녹지' },
    { id: 'sample-hospital', name: '도심 의료시설', category: 'health', latitude: 37.5688, longitude: 126.9671, detail: '의료 · 병원' },
    { id: 'sample-museum', name: '서울시립미술관', category: 'culture', latitude: 37.5641, longitude: 126.9738, detail: '문화 · 미술관' },
    { id: 'sample-water', name: '공공 식수대', category: 'water', latitude: 37.5721, longitude: 126.981, detail: '식수 · 공공시설' },
  ],
  aircraft: [
    { id: 'sample-flight-1', callsign: 'KAL sample', country: 'Republic of Korea', latitude: 37.82, longitude: 126.64, altitude: 6840, velocity: 231, heading: 124 },
    { id: 'sample-flight-2', callsign: 'AAR sample', country: 'Republic of Korea', latitude: 37.31, longitude: 127.12, altitude: 5100, velocity: 205, heading: 298 },
  ],
  sources: ['OPENSTREETMAP OVERPASS', 'OPENSKY'],
}
