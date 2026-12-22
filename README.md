# Vanta

다크 전용 웹사이트 포맷의 예제 사이트입니다.
검정 바탕, Pretendard 하나, 포인트 컬러 하나, 스크롤에 반응하는 장면 여덟 개.

## 구성

| 경로 | 내용 |
|---|---|
| `/` | Format — 인트로, 벤토 그리드, 가로 스크롤, 쌓이는 카드 |
| `/#stats` | Numbers — 파일 용량, 장면 길이, 차트 컴포넌트(샘플 데이터) |
| `/#blog` | Journal — 소개와 사용법 문서 8편 |

## 파일

```
index.html
css/base.css     토큰, 바, 메뉴, 인트로, 패널, 푸터
css/vanta.css    벤토, 블로그, 차트
js/vanta.js      라우터, 모션, 검색
js/posts.js      문서 데이터
```

빌드 단계가 없습니다. 정적 서버로 열면 됩니다.

```bash
npx serve .
```

## 스택

GSAP 3.12 · ScrollTrigger · Lenis 1.1 · Pretendard 1.3 (모두 CDN)

`prefers-reduced-motion`이 켜져 있으면 모션 없이 정적으로 표시됩니다.
