# VocaBloom Web

[VocaBloom Android 앱](https://github.com/euijunlee/EngVocaAppNew)을 휴대폰·태블릿 브라우저에서 설치 없이 사용할 수 있도록 옮긴 정적 웹 앱입니다.

## 바로 실행

**https://euijunlee.github.io/EngVocaAppNew-html/**

- Android: Chrome, Samsung Internet 등 최신 브라우저
- iPhone/iPad: Safari 등 최신 브라우저
- 앱 설치 없이 위 주소에서 바로 실행할 수 있습니다.
- 홈 화면에 추가하면 PWA 형태로 실행할 수 있고, 한 번 불러온 앱과 단어 데이터는 오프라인에서도 사용할 수 있습니다.

## 주요 기능

- 이름·캐릭터·학년·하루 목표 온보딩
- 오늘의 학습 대시보드와 이어서 학습
- 전체 단어 검색, 학년 필터, 즐겨찾기
- 기본/사용자 단어장 생성·수정·삭제와 단어 관리
- 단어 상세, 발음 듣기(TTS), 뜻 추가·수정·숨기기·복원
- 플래시카드
- 4지선다 및 직접 입력 퀴즈
- 학년/문항 수 선택 테스트
- 결과, 재시험, 오답노트, 학습 통계
- 알림 설정, 학습 기록 JSON 내보내기
- 반응형 휴대폰/태블릿 UI와 오프라인 캐시

## 수록 데이터

| 구분 | 수량 |
| --- | ---: |
| 단어 | 7,937 |
| 숙어 | 128 |
| 구동사 | 82 |
| 전체 어휘 | 8,147 |

학습 기록, 설정, 사용자 단어와 단어장은 서버가 아니라 현재 브라우저의 `localStorage`에 저장됩니다. 브라우저 데이터를 삭제하거나 다른 기기를 사용하면 자동으로 동기화되지 않으므로, 학습통계 화면의 **기록 내보내기**를 활용하세요.

## 로컬 실행

ES 모듈과 서비스 워커를 사용하므로 파일을 직접 열지 말고 간단한 HTTP 서버로 실행합니다.

```bash
python -m http.server 8080
```

그 후 `http://localhost:8080`을 엽니다. 별도의 빌드나 패키지 설치는 필요 없습니다.

## 기술 구성

- HTML5, CSS, Vanilla JavaScript ES modules
- PWA manifest + Service Worker
- Web Speech API(TTS)
- GitHub Pages

## 데이터 및 출처 유의사항

교육부 기본 어휘 공개 목록, 제공받은 검수 자료, Wiktionary IPA, Tatoeba 예문과 기존 Android 앱의 번들 데이터를 통합했습니다. 일부 제공 자료 및 사전 유래 뜻은 재배포 조건이 확인되지 않았으므로, 이 저장소를 재배포하거나 상업적으로 사용하기 전에 원자료와 각 출처의 이용 조건을 반드시 확인하세요. 자세한 출처는 앱의 **학습통계 → 데이터 출처**에서 확인할 수 있습니다.

## 원본

- Android 앱: https://github.com/euijunlee/EngVocaAppNew
