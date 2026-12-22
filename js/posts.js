// Vanta — blog posts. Each post: slug (used as #post-<slug>), category, title, summary, html.
export const POSTS = [
{
  slug: "intro",
  cat: "소개",
  title: "Vanta",
  sum: "검정 바탕, 글꼴 하나, 포인트 컬러 하나. 그리고 스크롤에 반응하는 장면 여덟 개.",
  html: `
<h2 id="what">무엇인가</h2>
<p>Vanta는 다크 전용 웹사이트 포맷입니다. 학교 홈페이지 리메이크 작업에서 쓴 규칙을 정리해 다른 사이트에도 그대로 쓸 수 있게 만들었습니다.</p>
<p>프레임워크가 아닙니다. HTML 한 장, CSS 두 개, 스크립트 하나로 이루어진 <strong>형식</strong>입니다. 빌드 도구 없이 열리고, 필요한 만큼 지워서 씁니다.</p>

<h2 id="rules">규칙 여섯 개</h2>
<ol>
<li>화면의 대부분은 검정과 회색입니다.</li>
<li>포인트 컬러는 하나이고, 상태 표시에만 씁니다.</li>
<li>글꼴은 Pretendard 하나입니다. 굵기와 크기로 위계를 만듭니다.</li>
<li>문구는 표기합니다. 설명하지 않습니다.</li>
<li>모션은 등장·전환·스크롤에만 씁니다.</li>
<li>장식 그래픽을 쓰지 않습니다. 선과 글자로 끝냅니다.</li>
</ol>

<h2 id="fits">어울리는 곳</h2>
<ul>
<li>학교, 연구실, 동아리처럼 정보가 분명한 기관 사이트</li>
<li>제품 소개 랜딩, 포트폴리오, 행사 페이지</li>
<li>숫자와 일정이 많은 작은 대시보드</li>
</ul>
<p>사진이 주인공인 쇼핑몰이나 밝은 분위기가 필요한 서비스에는 맞지 않습니다.</p>

<h2 id="parts">구성</h2>
<div class="tw"><table>
<thead><tr><th>파일</th><th>역할</th></tr></thead>
<tbody>
<tr><td><code>index.html</code></td><td>뷰(view) 단위 마크업</td></tr>
<tr><td><code>css/base.css</code></td><td>토큰, 바, 메뉴, 인트로, 패널, 푸터</td></tr>
<tr><td><code>css/vanta.css</code></td><td>벤토, 블로그, 차트 같은 추가 컴포넌트</td></tr>
<tr><td><code>js/vanta.js</code></td><td>라우터, 모션, 검색</td></tr>
</tbody></table></div>
`},
{
  slug: "start",
  cat: "가이드",
  title: "시작하기",
  sum: "CDN 세 줄, 뷰 하나, 라우트 하나. 첫 페이지가 열릴 때까지.",
  html: `
<h2 id="load">불러오기</h2>
<p>글꼴과 모션 라이브러리는 CDN에서 불러옵니다. 버전은 고정합니다.</p>
<pre><code>&lt;link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"&gt;
&lt;link rel="stylesheet" href="css/base.css"&gt;
&lt;link rel="stylesheet" href="css/vanta.css"&gt;

&lt;script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"&gt;&lt;/script&gt;
&lt;script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"&gt;&lt;/script&gt;
&lt;script src="https://unpkg.com/lenis@1.1.18/dist/lenis.min.js"&gt;&lt;/script&gt;
&lt;script type="module" src="js/vanta.js"&gt;&lt;/script&gt;</code></pre>

<h2 id="view">뷰 만들기</h2>
<p>페이지는 <code>section.view</code> 하나입니다. <code>data-view</code> 값이 주소의 해시가 됩니다.</p>
<pre><code>&lt;section class="view" data-view="about" hidden&gt;
  &lt;header class="phead wrap"&gt;
    &lt;p class="label"&gt;소개&lt;/p&gt;
    &lt;h1 class="phead__title" data-split&gt;About&lt;/h1&gt;
  &lt;/header&gt;
  &lt;div class="wrap"&gt; … &lt;/div&gt;
&lt;/section&gt;</code></pre>

<h2 id="route">라우트 등록</h2>
<p>스크립트의 라우트 목록과 커튼에 표시할 이름을 추가합니다.</p>
<pre><code>const ROUTES = ["home", "stats", "blog", "about"];
const ROUTE_NAME = { home: "Vanta", stats: "Numbers", blog: "Journal", about: "About" };</code></pre>
<p>링크에는 <code>data-link</code>를 붙입니다. 외부 링크에는 붙이지 않습니다.</p>
<pre><code>&lt;a href="#about" data-link&gt;About&lt;/a&gt;
&lt;a href="https://example.com" target="_blank" rel="noopener"&gt;Docs ↗&lt;/a&gt;</code></pre>

<h2 id="motion">뷰별 모션</h2>
<p><code>buildPage(r)</code> 안에서 해당 뷰의 트윈을 만듭니다. 뷰를 떠나면 컨텍스트째 정리되므로 따로 지울 필요가 없습니다.</p>
<pre><code>if (r === "about") {
  ScrollTrigger.batch(".about .row", {
    once: true, start: "top 90%",
    onEnter: (els) =&gt; gsap.from(els, { y: 40, opacity: 0, stagger: .08, delay: wait() })
  });
}</code></pre>
`},
{
  slug: "color-type",
  cat: "기초",
  title: "색과 글자",
  sum: "토큰 열한 개와 굵기 대비. 큰 숫자는 얇게, 큰 글자는 굵게.",
  html: `
<h2 id="tokens">색 토큰</h2>
<div class="tw"><table>
<thead><tr><th>토큰</th><th>값</th><th>용도</th></tr></thead>
<tbody>
<tr><td><span class="sw-inline" style="background:#080808"></span><code>--bg</code></td><td>#080808</td><td>페이지</td></tr>
<tr><td><span class="sw-inline" style="background:#0E0E0E"></span><code>--bg-1</code></td><td>#0E0E0E</td><td>카드, 패널</td></tr>
<tr><td><span class="sw-inline" style="background:#151515"></span><code>--bg-2</code></td><td>#151515</td><td>트랙, 커튼</td></tr>
<tr><td><span class="sw-inline" style="background:#1D1D1D"></span><code>--bg-3</code></td><td>#1D1D1D</td><td>칩, 막대 바탕</td></tr>
<tr><td><span class="sw-inline" style="background:#262626"></span><code>--line</code></td><td>#262626</td><td>구분선</td></tr>
<tr><td><span class="sw-inline" style="background:#1A1A1A"></span><code>--line-2</code></td><td>#1A1A1A</td><td>약한 구분선</td></tr>
<tr><td><span class="sw-inline" style="background:#F2F2EF"></span><code>--ink</code></td><td>#F2F2EF</td><td>본문, 반전 면</td></tr>
<tr><td><span class="sw-inline" style="background:#A3A3A0"></span><code>--ink-2</code></td><td>#A3A3A0</td><td>보조 텍스트</td></tr>
<tr><td><span class="sw-inline" style="background:#6E6E6B"></span><code>--ink-3</code></td><td>#6E6E6B</td><td>라벨</td></tr>
<tr><td><span class="sw-inline" style="background:#4A4A48"></span><code>--ink-4</code></td><td>#4A4A48</td><td>비활성, 두 번째 계열</td></tr>
<tr><td><span class="sw-inline" style="background:#FF5B2E"></span><code>--accent</code></td><td>#FF5B2E</td><td>상태 표시만</td></tr>
</tbody></table></div>
<p>포인트 컬러는 "오늘", "우리", "주의"를 뜻할 때만 씁니다. 버튼이나 제목을 칠하지 않습니다. 한 화면에서 차지하는 면적이 1%를 넘지 않게 합니다.</p>

<h2 id="type">글자</h2>
<p>Pretendard Variable 하나로 씁니다. 위계는 크기, 굵기, 자간 세 가지로 만듭니다.</p>
<div class="tw"><table>
<thead><tr><th>역할</th><th>크기</th><th>굵기</th><th>자간</th></tr></thead>
<tbody>
<tr><td>히어로</td><td>clamp(96px, 30vw, 520px)</td><td>700</td><td>-0.08em</td></tr>
<tr><td>페이지 제목</td><td>clamp(76px, 17vw, 300px)</td><td>700</td><td>-0.07em</td></tr>
<tr><td>큰 숫자</td><td>clamp(56px, 8.4vw, 150px)</td><td>300</td><td>-0.065em</td></tr>
<tr><td>섹션 제목</td><td>clamp(30px, 3.6vw, 56px)</td><td>600</td><td>-0.045em</td></tr>
<tr><td>본문</td><td>16–17px</td><td>400</td><td>-0.01em</td></tr>
<tr><td>라벨</td><td>12px 대문자</td><td>500</td><td>+0.08em</td></tr>
</tbody></table></div>
<blockquote>큰 글자일수록 자간을 좁힙니다. 큰 숫자는 얇게, 큰 글자는 굵게.</blockquote>
<p>한국어 문단에는 <code>word-break: keep-all</code>을 겁니다. 숫자가 줄을 맞춰야 하는 곳에는 <code>tabular-nums</code>를 씁니다.</p>
`},
{
  slug: "layout",
  cat: "기초",
  title: "레이아웃과 벤토",
  sum: "1440px 폭, 3열 섹션 머리, 칸 크기가 다른 그리드.",
  html: `
<h2 id="frame">틀</h2>
<pre><code>--wrap: 1440px;
--gutter: clamp(20px, 3.6vw, 56px);
--bar-h: 72px;</code></pre>
<p>섹션 사이는 <code>clamp(120px, 14vw, 200px)</code>입니다. 넓게 띄우는 것이 이 포맷의 리듬입니다.</p>

<h2 id="head">섹션 머리</h2>
<p><code>220px | 1fr | auto</code> 3열에 라벨, 제목, 보조 링크를 놓고 아래에 1px 흰 선을 긋습니다. 760px 이하에서는 한 열로 쌓습니다.</p>

<h2 id="bento">벤토 그리드</h2>
<p>6열 그리드에 칸마다 다른 폭과 높이를 줍니다. 가장 중요한 칸 하나를 4×2로 크게, 나머지는 2–3칸으로 둡니다.</p>
<pre><code>.bento { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; }
.c-main  { grid-column: span 4; grid-row: span 2; }
.c-side  { grid-column: span 2; grid-row: span 2; }
.c-half  { grid-column: span 3; }
.c-third { grid-column: span 2; }</code></pre>
<ul>
<li>칸은 설명이 아니라 <strong>동작하는 예시</strong>로 채웁니다. 슬라이더, 버튼, 실시간 숫자.</li>
<li>반전 칸(흰 바탕)은 그리드 하나에 최대 하나.</li>
<li>1100px에서 4열, 640px에서 1열로 바꿉니다.</li>
<li>칸 안의 글자는 <code>cqi</code> 단위로 칸 폭에 맞춥니다.</li>
</ul>

<h2 id="radius">모서리</h2>
<div class="tw"><table>
<thead><tr><th>값</th><th>쓰는 곳</th></tr></thead>
<tbody>
<tr><td>4px</td><td>표, 작은 태그</td></tr>
<tr><td>10px</td><td>요일 카드, 코드 블록</td></tr>
<tr><td>16px</td><td>카드, 패널, 벤토 칸</td></tr>
<tr><td>999px</td><td>버튼, 칩, 세그먼트</td></tr>
</tbody></table></div>
`},
{
  slug: "motion",
  cat: "모션",
  title: "모션 레시피",
  sum: "인트로, 단어 점등, 가로 스크롤, 속도 마퀴, 쌓이는 카드.",
  html: `
<h2 id="setup">준비</h2>
<pre><code>gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: .085, smoothWheel: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) =&gt; lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);</code></pre>
<p>등장은 <code>expo.out</code> 1–1.6초, 커튼과 메뉴는 <code>expo.inOut</code> 0.65–0.8초, 스크럽은 <code>none</code>.</p>

<h2 id="intro">시네마틱 인트로</h2>
<p>문구가 흐려지며 사라지고, 이름이 마스크 안에서 올라옵니다. 마지막에 프레임 전체를 살짝 줄입니다.</p>
<pre><code>gsap.timeline({ scrollTrigger: { trigger: "#intro", start: "top top", end: "+=240%", scrub: 1, pin: true } })
  .to(".motto__line", { yPercent: -40, opacity: 0, filter: "blur(18px)", stagger: .06, duration: .35 }, 0)
  .to(".title__in",   { yPercent: 0, stagger: .08, duration: .3 }, .32)
  .fromTo("#title",   { scale: 1.18, letterSpacing: "0.02em" }, { scale: 1, letterSpacing: "-0.08em", duration: .45 }, .32)
  .to("#introFrame",  { scale: .92, borderRadius: 20, duration: .3 }, .92);</code></pre>
<p>프레임을 줄일 때 <code>clip-path</code>를 쓰면 가장자리 UI가 잘립니다. <code>scale</code>을 씁니다.</p>

<h2 id="words">단어 점등</h2>
<pre><code>gsap.fromTo(".statement .wd", { opacity: .12 }, {
  opacity: 1, stagger: .1, ease: "none",
  scrollTrigger: { trigger: ".statement", start: "top 70%", end: "bottom 55%", scrub: true }
});</code></pre>

<h2 id="horizontal">가로 스크롤</h2>
<p>섹션을 화면 높이로 고정하고 패널이 남은 높이를 채우게 합니다. 화면보다 큰 고정 섹션은 아래가 잘립니다.</p>
<pre><code>const dist = () =&gt; track.scrollWidth - viewport.clientWidth;
const tween = gsap.to(track, {
  x: () =&gt; -dist(), ease: "none",
  scrollTrigger: { trigger: "#hscroll", start: "top top", end: () =&gt; "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true }
});</code></pre>

<h2 id="marquee">속도 마퀴</h2>
<pre><code>const loop = gsap.to(track, { xPercent: -50, ease: "none", duration: 28, repeat: -1 });
ScrollTrigger.create({ onUpdate: (s) =&gt; {
  const v = s.getVelocity(), dir = v &gt;= 0 ? 1 : -1;
  gsap.to(loop, { timeScale: dir * Math.min(6, 1 + Math.abs(v) / 400), duration: .3, overwrite: true });
}});</code></pre>

<h2 id="stack">쌓이는 카드</h2>
<p>카드는 CSS <code>position: sticky</code>로 겹치고, 다음 카드가 올라올 때 앞 카드를 줄입니다.</p>
<pre><code>cards.forEach((c, i) =&gt; {
  if (!cards[i + 1]) return;
  gsap.to(c, { scale: .92, opacity: .4, ease: "none",
    scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 20%", scrub: true } });
});</code></pre>

<h2 id="rules">주의</h2>
<ul>
<li><code>from</code> 트윈과 CSS <code>transition: transform</code>을 같은 요소에 걸지 않습니다.</li>
<li>화면 크기별 분기는 <code>gsap.matchMedia()</code>로 합니다.</li>
<li><code>prefers-reduced-motion</code>이 켜져 있으면 GSAP과 Lenis를 시작하지 않습니다.</li>
</ul>
`},
{
  slug: "transition",
  cat: "모션",
  title: "페이지 전환",
  sum: "커튼이 덮은 뒤에 바꾸고, 걷힐 때 보여 줍니다. 겹치지 않게.",
  html: `
<h2 id="order">순서</h2>
<ol>
<li>커튼이 아래에서 올라와 화면을 덮습니다. (0.65초)</li>
<li>목적지 이름이 커튼 위에 올라옵니다.</li>
<li>뷰를 바꾸고, 스크롤을 맨 위로 올리고, 트리거를 다시 만듭니다.</li>
<li>이름이 빠지고 커튼이 위로 걷힙니다. (0.8초)</li>
<li>커튼이 걷히기 시작한 뒤에 새 뷰의 등장 모션이 시작됩니다.</li>
</ol>

<h2 id="enter">등장 시점 맞추기</h2>
<p>뷰를 바꾸는 순간 <code>enterAt</code>을 기록하고, 모든 등장 트윈의 지연을 여기에 맞춥니다.</p>
<pre><code>let enterAt = 0;
const wait = (x = 0) =&gt; Math.max(0, enterAt - gsap.ticker.time) + x;

// 뷰 교체 시
enterAt = gsap.ticker.time + .5;

// 등장 트윈
gsap.fromTo(chars, { yPercent: 110 }, { yPercent: 0, stagger: .045, delay: wait() });</code></pre>

<h2 id="queue">연속 클릭</h2>
<p>전환 중에 다른 메뉴를 누르면 목적지를 저장해 두고, 전환이 끝난 뒤 한 번만 이동합니다.</p>
<pre><code>if (busy) { pending = r; return; }</code></pre>

<h2 id="bug">자주 생기는 문제</h2>
<p>커튼의 초기 위치를 CSS <code>translateY(101%)</code>로만 두면 GSAP이 그 값을 별도의 <code>y</code>로 읽습니다. 그 위에 <code>yPercent</code>를 더하면 커튼이 화면을 덮지 못합니다.</p>
<pre><code>gsap.set(".curtain", { y: 0, yPercent: 101 });</code></pre>
<p>뷰를 떠날 때는 컨텍스트를 되돌리고 트리거를 모두 지웁니다.</p>
<pre><code>ctx?.revert();
ScrollTrigger.getAll().forEach((t) =&gt; t.kill());
ctx = gsap.context(() =&gt; buildPage(r));
requestAnimationFrame(() =&gt; ScrollTrigger.refresh());</code></pre>
`},
{
  slug: "copy",
  cat: "문구",
  title: "문구",
  sum: "표기하고, 설명하지 않습니다. 숫자와 명사로 끝냅니다.",
  html: `
<h2 id="rules">규칙</h2>
<ul>
<li>한 라벨에는 한 언어만 씁니다.</li>
<li>"01 —" 같은 번호 라벨을 붙이지 않습니다.</li>
<li>화살표, 느낌표, 이모지를 쓰지 않습니다. 외부 링크의 ↗만 예외입니다.</li>
<li>상태 문구는 두세 단어로 씁니다.</li>
<li>슬로건을 지어내지 않습니다. 실제로 쓰는 문구만 씁니다.</li>
</ul>

<h2 id="swap">바꿔 쓰기</h2>
<div class="tw"><table>
<thead><tr><th>피할 것</th><th>쓸 것</th></tr></thead>
<tbody>
<tr><td>지금 바로 시작해 보세요</td><td>시작하기</td></tr>
<tr><td>강력하고 유연한 디자인 시스템</td><td>토큰 11개, 글꼴 1개</td></tr>
<tr><td>이번 주 식단 전체 보기 →</td><td>식단 보기</td></tr>
<tr><td>데이터를 불러오지 못했어요 😢</td><td>불러오지 못했습니다</td></tr>
<tr><td>Students · 전체 학생</td><td>학생</td></tr>
<tr><td>점 하나가 학교 하나예요</td><td>(범례로 대신)</td></tr>
</tbody></table></div>

<h2 id="tone">어조</h2>
<p>본문은 합니다체로 짧게 씁니다. 라벨은 명사로 끝냅니다. 영문은 큰 제목과 메뉴에만 씁니다.</p>
<blockquote>학생 158명, 8학급. 한 반 평균 19.8명.</blockquote>
<p>이 문장에는 형용사가 없습니다. 숫자가 설명을 대신합니다.</p>
`},
{
  slug: "checklist",
  cat: "가이드",
  title: "출시 전 점검",
  sum: "세 가지 화면 크기, 동작 줄이기, 콘솔.",
  html: `
<h2 id="screens">화면</h2>
<ul>
<li>1440×900: 인트로 타이틀과 정보 줄이 한 화면에 들어오는가</li>
<li>1366×680: 고정 섹션이 화면을 넘지 않는가</li>
<li>390×844: 가로 스크롤이 세로 카드로 바뀌는가, 메뉴가 전체 화면으로 열리는가</li>
</ul>

<h2 id="motion">모션</h2>
<ul>
<li>메뉴를 빠르게 세 번 눌러도 마지막 페이지로 한 번만 가는가</li>
<li>커튼이 걷히기 전에 새 페이지 글자가 움직이지 않는가</li>
<li>동작 줄이기를 켜면 모든 내용에 닿을 수 있는가</li>
</ul>

<h2 id="a11y">접근성</h2>
<ul>
<li>글자를 쪼갠 제목에 원래 문장이 <code>aria-label</code>로 남아 있는가</li>
<li>모든 버튼과 링크가 Tab으로 닿고 포커스 테두리가 보이는가</li>
<li>터치 영역이 44px 이상인가</li>
<li>본문 대비가 4.5:1 이상인가</li>
</ul>

<h2 id="copy">문구</h2>
<ul>
<li>번호 라벨, 이중 언어 라벨, 설명 문장이 남아 있지 않은가</li>
<li>샘플 데이터에 샘플이라고 적혀 있는가</li>
</ul>
`},
];
