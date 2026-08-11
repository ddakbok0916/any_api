import type { CultureItem, FoodProduct, GeoSignal, IndicatorSeries, KnowledgeNode, SpeciesRecord } from '../types'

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
