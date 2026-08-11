# ORBITA — World Data Atlas

서버와 데이터베이스 없이 8개의 공개 API를 브라우저에서 직접 연결하는 정적 데이터 탐사 플랫폼입니다.

## 연결된 공개 데이터

- NASA EONET — 활성 자연 사건
- USGS Earthquake — 최근 지진
- GBIF — 생물종 관측 기록
- The Met Collection — 미술품과 이미지
- Library of Congress — 역사 사진과 기록
- Open Food Facts — 식품 성분과 영양 정보
- World Bank Indicators — 국가별 사회 지표
- Wikidata SPARQL — 연결 지식 그래프

즐겨찾기는 브라우저의 `localStorage`에만 저장됩니다. 외부 API가 일시적으로 응답하지 않는 경우 화면이 비어 보이지 않도록 명확히 표시된 샘플 자료를 사용합니다.

## 로컬 실행

```bash
npm install
npm run dev
```

## GitHub Pages 배포

이 폴더의 내용이 저장소 루트에 오도록 GitHub에 올린 뒤 다음을 설정합니다.

1. 저장소 `Settings → Pages`로 이동합니다.
2. `Build and deployment`의 Source를 `GitHub Actions`로 선택합니다.
3. `main` 브랜치에 push하면 포함된 워크플로가 자동으로 빌드하고 배포합니다.

Vite의 상대 경로 설정과 해시 기반 화면 이동을 사용하므로 저장소 이름이 무엇이든 GitHub Pages의 하위 경로에서 작동합니다.
