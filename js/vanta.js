// Vanta — vanta.js
// Router + curtain, GSAP/ScrollTrigger/Lenis motion, bento demos, dashboard, journal.
import { POSTS } from "./posts.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const bind = (k) => $(`[data-bind="${k}"]`);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const G = window.gsap, ST = window.ScrollTrigger;
const MOTION = !!(G && ST) && !reduceMotion.matches;

const TOKENS = [
  ["--bg", "#080808"], ["--bg-1", "#0E0E0E"], ["--bg-2", "#151515"], ["--bg-3", "#1D1D1D"], ["--line", "#262626"], ["--line-2", "#1A1A1A"],
  ["--ink", "#F2F2EF"], ["--ink-2", "#A3A3A0"], ["--ink-3", "#6E6E6B"], ["--ink-4", "#4A4A48"], ["--accent", "#FF5B2E"],
];
const SCENES = [
  ["숫자 카운트", 1.8], ["인트로 문구", 1.6], ["페이지 제목", 1.3], ["블록 등장", 1.2],
  ["자석 복귀", .9], ["커튼 걷기", .8], ["메뉴 열기", .8], ["커튼 덮기", .65], ["글자 굴림", .55],
];
const BREAKPOINTS = 7;
const SCENE_COUNT = 8;
const readMin = (p) => Math.max(1, Math.round(p.html.replace(/<[^>]+>/g, "").replace(/\s+/g, "").length / 500));
const ROUTE_NAME = { home: "Vanta", stats: "Numbers", blog: "Journal" };

/* ---------- state ---------- */
let lenis = null, ctx = null, current = null, busy = false, pending = null, enterAt = 0, filter = "전체";
const wait = (x = 0) => Math.max(0, enterAt - (G ? G.ticker.time : 0)) + x;

/* ---------- split ---------- */
function splitChars(el) {
  if (!el || el.dataset.splitDone) return el ? $$(".ch", el) : [];
  const label = el.textContent.trim().replace(/\s+/g, " ");
  const walk = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      [...n.textContent].forEach((c) => { if (c === " " || c === "\n") { f.appendChild(document.createTextNode(" ")); return; } const s = document.createElement("span"); s.className = "ch"; s.textContent = c; f.appendChild(s); });
      n.replaceWith(f);
    } else if (n.nodeType === 1) walk(n);
  });
  walk(el);
  if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", label);
  $$(".ch", el).forEach((c) => c.setAttribute("aria-hidden", "true"));
  el.dataset.splitDone = "1";
  return $$(".ch", el);
}

/* ============================================================
   RENDER
   ============================================================ */
function renderHome() {
  bind("statement").innerHTML = "색 [하나], 글꼴 [하나], 장면 [여덟]. 나머지는 덜어냅니다."
    .split(" ").map((w) => `<span class="wd">${w.replace(/\[(.+?)\]/g, (_, x) => `<b>${x}</b>`)}</span>`).join(" ");
  bind("figures").innerHTML = [
    ["색 토큰", TOKENS.length, "개", "포인트 1"],
    ["글꼴", 1, "개", "Pretendard Variable"],
    ["모션 장면", SCENE_COUNT, "개", "GSAP · ScrollTrigger"],
    ["반응형 구간", BREAKPOINTS, "개", "폭 5 · 높이 2"],
  ].map(([k, v, u, n]) => `<div class="fig"><p class="fig__k">${k}</p><p class="fig__v"><span data-count="${v}">${v}</span><small>${u}</small></p><p class="fig__n">${n}</p></div>`).join("");

  bind("swatches").innerHTML = TOKENS.map(([n, h]) => `<button class="sw" type="button" style="background:${h}" data-copy="${h}" aria-label="${n} ${h} 복사"><span>${n} ${h}</span></button>`).join("");
  $$("[data-copy]", bind("swatches")).forEach((b) => b.addEventListener("click", () => copy(b.dataset.copy)));

  bind("donts").innerHTML = [
    ["라이트 모드", "검정 하나로 끝냅니다"], ["그라데이션 배경", "단색과 선"], ["두 번째 글꼴", "굵기로 위계"],
    ["이모지 아이콘", "글자와 화살표"], ["번호 라벨", "한 단어 라벨"], ["설명하는 문구", "숫자와 명사"],
  ].map(([a, b]) => `<li><s>${a}</s><span>${b}</span></li>`).join("");

  bind("index").innerHTML = POSTS.map((p, i) => `<li><a href="#post-${p.slug}" data-link data-cursor="Read"><small>${pad(i + 1)}</small><span>${esc(p.title)}</span><em>${esc(p.cat)}</em></a></li>`).join("");
}

function renderStats() {
  bind("kpis").innerHTML = [
    ["색 토큰", TOKENS.length, "개", "포인트 1"], ["글꼴", 1, "개", "가변 100–900"], ["장면", SCENE_COUNT, "개", "스크롤 연동 5"],
    ["문서", POSTS.length, "편", `${POSTS.reduce((a, p) => a + readMin(p), 0)}분 분량`], ["전체 용량", "—", "KB", "압축 전"],
  ].map(([k, v, u, n], i) => `<dl class="kpi"><dt>${k}</dt><dd><strong><span ${v === "—" ? 'id="kbTotal"' : `data-count="${v}"`}>${v}</span><small>${u}</small></strong><p>${n}</p></dd></dl>`).join("");

  const max = Math.max(...SCENES.map((s) => s[1]));
  bind("durations").innerHTML = SCENES.map(([k, v]) => `<div class="hbar"><span>${k}</span><div class="hbar__track"><div class="hbar__fill" style="width:${(v / max) * 100}%"></div></div><span class="hbar__v">${v.toFixed(2)}s</span></div>`).join("");

  // real file sizes, measured at runtime
  const files = ["index.html", "css/base.css", "css/vanta.css", "js/vanta.js", "js/posts.js"];
  bind("files").innerHTML = files.map((f) => `<div class="hbar" data-file="${f}"><span>${f}</span><div class="hbar__track"><div class="hbar__fill" style="width:0%"></div></div><span class="hbar__v">—</span></div>`).join("");
  Promise.all(files.map((f) => fetch(f).then((r) => r.text()).then((t) => new Blob([t]).size).catch(() => 0))).then((sizes) => {
    const mx = Math.max(...sizes, 1), total = sizes.reduce((a, b) => a + b, 0);
    files.forEach((f, i) => {
      const row = $(`[data-file="${f}"]`); if (!row) return;
      $(".hbar__fill", row).style.width = `${(sizes[i] / mx) * 100}%`;
      $(".hbar__v", row).textContent = sizes[i] ? `${(sizes[i] / 1024).toFixed(1)} KB` : "—";
    });
    const kb = $("#kbTotal"); if (kb) { kb.dataset.count = (total / 1024).toFixed(1); kb.textContent = (total / 1024).toFixed(1); }
    if (MOTION && current === "stats") G.from($$("[data-file] .hbar__fill"), { scaleX: 0, duration: 1.2, ease: "expo.out", stagger: .06 });
  });

  renderDash();
}

// deterministic sample data
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function renderDash() {
  const r = rng(42);
  const weeks = 12;
  const a = [], b = [];
  let v = 1200, w = 1000;
  for (let i = 0; i < weeks; i++) { v += (r() - .35) * 260; w += (r() - .45) * 180; a.push(Math.round(v)); b.push(Math.round(w)); }
  const W = 720, H = 260, P = { l: 40, r: 12, t: 16, b: 28 };
  const mx = Math.ceil(Math.max(...a, ...b) / 500) * 500, mn = Math.floor(Math.min(...a, ...b) / 500) * 500;
  const X = (i) => P.l + (i / (weeks - 1)) * (W - P.l - P.r), Y = (val) => P.t + (1 - (val - mn) / (mx - mn)) * (H - P.t - P.b);
  const path = (arr) => arr.map((val, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(val).toFixed(1)}`).join(" ");
  let grid = ""; for (let g = mn; g <= mx; g += 500) grid += `<line x1="${P.l}" x2="${W - P.r}" y1="${Y(g)}" y2="${Y(g)}"/><text class="lab" x="0" y="${Y(g) + 4}">${g}</text>`;
  const labels = a.map((_, i) => (i % 3 === 0 ? `<text class="lab" x="${X(i)}" y="${H - 6}" text-anchor="middle">W${i + 1}</text>` : "")).join("");
  const last = a.length - 1, delta = (((a[last] - a[last - 1]) / a[last - 1]) * 100).toFixed(1);
  const spark = (seed) => { const q = rng(seed); let s = 50; const pts = Array.from({ length: 16 }, () => (s += (q() - .48) * 14)); const mxs = Math.max(...pts), mns = Math.min(...pts); return pts.map((p, i) => `${i ? "L" : "M"}${(i / 15) * 200} ${44 - ((p - mns) / (mxs - mns || 1)) * 40}`).join(" "); };
  const bars = Array.from({ length: 14 }, () => 30 + Math.round(r() * 70)); const bmax = Math.max(...bars);

  bind("dash").innerHTML = `
    <article class="cell d-wide d-tall" data-reveal>
      <div class="cell__foot" style="margin-top:0"><p class="cell__k">방문 · 샘플</p><div class="legend-row"><span><i></i>올해</span><span><i class="dash2"></i>지난해</span></div></div>
      <div class="kv"><strong>${a[last].toLocaleString()}</strong><small>주간 방문</small></div>
      <p class="delta">전주 대비 <b>${delta > 0 ? "+" : ""}${delta}%</b></p>
      <svg class="area" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="샘플 주간 방문 추이 12주">
        <defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2F2EF" stop-opacity=".14"/><stop offset="1" stop-color="#F2F2EF" stop-opacity="0"/></linearGradient></defs>
        <g class="grid">${grid}</g>${labels}
        <path class="fill" d="${path(a)} L${X(last)} ${H - P.b} L${X(0)} ${H - P.b} Z"/>
        <path class="ln2" d="${path(b)}"/>
        <path class="ln" id="areaLine" d="${path(a)}"/>
        <circle class="pt" cx="${X(last)}" cy="${Y(a[last])}" r="5"/>
      </svg>
    </article>
    <article class="cell" data-reveal><p class="cell__k">체류 · 샘플</p><div class="kv"><strong>2:48</strong><small>평균</small></div><svg class="spark" viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true"><path d="${spark(7)}"/></svg></article>
    <article class="cell" data-reveal><p class="cell__k">스크롤 깊이 · 샘플</p><div class="kv"><strong>68</strong><small>%</small></div><svg class="spark" viewBox="0 0 200 48" preserveAspectRatio="none" aria-hidden="true"><path d="${spark(19)}"/></svg></article>
    <article class="cell d-wide" data-reveal>
      <p class="cell__k">일별 문서 열람 · 샘플</p>
      <div class="bars-v" role="img" aria-label="샘플 14일 문서 열람 막대">${bars.map((h) => `<span class="${h === bmax ? "is-max" : ""}" style="height:${h}%"></span>`).join("")}</div>
      <div class="legend-row"><span>14일</span><span>최고 ${bmax}</span></div>
    </article>
    <article class="cell cell--invert" data-reveal><p class="cell__k">많이 읽은 문서 · 샘플</p><p class="cell__t">${esc(POSTS[4].title)}</p><p class="cell__d">${esc(POSTS[4].sum)}</p><a class="pill" href="#post-${POSTS[4].slug}" data-link style="border-color:#080808;margin-top:auto">읽기</a></article>`;
}

function renderBlog() {
  bind("blog-sub").textContent = `${POSTS.length}편 · ${POSTS.reduce((a, p) => a + readMin(p), 0)}분`;
  const cats = ["전체", ...new Set(POSTS.map((p) => p.cat))];
  bind("filters").innerHTML = cats.map((c) => `<button role="tab" type="button" aria-selected="${c === filter}" data-filter="${c}">${c}</button>`).join("");
  $$("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.filter === filter) return;
    filter = b.dataset.filter;
    $$("[data-filter]").forEach((x) => x.setAttribute("aria-selected", x === b));
    const swap = () => { drawPosts(); if (MOTION) G.from($$(".post-card"), { y: 30, opacity: 0, scale: .98, duration: .8, ease: "expo.out", stagger: .05 }); };
    if (MOTION) G.to($$(".post-card"), { y: -12, opacity: 0, duration: .25, ease: "power2.in", stagger: .02, onComplete: swap }); else swap();
  }));
  drawPosts();
}
function drawPosts() {
  const list = POSTS.filter((p) => filter === "전체" || p.cat === filter);
  bind("posts").innerHTML = list.map((p, i) => {
    const cls = filter === "전체" ? (i === 0 ? "post-card--feature" : i === 3 || i === 4 ? "post-card--wide" : "") : "";
    return `<a class="post-card ${cls}" href="#post-${p.slug}" data-link data-cursor="Read">
      <p class="post-card__k">${esc(p.cat)}</p>
      <h2 class="post-card__t">${esc(p.title)}</h2>
      <p class="post-card__d">${esc(p.sum)}</p>
      <p class="post-card__m"><span>${pad(POSTS.indexOf(p) + 1)}</span><span>${readMin(p)}분</span></p></a>`;
  }).join("");
}

function renderPost(slug) {
  const i = POSTS.findIndex((p) => p.slug === slug), p = POSTS[i];
  if (!p) return false;
  bind("post-meta").innerHTML = `<a href="#blog" data-link>Journal</a><span>${esc(p.cat)}</span><span>${readMin(p)}분</span><span>${pad(i + 1)} / ${pad(POSTS.length)}</span>`;
  const t = bind("post-title"); t.removeAttribute("data-split-done"); delete t.dataset.splitDone; t.removeAttribute("aria-label");
  t.innerHTML = `<span class="line-mask"><span style="display:inline-block">${esc(p.title)}</span></span>`;
  bind("post-sum").textContent = p.sum;
  const body = bind("post-body"); body.innerHTML = p.html;
  $$("pre", body).forEach((pre) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "copy-code"; b.textContent = "복사";
    b.addEventListener("click", () => copy($("code", pre).textContent)); pre.appendChild(b);
  });
  bind("toc").innerHTML = `<p>목차</p>` + $$("h2", body).map((h) => `<a href="#post-${p.slug}" data-anchor="${h.id}">${esc(h.textContent)}</a>`).join("");
  $$("[data-anchor]", bind("toc")).forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault(); const target = document.getElementById(a.dataset.anchor); if (!target) return;
    const y = target.getBoundingClientRect().top + scrollY - 96;
    lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: reduceMotion.matches ? "auto" : "smooth" });
  }));
  const prev = POSTS[i - 1], next = POSTS[i + 1];
  bind("post-nav").innerHTML = (prev ? `<a href="#post-${prev.slug}" data-link><small>이전</small><b>${esc(prev.title)}</b></a>` : "<span></span>") + (next ? `<a href="#post-${next.slug}" data-link><small>다음</small><b>${esc(next.title)}</b></a>` : `<a href="#blog" data-link><small>목록</small><b>Journal</b></a>`);
  ROUTE_NAME["post-" + slug] = p.title;
  return true;
}

let toastT;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 1600); }
async function copy(text) { try { await navigator.clipboard.writeText(text); toast("복사됨"); } catch { toast("복사할 수 없음"); } }

/* ============================================================
   ROUTER
   ============================================================ */
function parseRoute() {
  const h = location.hash.replace("#", "");
  if (h === "stats" || h === "blog") return { key: h, view: h };
  if (h.startsWith("post-") && POSTS.some((p) => "post-" + p.slug === h)) return { key: h, view: "post", slug: h.slice(5) };
  return { key: "home", view: "home" };
}

function route(animate) {
  const r = parseRoute();
  if (r.key === current && animate) return;
  if (busy) { pending = r.key; return; }
  if (r.view === "post") ROUTE_NAME[r.key] = POSTS.find((p) => p.slug === r.slug).title;
  const swap = (delay) => {
    if (r.view === "post") renderPost(r.slug);
    $$(".view").forEach((v) => (v.hidden = v.dataset.view !== r.view));
    $$(".bar__nav a, .menu__nav a").forEach((a) => {
      const t = (a.getAttribute("href") || "#").replace("#", "") || "home";
      const on = t === r.key || (t === "blog" && r.view === "post");
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    document.title = r.view === "home" ? "Vanta" : `${ROUTE_NAME[r.key] || "Vanta"} — Vanta`;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else scrollTo(0, 0);
    $("#bar").classList.remove("is-hidden", "is-solid");
    current = r.key;
    if (MOTION) { enterAt = G.ticker.time + delay; buildView(r); }
  };
  if (!animate || !MOTION) { swap(.15); if (animate) $("#main").focus({ preventScroll: true }); return; }
  busy = true;
  const curtain = $(".curtain"), label = $(".curtain__label");
  label.innerHTML = `<span>${esc(ROUTE_NAME[r.key] || "Vanta")}</span>`;
  G.timeline({ onComplete: () => {
    busy = false; $("#main").focus({ preventScroll: true });
    const n = pending; pending = null;
    if (n && n !== current && parseRoute().key === n) route(true);
  } })
    .set(curtain, { y: 0, yPercent: 101 })
    .to(curtain, { yPercent: 0, duration: .65, ease: "expo.inOut" })
    .fromTo($("span", label), { yPercent: 110 }, { yPercent: 0, duration: .6, ease: "expo.out" }, "-=.3")
    .add(() => swap(.5))
    .to($("span", label), { yPercent: -110, duration: .45, ease: "expo.in" }, "+=.05")
    .to(curtain, { yPercent: -101, duration: .8, ease: "expo.inOut" }, "-=.2")
    .set(curtain, { y: 0, yPercent: 101 });
}

function initMenu() {
  const btn = $("#menuBtn"), menu = $("#menu");
  $$(".menu__nav span", menu).forEach((s) => { s.outerHTML = `<span class="line-mask"><span style="display:block">${s.textContent}</span></span>`; });
  const close = (instant) => {
    btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", "메뉴 열기"); $(".bar__btn-text", btn).textContent = "Menu";
    const done = () => { menu.hidden = true; lenis?.start(); document.body.style.overflow = ""; };
    if (MOTION && !instant) G.to(menu, { clipPath: "inset(0 0 100% 0)", duration: .6, ease: "expo.inOut", onComplete: done }); else done();
  };
  const open = () => {
    btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-label", "메뉴 닫기"); $(".bar__btn-text", btn).textContent = "Close";
    menu.hidden = false; lenis?.stop(); document.body.style.overflow = "hidden";
    if (MOTION) {
      G.fromTo(menu, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: .8, ease: "expo.inOut" });
      G.fromTo($$(".menu__nav .line-mask > span", menu), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: .06, delay: .25 });
      G.fromTo($$(".menu__nav small, .menu__nav em, .menu__foot p", menu), { opacity: 0 }, { opacity: 1, duration: .6, delay: .5, stagger: .03 });
    }
  };
  btn.addEventListener("click", () => (btn.getAttribute("aria-expanded") === "true" ? close() : open()));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) close(true); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) close(); });
  matchMedia("(min-width: 961px)").addEventListener("change", (m) => m.matches && !menu.hidden && close(true));
}

/* ============================================================
   MOTION
   ============================================================ */
let speedTo = null;
function initMotion() {
  G.registerPlugin(ST);
  document.documentElement.classList.add("is-cine");
  G.set(".curtain", { y: 0, yPercent: 101 });
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: .085, smoothWheel: true, wheelMultiplier: .95 });
    lenis.on("scroll", ST.update);
    G.ticker.add((t) => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }
  splitChars($("#motto")); splitChars($(".title__in")); $$(".phead__title").forEach(splitChars);
  splitChars($("#demoA")); splitChars($("#demoB"));
  initCursor(); initRoll(); initMagnetic(); initDemos();
  if (finePointer.matches) {
    const lines = $$(".motto__line");
    addEventListener("pointermove", (e) => {
      if (current !== "home" || scrollY > 60) return;
      const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
      lines.forEach((l, i) => G.to(l, { x: dx * (12 + i * 10), y: dy * (8 + i * 6), duration: 1.4, ease: "power3.out", overwrite: false }));
    });
  }
}

function initCursor() {
  if (!finePointer.matches) return;
  document.documentElement.classList.add("has-cursor");
  const c = $(".cursor"), label = $(".cursor__label");
  const xTo = G.quickTo(c, "x", { duration: .45, ease: "power3" }), yTo = G.quickTo(c, "y", { duration: .45, ease: "power3" });
  addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); });
  addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-cursor]"), l = e.target.closest("a, button, summary, input, [tabindex]");
    c.classList.toggle("is-hover", !!t); c.classList.toggle("is-link", !t && !!l); label.textContent = t ? t.dataset.cursor : "";
  });
  document.addEventListener("pointerleave", () => G.to(c, { opacity: 0, duration: .2 }));
  document.addEventListener("pointerenter", () => G.to(c, { opacity: 1, duration: .2 }));
}

function rollify(el) {
  if (el.dataset.roll || !finePointer.matches) return;
  const text = el.textContent.trim();
  const chars = [...text].map((c) => (c === " " ? " " : `<span class="ch">${esc(c)}</span>`)).join("");
  if (el.tagName === "A" || el.tagName === "BUTTON") el.setAttribute("aria-label", el.getAttribute("aria-label") || text);
  el.innerHTML = `<span class="roll" aria-hidden="true"><span class="roll__a">${chars}</span><span class="roll__b">${chars}</span></span>`;
  el.dataset.roll = "1";
  const a = $$(".roll__a .ch", el), b = $$(".roll__b .ch", el);
  G.set(b, { yPercent: 105 });
  const host = el.closest("a") || el;
  host.addEventListener("mouseenter", () => { G.to(a, { yPercent: -105, duration: .55, ease: "expo.out", stagger: .018, overwrite: true }); G.to(b, { yPercent: 0, duration: .55, ease: "expo.out", stagger: .018, overwrite: true }); });
  host.addEventListener("mouseleave", () => { G.to(a, { yPercent: 0, duration: .5, ease: "expo.out", stagger: .012, overwrite: true }); G.to(b, { yPercent: 105, duration: .5, ease: "expo.out", stagger: .012, overwrite: true }); });
}
function initRoll() { $$(".bar__nav a, .footer__links a, .more, .index__list a > span").forEach(rollify); }

function magnetize(el, k = .32) {
  if (!finePointer.matches || el.dataset.mag) return;
  el.dataset.mag = "1"; el.classList.add("magnetic");
  const xTo = G.quickTo(el, "x", { duration: .6, ease: "power3" }), yTo = G.quickTo(el, "y", { duration: .6, ease: "power3" });
  el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - (r.left + r.width / 2)) * k); yTo((e.clientY - (r.top + r.height / 2)) * k); });
  el.addEventListener("pointerleave", () => G.to(el, { x: 0, y: 0, duration: .9, ease: "elastic.out(1, .4)", overwrite: true }));
}
function initMagnetic() {
  $$(".panel__link, .pill, .bar__btn, .more, .chip").forEach((el) => magnetize(el));
  $$(".magnet-big").forEach((el) => magnetize(el, .55));
}

/* ---------- bento demos ---------- */
let introDemo = null;
function initDemos() {
  // intro loop
  const a = $$("#demoA .ch"), b = $$("#demoB .ch");
  introDemo = G.timeline({ repeat: -1, repeatDelay: .8, paused: true })
    .set(b, { yPercent: 110, opacity: 0 })
    .fromTo(a, { yPercent: 60, opacity: 0, filter: "blur(10px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 1.1, ease: "expo.out", stagger: .03 })
    .to(a, { yPercent: -40, opacity: 0, filter: "blur(12px)", duration: .6, ease: "power2.in", stagger: .015 }, "+=.9")
    .to(b, { yPercent: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: .05 }, "-=.25")
    .fromTo("#demoB", { letterSpacing: "0.04em", scale: 1.12 }, { letterSpacing: "-0.075em", scale: 1, duration: 1.2, ease: "expo.out" }, "<")
    .to(b, { opacity: 0, duration: .4 }, "+=1.4");
  $("#introReplay").addEventListener("click", () => introDemo.restart());

  // type weight
  const aa = $("#typeAa"), range = $("#wght"), out = $("#wghtOut"), w = { v: 200 };
  range.addEventListener("input", () => { G.to(w, { v: +range.value, duration: .6, ease: "expo.out", onUpdate: () => { aa.style.fontWeight = Math.round(w.v); out.textContent = Math.round(w.v); } }); });
  aa.addEventListener("mouseenter", () => G.to(w, { v: 800, duration: .9, ease: "expo.out", onUpdate: () => { aa.style.fontWeight = Math.round(w.v); out.textContent = Math.round(w.v); range.value = Math.round(w.v); } }));
  aa.addEventListener("mouseleave", () => G.to(w, { v: 200, duration: .9, ease: "expo.out", onUpdate: () => { aa.style.fontWeight = Math.round(w.v); out.textContent = Math.round(w.v); range.value = Math.round(w.v); } }));

  // mini curtain
  const sheet = $("#miniSheet"); G.set(sheet, { yPercent: 101 });
  $("#curtainPlay").addEventListener("click", () => {
    G.timeline().set(sheet, { yPercent: 101 })
      .to(sheet, { yPercent: 0, duration: .65, ease: "expo.inOut" })
      .to(sheet, { yPercent: -101, duration: .8, ease: "expo.inOut" }, "+=.35")
      .set(sheet, { yPercent: 101 });
  });

  // scroll speed
  const num = $("#speedNum"), bar = $("#speedBar"), sp = { v: 0 };
  speedTo = (vel) => G.to(sp, { v: Math.abs(vel), duration: .5, ease: "power2.out", overwrite: true, onUpdate: () => {
    num.textContent = Math.round(sp.v).toLocaleString(); bar.style.transform = `scaleX(${Math.min(1, sp.v / 4000)})`;
  } });
}

function countUp(el) {
  if (!el) return;
  const target = parseFloat(el.dataset.count); if (isNaN(target)) return;
  const dec = (String(el.dataset.count).split(".")[1] || "").length, o = { v: 0 };
  G.to(o, { v: target, duration: 1.8, ease: "expo.out", onUpdate: () => (el.textContent = o.v.toFixed(dec)) });
}

function buildView(r) {
  ctx?.revert();
  ST.getAll().forEach((t) => t.kill());
  introDemo?.pause(0);
  ctx = G.context(() => {
    if (r.view === "home") buildHome();
    else if (r.view === "post") buildPost();
    else buildPage(r.view);
    buildFooter();
  });
  const bar = $("#bar"), prog = $("#progress"); let lastY = 0;
  ST.create({ start: 0, end: "max", onUpdate: (self) => {
    prog.style.transform = `scaleX(${self.progress})`; const y = self.scroll();
    bar.classList.toggle("is-solid", y > 40); bar.classList.toggle("is-hidden", y > 400 && y > lastY && $("#menu").hidden); lastY = y;
    speedTo?.(self.getVelocity());
  } });
  requestAnimationFrame(() => ST.refresh());
}

function buildHome() {
  const intro = $("#intro"), frame = $("#introFrame"), motto = $("#motto");
  const lines = $$(".motto__line", motto), chars = $$(".ch", motto), rows = $$(".title__in"), titleChars = $$(".ch", $("#title"));
  const rule = $(".intro__rule"), meta = $$(".intro__meta > div"), hint = $(".intro__hint");

  G.from(chars, { yPercent: 60, opacity: 0, filter: "blur(14px)", duration: 1.6, ease: "expo.out", stagger: .04, delay: wait(.1) });
  G.from(hint, { opacity: 0, y: 12, duration: 1, delay: wait(1.2), ease: "expo.out" });
  G.from(".intro__note", { opacity: 0, duration: 1, delay: wait(1.4) });
  G.set(rows, { yPercent: 110 }); G.set(titleChars, { opacity: 0, yPercent: 40 }); G.set(rule, { scaleX: 0 }); G.set(meta, { opacity: 0, y: 16 });

  G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: intro, start: "top top", end: "+=240%", scrub: 1, pin: true, anticipatePin: 1 } })
    .to(hint, { opacity: 0, duration: .1 }, 0)
    .to(lines, { yPercent: -40, opacity: 0, filter: "blur(18px)", stagger: .08, duration: .35, ease: "power2.in" }, 0)
    .to(motto, { scale: .86, duration: .4 }, 0)
    .to(rows, { yPercent: 0, duration: .3, ease: "power3.out" }, .32)
    .to(titleChars, { opacity: 1, yPercent: 0, stagger: { each: .03, from: "center" }, duration: .25, ease: "power3.out" }, .32)
    .fromTo("#title", { scale: 1.16, letterSpacing: "0.02em" }, { scale: 1, letterSpacing: "-0.08em", duration: .45, ease: "power2.out" }, .32)
    .to(rule, { scaleX: 1, duration: .25, ease: "power2.inOut" }, .62)
    .to(meta, { opacity: 1, y: 0, stagger: .04, duration: .2 }, .7)
    .to({}, { duration: .1 })
    .to(frame, { scale: .92, borderRadius: 20, duration: .3, ease: "power2.inOut" }, .92);

  // statement + figures
  G.fromTo($$(".statement__text .wd"), { opacity: .12 }, { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: ".statement", start: "top 70%", end: "bottom 55%", scrub: true } });
  G.fromTo(".statement__text", { y: 40 }, { y: -40, ease: "none", scrollTrigger: { trigger: ".statement", start: "top bottom", end: "bottom top", scrub: true } });
  $$(".fig").forEach((f, i) => {
    G.timeline({ scrollTrigger: { trigger: f, start: "top 85%", once: true } })
      .from(f.querySelector(".fig__v"), { yPercent: 40, opacity: 0, duration: 1.4, ease: "expo.out", delay: i * .08, onStart: () => countUp(f.querySelector("[data-count]")) })
      .from([f.querySelector(".fig__k"), f.querySelector(".fig__n")], { opacity: 0, y: 10, duration: .8, ease: "expo.out", stagger: .06 }, "<.1");
    G.fromTo(f, { y: 24 + i * 14 }, { y: -(24 + i * 14), ease: "none", scrollTrigger: { trigger: ".figures", start: "top bottom", end: "bottom top", scrub: true } });
  });
  G.fromTo($$(".fig"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.4, ease: "expo.inOut", stagger: .1, scrollTrigger: { trigger: ".figures", start: "top 85%", once: true } });

  // bento
  G.from(".bento-sec .sec-head > *", { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: .08, scrollTrigger: { trigger: ".bento-sec", start: "top 80%" } });
  ST.batch(".bento .cell", { start: "top 92%", once: true, onEnter: (els) => G.from(els, { y: 60, opacity: 0, scale: .97, duration: 1.2, ease: "expo.out", stagger: .08 }) });
  ST.create({ trigger: ".c-intro", start: "top bottom", end: "bottom top", onToggle: (s) => (s.isActive ? introDemo.play() : introDemo.pause()) });
  ST.create({ trigger: ".swatches", start: "top 88%", once: true, onEnter: () => G.from($$(".sw"), { yPercent: 40, opacity: 0, duration: .9, ease: "expo.out", stagger: { each: .04, from: "center" } }) });

  // horizontal
  const mm = G.matchMedia();
  mm.add("(min-width: 761px)", () => {
    const track = $("#htrack"), vp = $(".hscroll__viewport"), count = $("#hcount"), hbar = $("#hbar"), panels = $$(".panel", track);
    const dist = () => Math.max(0, track.scrollWidth - vp.clientWidth);
    const tween = G.to(track, { x: () => -dist(), ease: "none", scrollTrigger: {
      trigger: "#hscroll", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => { count.textContent = pad(Math.min(panels.length, Math.floor(s.progress * (panels.length - .01)) + 1)); hbar.style.transform = `scaleX(${s.progress})`; },
    } });
    panels.forEach((p, i) => {
      if (i > 0) G.fromTo(p, { scale: .9, opacity: .35 }, { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: p, containerAnimation: tween, start: "left right", end: "left 55%", scrub: true } });
      G.from(p.querySelectorAll(".panel__title, .panel__body > *"), { y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: .06, scrollTrigger: { trigger: p, containerAnimation: tween, start: "left 85%" } });
    });
  });
  mm.add("(max-width: 760px)", () => {
    $$(".panel").forEach((p) => G.from(p, { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: p, start: "top 88%" } }));
  });
  G.from(".hscroll__head > *", { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: .08, scrollTrigger: { trigger: ".hscroll", start: "top 80%" } });

  // marquee
  const loop = G.to("#marquee", { xPercent: -50, ease: "none", duration: 28, repeat: -1 });
  let dir = 1;
  ST.create({ trigger: ".marquee", start: "top bottom", end: "bottom top", onUpdate: (s) => {
    const v = s.getVelocity(); if (v !== 0) dir = v > 0 ? 1 : -1;
    G.to(loop, { timeScale: Math.min(6, 1 + Math.abs(v) / 400) * dir, duration: .3, overwrite: true, onComplete: () => G.to(loop, { timeScale: dir, duration: 1.2 }) });
  } });

  // stacked cards
  const cards = $$(".stack__card");
  G.from(".stack-sec .sec-head > *", { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: .08, scrollTrigger: { trigger: ".stack-sec", start: "top 80%" } });
  cards.forEach((c, i) => {
    G.from(c.querySelector(".stack__title"), { yPercent: 40, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 80%" } });
    const next = cards[i + 1]; if (!next) return;
    G.to(c, { scale: .92, opacity: .45, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top 25%", scrub: true } });
  });

  // donts + index
  G.from(".upcoming .sec-head > *", { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: .08, scrollTrigger: { trigger: ".upcoming", start: "top 80%" } });
  ST.batch(".donts li", { start: "top 92%", once: true, onEnter: (els) => G.from(els, { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: .06 }) });
  ST.create({ trigger: ".donts", start: "top 80%", once: true, onEnter: () => G.fromTo($$(".donts s"), { textDecorationColor: "rgba(255,91,46,0)" }, { textDecorationColor: "rgba(255,91,46,1)", duration: .8, stagger: .08, delay: .4 }) });
  ST.batch(".index__list li", { start: "top 92%", once: true, onEnter: (els) => G.from(els, { yPercent: 60, opacity: 0, duration: 1.2, ease: "expo.out", stagger: .08 }) });
}

function buildPage(view) {
  const v = $(`.view[data-view="${view}"]`), title = $(".phead__title", v);
  G.fromTo($$(".ch", title), { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: .045, delay: wait() });
  G.from($$(".phead .label, .phead__sub", v), { opacity: 0, y: 12, duration: 1, ease: "expo.out", stagger: .08, delay: wait(.25) });
  G.fromTo(title, { y: 0 }, { y: () => -title.offsetHeight * .25, ease: "none", scrollTrigger: { trigger: title, start: "top top+=80", end: "bottom top", scrub: true } });
  ST.batch($$("[data-reveal]", v), { start: "top 92%", once: true, onEnter: (els) => G.from(els, { y: 48, opacity: 0, duration: 1.2, ease: "expo.out", stagger: .08, delay: wait(.2) }) });

  if (view === "stats") {
    ST.batch($$(".kpi", v), { start: "top 95%", once: true, onEnter: (els) => { G.from(els, { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: .07, delay: wait(.2) }); G.delayedCall(wait(.2), () => els.forEach((e) => countUp($("[data-count]", e)))); } });
    ST.create({ trigger: bind("durations"), start: "top 88%", once: true, onEnter: () => G.fromTo($$(".hbar__fill", bind("durations")), { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "expo.out", stagger: .05, delay: wait(.2) }) });
    const line = $("#areaLine");
    if (line) {
      const L = line.getTotalLength();
      G.set(line, { strokeDasharray: L, strokeDashoffset: L });
      ST.create({ trigger: line, start: "top 85%", once: true, onEnter: () => {
        G.to(line, { strokeDashoffset: 0, duration: 2, ease: "expo.inOut", delay: wait(.2) });
        G.from(".area .fill", { opacity: 0, duration: 1.2, delay: wait(1) });
        G.from(".area .pt", { scale: 0, transformOrigin: "50% 50%", duration: .6, ease: "back.out(3)", delay: wait(1.8) });
      } });
    }
    ST.create({ trigger: ".bars-v", start: "top 90%", once: true, onEnter: () => G.fromTo($$(".bars-v span"), { scaleY: 0 }, { scaleY: 1, duration: 1, ease: "expo.out", stagger: .03, delay: wait(.2) }) });
    $$(".spark path").forEach((p) => { const L = p.getTotalLength(); G.set(p, { strokeDasharray: L, strokeDashoffset: L }); ST.create({ trigger: p, start: "top 92%", once: true, onEnter: () => G.to(p, { strokeDashoffset: 0, duration: 1.6, ease: "expo.inOut", delay: wait(.3) }) }); });
    G.from(".badge", { opacity: 0, x: 20, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".dash", start: "top 90%" } });
  }
  if (view === "blog") {
    G.from(".filters button", { y: 16, opacity: 0, duration: .8, ease: "expo.out", stagger: .04, delay: wait(.35) });
    ST.batch(".post-card", { start: "top 95%", once: true, onEnter: (els) => G.from(els, { y: 60, opacity: 0, scale: .97, duration: 1.2, ease: "expo.out", stagger: .07, delay: wait(.4) }) });
  }
}

function buildPost() {
  const inner = $("[data-bind='post-title'] .line-mask > span");
  G.fromTo(inner, { yPercent: 110 }, { yPercent: 0, duration: 1.3, ease: "expo.out", delay: wait() });
  G.from([bind("post-meta"), bind("post-sum")], { opacity: 0, y: 14, duration: 1, ease: "expo.out", stagger: .08, delay: wait(.25) });
  G.from(".article", { opacity: 0, y: 40, duration: 1.2, ease: "expo.out", delay: wait(.4) });
  ST.batch(".prose > h2, .prose > pre, .prose > .tw, .prose > blockquote", { start: "top 92%", once: true, onEnter: (els) => G.from(els, { y: 28, opacity: 0, duration: 1, ease: "expo.out", stagger: .06, delay: wait(.2) }) });
  const links = $$("[data-anchor]");
  $$(".prose h2").forEach((h) => ST.create({ trigger: h, start: "top 45%", end: "bottom top", onToggle: (s) => { if (s.isActive) links.forEach((a) => a.classList.toggle("is-on", a.dataset.anchor === h.id)); } }));
  ST.batch(".article-nav a", { start: "top 95%", once: true, onEnter: (els) => G.from(els, { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: .08 }) });
}

function buildFooter() {
  G.fromTo($$("#footWord span"), { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: .12, ease: "none", scrollTrigger: { trigger: ".footer", start: "top bottom", end: "top 35%", scrub: true } });
  G.from(".footer__links a, .footer__meta > div", { y: 20, opacity: 0, duration: 1, ease: "expo.out", stagger: .04, scrollTrigger: { trigger: ".footer", start: "top 80%" } });
}

/* ============================================================
   PALETTE
   ============================================================ */
function initPalette() {
  const pal = $("#palette"), input = $("#q"), list = $("#results");
  const go = (h) => () => { location.hash = h; };
  const pages = [["Format · 포맷", ""], ["Numbers · 수치", "stats"], ["Journal · 문서", "blog"]].map(([t, h]) => ({ g: "Pages", t, sub: "", go: go(h) }));
  const posts = POSTS.map((p) => ({ g: "Journal", t: p.title, sub: p.cat, go: go("post-" + p.slug) }));
  const sections = [];
  const tmp = document.createElement("div");
  POSTS.forEach((p) => { tmp.innerHTML = p.html; $$("h2", tmp).forEach((h) => sections.push({ g: "Sections", t: h.textContent, sub: p.title, go: go("post-" + p.slug) })); });
  const tokens = TOKENS.map(([n, h]) => ({ g: "Tokens", t: n, sub: h, go: () => copy(h) }));
  const all = [...pages, ...posts, ...sections, ...tokens];
  let results = [], sel = 0, last = null;
  const open = () => {
    last = document.activeElement; pal.hidden = false; input.value = ""; search(); input.focus(); lenis?.stop(); document.body.style.overflow = "hidden";
    if (MOTION) { G.fromTo(".palette__backdrop", { opacity: 0 }, { opacity: 1, duration: .3 }); G.fromTo(".palette__box", { y: -16, opacity: 0, scale: .98 }, { y: 0, opacity: 1, scale: 1, duration: .5, ease: "expo.out" }); }
  };
  const close = () => { pal.hidden = true; lenis?.start(); document.body.style.overflow = ""; last?.focus?.(); };
  const hl = (t, q) => (q ? esc(t).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => `<mark>${m}</mark>`) : esc(t));
  function search() {
    const q = input.value.trim(), ql = q.toLowerCase();
    results = q ? all.filter((x) => x.t.toLowerCase().includes(ql) || x.sub.toLowerCase().includes(ql)).slice(0, 40) : [...pages, ...posts];
    sel = 0;
    if (!results.length) { list.innerHTML = `<li class="palette__none">결과 없음</li>`; return; }
    let g = "", html = "";
    results.forEach((r, i) => {
      if (r.g !== g) { g = r.g; html += `<li class="palette__group" role="presentation">${g}</li>`; }
      html += `<li class="palette__item" role="option" id="opt${i}" aria-selected="${i === sel}"><a href="#" data-i="${i}"><span>${hl(r.t, q)}</span><small>${esc(r.sub)}</small></a></li>`;
    });
    list.innerHTML = html; input.setAttribute("aria-activedescendant", "opt0");
  }
  const move = (d) => { if (!results.length) return; sel = (sel + d + results.length) % results.length; $$(".palette__item", list).forEach((li, i) => li.setAttribute("aria-selected", i === sel)); $(`#opt${sel}`)?.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", "opt" + sel); };
  const choose = (i) => { const r = results[i]; if (!r) return; close(); r.go(); };
  input.addEventListener("input", search);
  input.addEventListener("keydown", (e) => { if (e.key === "ArrowDown") { e.preventDefault(); move(1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); } else if (e.key === "Enter") { e.preventDefault(); choose(sel); } });
  list.addEventListener("click", (e) => { const a = e.target.closest("[data-i]"); if (a) { e.preventDefault(); choose(+a.dataset.i); } });
  $$("[data-open-search]").forEach((b) => b.addEventListener("click", open));
  $$("[data-close-search]").forEach((b) => b.addEventListener("click", close));
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.hidden ? open() : close(); }
    else if (e.key === "/" && pal.hidden && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); }
    else if (e.key === "Escape" && !pal.hidden) close();
  });
}

/* ============================================================
   BOOT
   ============================================================ */
function boot() {
  renderHome(); renderStats(); renderBlog();
  initMenu(); initPalette();
  if (MOTION) initMotion();
  else { $("#demoA").parentElement.style.display = "none"; $$(".mini-curtain__sheet").forEach((s) => (s.style.display = "none")); }
  route(false);
  addEventListener("hashchange", () => route(true));
  addEventListener("claude:export", (e) => e.detail?.setRows?.('[data-bind="posts"]', POSTS.map((p) => ({ 분류: p.cat, 제목: p.title, 요약: p.sum, 분량: readMin(p) + "분" }))));
}
boot();
