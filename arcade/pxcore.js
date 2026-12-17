/* =====================================================================
   🧩🎨 픽셀 공방 — 노노그램·픽셀아트가 함께 쓰는 바탕 (2026.12.17 효석쌤 요청)
   - 그림 창고(PXCAT 650여 개) 풀기 · 10/15/20칸으로 줄이기 · 배경 18가지 · 장면 12가지 · 캐릭터 조립
   - 노노그램 문제 만들기: 어떤 그림이든 '찍지 않고 차근차근 풀리는' 문제로 다듬어요(답은 늘 하나)
   - 저장: 반 전체(☁️ Firebase) 또는 이 기기(💻) — 같은 함수(PXDB)로 써요
   그림 한 장 = Uint8Array, 값 0 = 빈칸 · 1~63 = PXPAL 색
   ===================================================================== */
const PXA = (() => {
  const A2 = Object.fromEntries([...PXAB].map((c, i) => [c, i])), COL = [""].concat(PXPAL);
  const RGB = COL.map(c => c ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : [0, 0, 0]), LUM = RGB.map(([r, g, b]) => (r*.3 + g*.59 + b*.11)/255);
  const enc = a => { let s = ""; for (let i = 0; i < a.length;){ let j = i; while (j < a.length && a[j] === a[i]) j++; s += PXAB[a[i]] + (j - i > 1 ? j - i : ""); i = j; } return s; };
  const dec = (s, n) => { const o = new Uint8Array(n), re = /([^\d])(\d*)/g; let m, k = 0; while ((m = re.exec(s || "")) && k < n){ const c = A2[m[1]] || 0, e = Math.min(n, k + (+m[2] || 1)); while (k < e) o[k++] = c; } return o; };
  /* ---- 그림 창고 ---- */
  const LIB = [], CATS = PXCAT.map(([n, d]) => ({n, it: d.split("|").map(t => { const [nm, e, s] = t.split("~"), x = {i: LIB.length, n: nm, e, s}; LIB.push(x); return x.i; })}));
  const BYE = Object.fromEntries(LIB.map(x => [x.e, x.i])), memo = new Map();
  function lib(i, n = 30){ const k = i + "/" + n; let a = memo.get(k); if (!a){ if (memo.size > 900) memo.clear(); a = n === 30 ? dec(LIB[i].s, 900) : shrink(lib(i), 30, 30, n, n); memo.set(k, a); } return a; }
  /* 줄이기: 칸마다 가장 많은 색 (눈·코 같은 작은 어두운 점은 조금 더 쳐 줘요) */
  function shrink(a, w, h, W, H){
    const o = new Uint8Array(W*H), cnt = new Float32Array(64);
    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++){
      const x0 = X*w/W, x1 = (X + 1)*w/W, y0 = Y*h/H, y1 = (Y + 1)*h/H; cnt.fill(0);
      for (let y = Math.floor(y0); y < y1 - 1e-6; y++) for (let x = Math.floor(x0); x < x1 - 1e-6; x++){ const c = a[y*w + x], k = (Math.min(x + 1, x1) - Math.max(x, x0))*(Math.min(y + 1, y1) - Math.max(y, y0)); cnt[c] += k*(c && LUM[c] < .22 ? 1.35 : 1); }
      let b = 0; for (let c = 1; c < 64; c++) if (cnt[c] > cnt[b]) b = c; o[Y*W + X] = b; }
    return o; }
  const near = (a, w, h, W, H) => { if (W < w && H < h) return shrink(a, w, h, W, H); const o = new Uint8Array(W*H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o[y*W + x] = a[Math.floor((y + .5)*h/H)*w + Math.floor((x + .5)*w/W)]; return o; };
  const flipH = (a, w, h) => { const o = new Uint8Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y*w + x] = a[y*w + w - 1 - x]; return o; };
  const rng = seed => { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; };
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
  const put = (o, W, H, a, w, h, x, y) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const c = a[j*w + i], X = x + i, Y = y + j; if (c && X >= 0 && Y >= 0 && X < W && Y < H) o[Y*W + X] = c; } };

  /* ---- 배경 ---- */
  const C = h => COL.indexOf(h);
  const NV0 = C("#0b1030"), NV1 = C("#232c56"), NV2 = C("#3c4a80"), WH = C("#ffffff"), YL = C("#ffd93b"), YP = C("#fff0a0");
  function noise(R, s){ const g = new Map(), v = (x, y) => { const k = x + "," + y; if (!g.has(k)) g.set(k, R()); return g.get(k); }, f = t => t*t*(3 - 2*t);
    return (x, y) => { x /= s; y /= s; const X = Math.floor(x), Y = Math.floor(y), u = f(x - X), w = f(y - Y); return (v(X, Y)*(1 - u) + v(X + 1, Y)*u)*(1 - w) + (v(X, Y + 1)*(1 - u) + v(X + 1, Y + 1)*u)*w; }; }
  const mk = (W, H, f) => { const o = new Uint8Array(W*H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o[y*W + x] = f(x, y); return o; };
  const hill = (R, W, base, amp) => { const a = R()*9, b = R()*9, k = 1 + R()*1.2; return x => base + Math.sin(x/W*6.3*k + a)*amp + Math.sin(x/W*14 + b)*amp*.35; };
  const stars = (o, W, H, R, n, yMax = H) => { for (let i = 0; i < n; i++){ const x = Math.floor(R()*W), y = Math.floor(R()*yMax); o[y*W + x] = R() < .3 ? YL : R() < .5 ? YP : WH; } return o; };
  const two = (n, x, y, a, b, t = .5) => n(x, y) > t ? a : b;
  const sky = (R, W, a, b) => { const n = noise(R, 6); return (x, y) => two(n, x/1.6, y*1.5, a, b, .55); };
  const BGS = {
    night: ["🌙 밤하늘", (W, H, R) => { const s = sky(R, W, NV1, NV0), h = hill(R, W, H*.82, H*.05), n = noise(R, 4); return stars(mk(W, H, (x, y) => y > h(x) ? two(n, x, y, C("#0f4a2c"), C("#1f7f3f")) : s(x, y)), W, H, R, W*H/55, H*.75); }],
    day: ["☀️ 파란 하늘", (W, H, R) => { const n = noise(R, 7); return mk(W, H, (x, y) => { const v = n(x/1.5, y*1.3); return v > .72 ? WH : v > .62 ? C("#b4e4ff") : (x + y*3) % 11 < 5 ? C("#5cc0f5") : C("#8aa8ff") === 0 ? 0 : y > H*.6 ? C("#b4e4ff") : C("#5cc0f5"); }); }],
    meadow: ["🌿 풀밭", (W, H, R) => { const s = sky(R, W, C("#b4e4ff"), C("#5cc0f5")), h1 = hill(R, W, H*.55, H*.06), h2 = hill(R, W, H*.7, H*.05), n = noise(R, 3); const o = mk(W, H, (x, y) => y > h2(x) ? two(n, x, y, C("#37b24d"), C("#78d67f")) : y > h1(x) ? two(n, x, y, C("#83b81e"), C("#37b24d")) : s(x, y)); for (let i = 0; i < W*H/70; i++){ const x = Math.floor(R()*W), y = Math.floor(H*.74 + R()*H*.26); if (y < H) o[y*W + x] = [C("#f562a8"), YL, WH, C("#ff7a70")][Math.floor(R()*4)]; } return o; }],
    sea: ["🌊 바닷속", (W, H, R) => { const n = noise(R, 5), h = hill(R, W, H*.86, H*.04); const o = mk(W, H, (x, y) => y > h(x) ? two(n, x*2, y*2, C("#dba878"), C("#f3cfa5")) : y < H*.28 ? two(n, x, y*1.6, C("#5cc0f5"), C("#2c94d6")) : y < H*.6 ? two(n, x, y*1.6, C("#2c94d6"), C("#1b5e92")) : two(n, x, y*1.6, C("#1b5e92"), C("#2340a8"))); for (let i = 0; i < W*H/90; i++){ const x = Math.floor(R()*W), y = Math.floor(R()*H*.8); o[y*W + x] = C("#b4e4ff"); } for (let i = 0; i < W/7; i++){ let x = Math.floor(R()*W), t = 4 + Math.floor(R()*H*.22), y = H - 3; while (t-- > 0 && y > 0){ o[y*W + Math.max(0, Math.min(W - 1, x + (y >> 1 & 1)))] = C(t & 1 ? "#1f7f3f" : "#37b24d"); y--; } } return o; }],
    space: ["🚀 우주", (W, H, R) => { const n = noise(R, 9), m = noise(R, 4); return stars(mk(W, H, (x, y) => { const v = n(x, y); return v > .68 ? two(m, x, y, C("#6a35b5"), C("#3a1a6b")) : v > .5 ? two(m, x, y, C("#3a1a6b"), NV1) : two(m, x, y, NV1, NV0); }), W, H, R, W*H/28); }],
    snow: ["❄️ 눈 나라", (W, H, R) => { const s = sky(R, W, C("#8aa8ff"), C("#3c4a80")), h1 = hill(R, W, H*.55, H*.08), h2 = hill(R, W, H*.72, H*.04), n = noise(R, 4); const o = mk(W, H, (x, y) => y > h2(x) ? two(n, x, y, WH, C("#dcdcea")) : y > h1(x) ? two(n, x, y, C("#b4e4ff"), C("#dcdcea")) : s(x, y)); for (let i = 0; i < W*H/26; i++) o[Math.floor(R()*H*.75)*W + Math.floor(R()*W)] = WH; return o; }],
    desert: ["🏜️ 사막", (W, H, R) => { const s = sky(R, W, C("#ffbe6b"), C("#fff0a0")), h1 = hill(R, W, H*.55, H*.07), h2 = hill(R, W, H*.74, H*.06), n = noise(R, 5); return mk(W, H, (x, y) => y > h2(x) ? two(n, x, y*2, C("#e6ac13"), C("#dba878")) : y > h1(x) ? two(n, x, y*2, C("#ba8050"), C("#d9601a")) : s(x, y)); }],
    city: ["🏙️ 도시의 밤", (W, H, R) => { const s = sky(R, W, NV2, NV1), o = stars(mk(W, H, s), W, H, R, W*H/60, H*.5); let x = 0; while (x < W){ const w = 5 + Math.floor(R()*6), h = Math.floor(H*(.25 + R()*.45)), c = [C("#2f2d3d"), C("#54526b"), C("#14215c"), C("#3a1a6b")][Math.floor(R()*4)]; for (let y = H - h; y < H; y++) for (let i = 0; i < w && x + i < W; i++) o[y*W + x + i] = i && i < w - 1 && i % 2 && (H - y) % 3 === 1 && y > H - h ? (R() < .6 ? YL : C("#85849c")) : c; x += w + (R() < .3 ? 1 : 0); } return o; }],
    forest: ["🌲 숲", (W, H, R) => { const s = sky(R, W, C("#a5efe2"), C("#78d67f")), n = noise(R, 3), o = mk(W, H, (x, y) => y > H*.78 ? two(n, x, y, C("#4f7a14"), C("#83b81e")) : s(x, y)); for (let k = 0; k < W/4; k++){ const x = Math.floor(R()*W), t = Math.floor(H*(.35 + R()*.3)), b = Math.floor(H*(.74 + R()*.1)), c = [C("#0f4a2c"), C("#1f7f3f"), C("#12908f")][Math.floor(R()*3)]; for (let y = t; y < b; y++){ const r = Math.floor(((y - t) % 6)*.5 + (y - t)/(b - t)*4); for (let i = -r; i <= r; i++) if (x + i >= 0 && x + i < W) o[y*W + x + i] = i === -r ? C("#37b24d") : c; } for (let y = b; y < Math.min(H, b + 2); y++) o[y*W + x] = C("#633b20"); } return o; }],
    sunset: ["🌇 노을", (W, H, R) => { const n = noise(R, 6), L = ["#6a35b5", "#c4307f", "#ff7a70", "#ff922b", "#ffbe6b", "#fff0a0"].map(C), cx = W*(.25 + R()*.5); return mk(W, H, (x, y) => { if (y > H*.7) return two(n, x, y*3, C("#2340a8"), C(Math.abs(x - cx) < 4 + (y - H*.7)*.5 && y % 2 ? "#ffbe6b" : "#6a35b5")); if (Math.hypot(x - cx, y - H*.66) < H*.16) return YL; return L[Math.max(0, Math.min(5, Math.floor(y/(H*.7)*5 + n(x, y*2)*1.6)))]; }); }],
    candy: ["🍭 과자 나라", (W, H, R) => { const s = sky(R, W, C("#ffadd2"), C("#ffb8ad")), h = hill(R, W, H*.68, H*.06), o = mk(W, H, (x, y) => y > h(x) + 2 ? ((x + y) % 8 < 4 ? C("#8f5a33") : C("#633b20")) : y > h(x) ? C("#fff8e4") : s(x, y)); for (let i = 0; i < W*H/36; i++){ const x = Math.floor(R()*(W - 1)), y = Math.floor(H*.72 + R()*H*.27); if (y < H) o[y*W + x] = [C("#f562a8"), YL, C("#5cc0f5"), C("#b8e04a")][Math.floor(R()*4)]; } return o; }],
    volcano: ["🌋 공룡 시대", (W, H, R) => { const s = sky(R, W, C("#ffbe6b"), C("#ff7a70")), cx = W*(.3 + R()*.4), n = noise(R, 3); return mk(W, H, (x, y) => { const d = Math.abs(x - cx), t = H*.22; if (y > H*.76) return two(n, x, y, C("#4f7a14"), C("#83b81e")); if (y > t && d < W*.06 + (y - t)*.75) return y < t + 6 && n(x*2, y) > .35 || d < 1.6 + n(x, y)*2 && y < H*.6 ? C("#e03a3e") : two(n, x, y, C("#633b20"), C("#a35b5b")); return s(x, y); }); }],
    rainbow: ["🌈 무지개", (W, H, R) => { const n = noise(R, 5), L = ["#e03a3e", "#ff922b", "#ffd93b", "#37b24d", "#2c94d6", "#6a35b5"].map(C); return mk(W, H, (x, y) => { const d = Math.hypot(x - W/2, (y - H)*1.02), k = Math.floor((Math.min(W/2, H)*.96 - d)/(H*.07)); return k >= 0 && k < 6 ? L[k] : two(n, x, y*1.5, WH, C("#b4e4ff"), .62); }); }],
    room: ["🏠 방 안", (W, H, R) => { const p = [["#ffadd2", "#ffb8ad"], ["#b4e4ff", "#8aa8ff"], ["#c3f2c0", "#78d67f"], ["#fff0a0", "#ffbe6b"]][Math.floor(R()*4)].map(C); return mk(W, H, (x, y) => y > H*.75 ? ((x + (y >> 2 & 1)*5) % 10 === 0 || y % 4 === 0 ? C("#633b20") : C("#ba8050")) : y > H*.75 - 2 ? WH : x % 6 < 3 ? p[0] : p[1]); }],
    check: ["🏁 체크무늬", (W, H, R) => { const p = pair(R), k = 2 + Math.floor(R()*4); return mk(W, H, (x, y) => (Math.floor(x/k) + Math.floor(y/k)) % 2 ? p[0] : p[1]); }],
    dots: ["⚪ 물방울무늬", (W, H, R) => { const p = pair(R); return mk(W, H, (x, y) => { const r = Math.floor(y/8), X = (x + (r & 1)*4) % 8 - 3.5, Y = y % 8 - 3.5; return X*X + Y*Y < 6 ? p[1] : p[0]; }); }],
    stripe: ["📏 줄무늬", (W, H, R) => { const p = pair(R), d = R() < .5, k = 4 + Math.floor(R()*5); return mk(W, H, (x, y) => (d ? x + y : x) % k < k/2 ? p[0] : p[1]); }],
    brick: ["🧱 벽돌", (W, H, R) => mk(W, H, (x, y) => y % 4 === 3 || (x + (Math.floor(y/4) & 1)*4) % 8 === 7 ? C("#dba878") : (Math.floor(x/8 + y*.7)) % 3 ? C("#a01c30") : C("#e03a3e"))]
  };
  function pair(R){ const L = [["#f562a8", "#ffadd2"], ["#5cc0f5", "#b4e4ff"], ["#ffd93b", "#fff0a0"], ["#78d67f", "#c3f2c0"], ["#9a62e8", "#cbaaff"], ["#ff922b", "#ffbe6b"], ["#2f2d3d", "#54526b"], ["#35c9b7", "#a5efe2"]]; return L[Math.floor(R()*L.length)].map(C); }
  BGS.day[1] = (W, H, R) => { const n = noise(R, 7); return mk(W, H, (x, y) => { const v = n(x/1.5, y*1.3); return v > .7 ? WH : v > .6 ? C("#dcdcea") : two(n, x*2 + 50, y*2, C("#5cc0f5"), C("#2c94d6"), .42); }); };
  const bgOf = (k, W, H, seed) => (BGS[k] || BGS.night)[1](W, H, rng(seed));

  /* ---- 🌄 장면: 배경 + 그림 창고 친구들을 어울리게 놓아요 (씨앗 번호마다 달라요) ---- */
  const SC = [
    {n: "별밤 마을", e: "🏡", bg: "night", sky: "🌙⭐🌟🦉☁🎈🪐", big: "🏠🏡🏰🎡⛺🎪", gnd: "🐱🐶🦊🌲🌳🎃🦔🐰⛄"},
    {n: "바닷속 나라", e: "🐠", bg: "sea", sky: "🐟🐠🐬🦑🐡🐢🦈", big: "🐳🐙🦈🐢🐋🧜", gnd: "🦀🐚🪸🦞⚓🐙🦪"},
    {n: "우주 여행", e: "🚀", bg: "space", sky: "⭐🛰☄🌙🌟💫", big: "🚀🪐🌍🛸🤖👽", gnd: "👽👾🤖🛸🌕🔭"},
    {n: "겨울 왕국", e: "⛄", bg: "snow", sky: "❄☁🌙🦉🎈", big: "⛄🎅🏔🎄🏠🐧", gnd: "🐧🦌🌲🎄🛷🎁🦭⛸"},
    {n: "동물 농장", e: "🐄", bg: "meadow", sky: "☀☁🌈🐦🦋🐝", big: "🐮🏡🚜🐴🐷🐘", gnd: "🐔🐑🐷🌻🌳🐰🐤🌷🐐"},
    {n: "정글 탐험", e: "🦁", bg: "forest", sky: "🦜🦋☀🐦🐝", big: "🦁🐯🐘🦍🐊🐵", gnd: "🦎🐍🐸🍄🌴🦥🐆🌺"},
    {n: "사막 모험", e: "🐫", bg: "desert", sky: "☀🦅☁🪁", big: "🐪🐫🛖🦂🏜🌵", gnd: "🌵🦎🦂🐍🪨💀💎"},
    {n: "반짝이는 도시", e: "🚕", bg: "city", sky: "🌙⭐🚁🛸🎆", big: "🚕🚌🎡🏢🚓🦖", gnd: "🚗🚲🚦🛵🚑🚙🚚"},
    {n: "하늘 나라", e: "🎈", bg: "day", sky: "🎈☁🐦🪁🦋☀🕊", big: "🐉🌈✈🦄🏰🛩", gnd: "☁🦅🦄🧚🐲🎈"},
    {n: "달콤한 과자 나라", e: "🍭", bg: "candy", sky: "🍬🍭☁🍩🎈", big: "🎂🍦🧁🍰🍩🍨", gnd: "🍪🍫🍭🍮🧁🍓🍬🧸"},
    {n: "공룡 시대", e: "🦖", bg: "volcano", sky: "🦅☁☀🌟", big: "🦖🦕🦖🦕", gnd: "🥚🦎🌴🌿🦴🪨🍄🐊"},
    {n: "노을 해변", e: "🏖", bg: "sunset", sky: "🐦☁🪁⭐", big: "⛵🏝🐳🛳🌴🐬", gnd: "🦀🐚🐢⛱🥥🏐🚤🐟"},
    {n: "운동회", e: "⚽", bg: "meadow", sky: "🎈☀🎉☁", big: "🏆🏫🏟🥅", gnd: "⚽🏀🏐🎾🏸🥇🚩📣🏈"},
    {n: "신나는 교실", e: "🎒", bg: "room", sky: "🎈💡⏰🖼🎨", big: "🎒📚🖥🔬🧸", gnd: "✏📕🪑⚽🌱📐🎹🤖"},
    {n: "음악회", e: "🎸", bg: "stripe", sky: "🎵🎶⭐✨", big: "🎹🎸🥁🎻🎺", gnd: "🎤🎧🎷🪗📻🐱🐻"}];
  const emo = s => { try { return [...new Intl.Segmenter().segment(s)].map(x => x.segment); } catch(e){ return [...s]; } };
  const ids = s => emo(s).map(e => BYE[e.replace(/\ufe0f/g, "")]).filter(i => i !== undefined);
  function scene(t, W, H, seed){
    const T = SC[t], R = rng(seed*31 + t), o = bgOf(T.bg, W, H, seed + 7), box = [], pick = L => L[Math.floor(R()*L.length)];
    const ok = (x, y, n, g) => box.every(b => x + n - g <= b[0] || b[0] + b[2] - g <= x || y + n - g <= b[1] || b[1] + b[2] - g <= y);
    const deck = L => { let q = []; return () => { if (!q.length) q = L.slice(); const k = Math.floor(R()*q.length); return q.splice(k, 1)[0]; }; };
    const place = (L, n, y0, y1, g) => { for (let k = 0; k < 40; k++){ const x = Math.floor(R()*(W - n + 1)), y = Math.floor(y0 + R()*Math.max(1, y1 - y0)); if (!ok(x, y, n, g)) continue; box.push([x, y, n]); let a = lib(typeof L === "function" ? L() : pick(L), n); if (R() < .5) a = flipH(a, n, n); put(o, W, H, a, n, n, x, y); return true; } return false; };
    if (H >= 60){   // 🏔️ 조각이 아주 많은 그림: 큰 주인공 여럿 + 크고 작은 친구들을 앞뒤로 빽빽하게
      const B = ids(T.big), S = deck(ids(T.sky)), G = deck(ids(T.gnd)), Bd = deck(B), up = (n, y0, y1, L, g) => { for (let k = 0; k < 60; k++){ const x = Math.floor(R()*(W - n + 1)), y = Math.floor(y0 + R()*Math.max(1, y1 - y0)); if (!ok(x, y, n, g)) continue; box.push([x, y, n]); let a = near(lib(L()), 30, 30, n, n); if (R() < .5) a = flipH(a, n, n); put(o, W, H, a, n, n, x, y); return; } };
      const hero = H >= 100 ? 60 : 45, area = W*H; for (let i = 0; i < Math.max(1, Math.round(W/95)); i++) up(hero, H - hero - 12, H - hero - 1, Bd, 4);
      for (let i = 0; i < area/2600; i++) up(30, H*.5, H - 30, R() < .4 ? Bd : G, 4); for (let i = 0; i < area/1300; i++) up(R() < .5 ? 20 : 15, H*.58, H - 18, G, 3);
      for (let i = 0; i < area/3600; i++) up(R() < .5 ? 30 : 20, 1, H*.34, S, 1); for (let i = 0; i < area/2600; i++) up(15, 1, H*.45, S, 1); return o; }
    const big = H >= 50 ? 30 : H >= 40 ? (R() < .6 ? 30 : 20) : 20, B = ids(T.big), S = deck(ids(T.sky)), G = deck(ids(T.gnd)), usedB = pick(B);
    place([usedB], big, Math.max(0, H - big - 3), H - big, 0); if (W >= 60) place(B.filter(i => i !== usedB), 20, H - 23, H - 20, 2);
    const gs = H >= 40 ? 15 : 10; for (let i = 0; i < W/14; i++) place(G, R() < .6 ? gs : 10, H*.6, H - gs, 3);
    for (let i = 0; i < W/13; i++) place(S, R() < .35 ? 15 : 10, 0, H*.32, 1);
    return o; }

  /* 📖 도감: 그림 창고 친구들을 칸칸이 모아요 (pool: 그림 번호들 또는 {a,w,h} 작품들) */
  function album(pool, W, H, seed){ const R = rng(seed*17 + 3), o = new Uint8Array(W*H), k = W >= 120 && R() < .5 ? 34 : W < 80 ? 15 : 23, cx = Math.max(1, Math.floor(W/k)), cy = Math.max(1, Math.floor(H/k)), L = pool.slice(), T = ["stripe", "check", "dots"];
    for (let i = L.length - 1; i > 0; i--){ const j = Math.floor(R()*(i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    for (let r = 0; r < cy; r++) for (let c = 0; c < cx; c++){ const x0 = Math.floor(c*W/cx), x1 = Math.floor((c + 1)*W/cx), y0 = Math.floor(r*H/cy), y1 = Math.floor((r + 1)*H/cy), w = x1 - x0, h = y1 - y0, b = bgOf(T[Math.floor(R()*3)], w, h, Math.floor(R()*1e6)), n = Math.min(w, h) >= 32 ? 30 : Math.min(w, h) >= 21 ? 20 : Math.min(w, h) >= 17 ? 15 : 10, p = L[(r*cx + c) % L.length];
      for (let i = 0; i < w; i++){ b[i] = WH; b[(h - 1)*w + i] = WH; } for (let i = 0; i < h; i++){ b[i*w] = WH; b[i*w + w - 1] = WH; } put(o, W, H, b, w, h, x0, y0);
      if (typeof p === "number") put(o, W, H, lib(p, n), n, n, x0 + ((w - n) >> 1), y0 + ((h - n) >> 1)); else { const m = Math.min((w - 2)/p.w, (h - 2)/p.h), pw = Math.max(1, Math.round(p.w*m)), ph = Math.max(1, Math.round(p.h*m)); put(o, W, H, near(p.a, p.w, p.h, pw, ph), pw, ph, x0 + ((w - pw) >> 1), y0 + ((h - ph) >> 1)); } }
    return o; }
  /* 🗺️ 세계 여행: 서로 다른 장면 여러 개를 한 장에 */
  function world(W, H, seed){ const R = rng(seed*13 + 5), gx = W >= 200 ? 4 : W >= 120 ? 3 : 2, gy = H >= 150 ? 3 : 2, o = new Uint8Array(W*H), T = SC.map((_, i) => i); for (let i = T.length - 1; i > 0; i--){ const j = Math.floor(R()*(i + 1)); [T[i], T[j]] = [T[j], T[i]]; }
    for (let r = 0; r < gy; r++) for (let c = 0; c < gx; c++){ const x0 = Math.floor(c*W/gx), y0 = Math.floor(r*H/gy), w = Math.floor((c + 1)*W/gx) - x0, h = Math.floor((r + 1)*H/gy) - y0, a = scene(T[r*gx + c], w, h, Math.floor(R()*1e6)); for (let i = 0; i < w; i++) a[i] = a[(h - 1)*w + i] = WH; for (let i = 0; i < h; i++) a[i*w] = a[i*w + w - 1] = WH; put(o, W, H, a, w, h, x0, y0); } return o; }

  /* ---- 🧩 캐릭터 조립 (24×24) : 부품 고르기 ---- */
  const MK = {body: ["동글이", "네모", "물방울", "콩", "버섯", "유령", "공룡", "꼬마"], ear: ["없음", "고양이", "토끼", "곰", "강아지", "뿔", "더듬이", "안테나", "새싹", "날개귀"], eye: ["점눈", "왕눈", "반짝눈", "졸린눈", "외눈", "하트눈", "안경", "화난눈", "윙크", "선글라스"], mouth: ["방긋", "입벌림", "고양이입", "송곳니", "메롱", "부리", "콧수염", "일자"], deco: ["민무늬", "배 무늬", "점박이", "줄무늬", "볼터치", "별", "하트", "넥타이"], arm: ["없음", "차렷", "만세", "날개", "집게", "망토"], hat: ["없음", "왕관", "리본", "모자", "마법사", "꽃", "헤드폰", "달걀 껍질", "산타", "머리띠"]};
  const MKN = {body: "몸", ear: "귀·뿔", eye: "눈", mouth: "입", deco: "무늬", arm: "팔", hat: "머리 장식"};
  const MKC = [["#ff7a70", "#e03a3e"], ["#ffbe6b", "#ff922b"], ["#ffd93b", "#e6ac13"], ["#b8e04a", "#83b81e"], ["#78d67f", "#37b24d"], ["#a5efe2", "#35c9b7"], ["#5cc0f5", "#2c94d6"], ["#8aa8ff", "#3f6be8"], ["#cbaaff", "#9a62e8"], ["#ffadd2", "#f562a8"], ["#dba878", "#ba8050"], ["#ffffff", "#b3b3c8"], ["#85849c", "#54526b"], ["#fff8e4", "#f3cfa5"]];
  function maker(p){
    const N = 24, o = new Uint8Array(N*N), K = C("#14121f"), [c1, c2] = MKC[p.c1 || 0].map(C), [d1, d2] = MKC[p.c2 || 0].map(C);
    const S = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) o[y*N + x] = c; }, M = (x, y, c) => { S(x, y, c); S(23 - x, y, c); };
    const inB = [ (x, y) => (x*x)/56 + (y - 14)**2/50 < 1, (x, y) => Math.abs(x) < 7.6 && Math.abs(y - 14) < 7 && Math.abs(x) + Math.abs(y - 14) < 13.4, (x, y) => y > 6 && (x*x)/(Math.min(1, (y - 5)/10)**1.2*56) + Math.max(0, y - 14)**2/50 < 1, (x, y) => (x*x)/36 + (y - 14)**2/58 < 1,
      (x, y) => y < 14 ? (x*x)/90 + (y - 14)**2/60 < 1 : Math.abs(x) < 5.6 && y < 21.5, (x, y) => y < 13 ? x*x/52 + (y - 13)**2/46 < 1 : Math.abs(x) < 7.2 && y < 21 - ((Math.floor(x + 12) % 4 < 2) ? 2 : 0), (x, y) => (x*x)/46 + (y - 12)**2/34 < 1 || (x*x)/30 + (y - 18)**2/16 < 1, (x, y) => (x*x)/58 + (y - 11.5)**2/34 < 1 || Math.abs(x) < 4.6 && y >= 14 && y < 21.5][p.body || 0];
    // 팔 (몸 뒤)
    if (p.arm === 1) for (let y = 13; y < 18; y++){ M(3, y, c2); M(4, y, c1); }
    if (p.arm === 2) for (let i = 0; i < 5; i++){ M(4 - i*.5, 13 - i, c1); M(3 - i*.5, 13 - i, c2); }
    if (p.arm === 3) for (let i = 0; i < 5; i++) for (let y = 9 + i*.6; y < 17 - i; y++) M(4 - i, y, i % 2 ? d1 : d2);
    if (p.arm === 4){ for (let y = 11; y < 15; y++) M(4, y, c2); [[1, 7], [1, 8], [2, 9], [3, 9], [4, 8], [4, 7], [2, 10], [3, 10]].forEach(q => M(q[0], q[1], c1)); }
    if (p.arm === 5) for (let y = 12; y < 23; y++) for (let x = 5 - (y - 12)*.35; x < 12; x++) M(x, y, (x + y | 0) % 5 ? d1 : d2);
    // 귀
    const E = p.ear; if (E === 1) for (let i = 0; i < 5; i++) for (let x = 5; x <= 5 + i; x++) M(x, 3 + i, x === 6 && i > 2 ? d1 : c1);
    if (E === 2) for (let y = 0; y < 9; y++) for (let x = 6; x < 9; x++) M(x, y, x === 7 && y > 1 ? d1 : c1);
    if (E === 3) for (let y = 4; y < 9; y++) for (let x = 3; x < 8; x++) if ((x - 5)**2 + (y - 6)**2 < 6) M(x, y, (x - 5)**2 + (y - 6)**2 < 1.5 ? d1 : c1);
    if (E === 4) for (let y = 7; y < 14; y++) for (let x = 2; x < 5; x++) if (y < 13 || x === 3) M(x, y, c2);
    if (E === 5) [[6, 6], [6, 5], [5, 4], [5, 3], [6, 7], [7, 7], [7, 6]].forEach(q => M(q[0], q[1], d1)); if (E === 6){ [[9, 6], [8, 5], [8, 4], [7, 3]].forEach(q => M(q[0], q[1], K)); M(6, 2, d1); M(7, 2, d1); M(6, 1, d1); M(7, 1, d1); }
    if (E === 7){ for (let y = 3; y < 8; y++) M(11, y, C("#85849c")); M(11, 1, C("#e03a3e")); M(11, 2, C("#e03a3e")); M(10, 1, C("#e03a3e")); M(10, 2, C("#ff7a70")); }
    if (E === 8){ for (let y = 3; y < 8; y++) S(12, y, C("#1f7f3f")); [[13, 3], [14, 2], [15, 2], [15, 1], [14, 1], [16, 1], [11, 4], [10, 3], [9, 3], [9, 2], [10, 2], [8, 2]].forEach(q => S(q[0], q[1], C("#78d67f"))); }
    if (E === 9) for (let i = 0; i < 4; i++) for (let y = 6 + i; y < 10; y++) M(3 - i + 2, y - i, d1);
    // 몸
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (inB(x - 11.5, y)) o[y*N + x] = inB(x - 11.5 + 2, y + 2) && !inB(x - 11.5 - 1.5, y - 1) || !inB(x - 11.5, y + 2) ? c1 : inB(x - 11.5 + 1.2, y + 1.5) ? c1 : c1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (inB(x - 11.5, y) && (!inB(x - 11.5, y + 2) || !inB(x - 11.5 + 2, y + 1))) o[y*N + x] = c2;
    if (p.body === 4) for (let y = 14; y < 22; y++) for (let x = 6; x < 18; x++) if (inB(x - 11.5, y)) o[y*N + x] = C("#f3cfa5");
    if (p.body === 6) [[19, 10], [20, 12], [20, 14], [19, 8], [19, 17], [20, 19]].forEach(q => { S(q[0], q[1], d1); S(q[0] - 1, q[1], d2); });
    // 무늬
    const D = p.deco, B = (x, y, c) => { if (inB(x - 11.5, y)) S(x, y, c); };
    if (D === 1) for (let y = 15; y < 22; y++) for (let x = 7; x < 17; x++) if ((x - 11.5)**2/14 + (y - 18.5)**2/9 < 1) B(x, y, d1);
    if (D === 2) [[6, 9], [7, 9], [17, 10], [16, 17], [17, 17], [6, 17], [8, 19], [14, 20], [10, 7], [18, 13], [5, 13]].forEach(q => B(q[0], q[1], d1));
    if (D === 3) for (let y = 8; y < 22; y += 3) for (let x = 0; x < N; x++) if (Math.abs(x - 11.5) > 5 || y > 17) B(x, y, d1);
    if (D === 5) [[11, 17], [12, 17], [10, 18], [11, 18], [12, 18], [13, 18], [11, 19], [12, 19], [10, 20], [13, 20]].forEach(q => B(q[0], q[1], YL));
    if (D === 6) [[10, 17], [13, 17], [9, 18], [10, 18], [11, 18], [12, 18], [13, 18], [14, 18], [10, 19], [11, 19], [12, 19], [13, 19], [11, 20], [12, 20]].forEach(q => B(q[0], q[1], C("#e03a3e")));
    if (D === 7) [[11, 17], [12, 17], [11, 18], [12, 18], [10, 19], [11, 19], [12, 19], [13, 19], [11, 20], [12, 20]].forEach(q => B(q[0], q[1], d2)); if (D === 7){ M(9, 17, WH); M(10, 17, WH); }
    // 발
    if (p.body !== 5) for (let x = 7; x < 10; x++){ M(x, 21, c2); M(x, 22, c2); }
    // 테두리
    const q = o.slice(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!q[y*N + x]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < N && Y < N && q[Y*N + X]){ o[y*N + x] = K; break; } }
    // 눈
    const e = p.eye, ey = p.body === 7 ? 10 : p.body === 4 ? 11 : 11; const big = (f) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) M(7 + x, ey - 1 + y, WH); f && f(); };
    if (e === 0){ M(8, ey, K); M(8, ey + 1, K); } if (e === 1) big(() => { M(8, ey, K); M(9, ey, K); M(8, ey + 1, K); M(9, ey + 1, K); });
    if (e === 2){ for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) M(7 + x, ey - 1 + y, K); S(7, ey - 1, WH); S(14, ey - 1, WH); S(8, ey, WH); S(15, ey, WH); S(9, ey + 2, C("#5cc0f5")); S(16, ey + 2, C("#5cc0f5")); }
    if (e === 3) for (let x = 7; x < 10; x++) M(x, ey + 1, K); if (e === 4){ for (let y = -2; y < 4; y++) for (let x = 9; x < 12; x++) if (!(x === 9 && (y === -2 || y === 3))) M(x, ey + y, WH); M(11, ey, K); M(11, ey + 1, K); M(10, ey, d2); M(10, ey + 1, d2); }
    if (e === 5) [[7, 0], [9, 0], [7, 1], [8, 1], [9, 1], [8, 2]].forEach(t => M(t[0], ey - 1 + t[1], C("#e03a3e"))); if (e === 6){ for (let x = 6; x < 11; x++){ M(x, ey - 2, K); M(x, ey + 2, K); } for (let y = -1; y < 2; y++){ M(6, ey + y, K); M(10, ey + y, K); for (let x = 7; x < 10; x++) M(x, ey + y, WH); } M(8, ey, K); M(11, ey, K); }
    if (e === 7){ big(() => { M(8, ey + 1, K); M(9, ey + 1, K); }); M(6, ey - 2, K); M(7, ey - 2, K); M(8, ey - 1, K); M(9, ey - 1, K); M(7, ey - 1, K); } if (e === 8){ S(8, ey, K); S(8, ey + 1, K); S(8, ey - 1, K); S(14, ey, K); S(15, ey - 1, K); S(16, ey, K); }
    if (e === 9){ for (let x = 6; x < 18; x++) S(x, ey - 1, K); for (let y = 0; y < 2; y++) for (let x = 6; x < 11 - y; x++) M(x, ey + y, K); M(7, ey, C("#85849c")); }
    // 입
    const m = p.mouth, my = ey + 4; if (m === 0){ M(10, my, K); M(11, my + 1, K); } if (m === 1){ for (let x = 10; x < 12; x++){ M(x, my, K); M(x, my + 1, C("#a01c30")); } M(11, my + 2, C("#ff7a70")); }
    if (m === 2){ M(11, my, C("#f562a8")); M(11, my + 1, K); M(10, my + 2, K); M(9, my + 1, K); } if (m === 3){ for (let x = 9; x < 12; x++) M(x, my, K); M(9, my + 1, WH); } if (m === 4){ for (let x = 9; x < 12; x++) M(x, my, K); for (let y = 1; y < 3; y++){ S(12, my + y, C("#f562a8")); S(13, my + y, C("#f562a8")); } }
    if (m === 5){ for (let x = 10; x < 12; x++) M(x, my - 1, C("#ff922b")); M(9, my, C("#ff922b")); M(10, my, C("#ff922b")); M(11, my, C("#ff922b")); M(11, my + 1, C("#d9601a")); } if (m === 6){ for (let x = 8; x < 12; x++) M(x, my, C("#633b20")); M(7, my - 1, C("#633b20")); M(9, my + 1, C("#633b20")); M(8, my + 1, C("#633b20")); } if (m === 7) for (let x = 10; x < 12; x++) M(x, my, K);
    if (D === 4){ M(5, ey + 3, C("#ff7a70")); M(6, ey + 3, C("#ff7a70")); }
    // 머리 장식
    const h = p.hat, ty = p.body === 2 ? 6 : 6; const R4 = (x0, x1, y, c) => { for (let x = x0; x <= x1; x++) S(x, y, c); };
    if (h === 1){ R4(7, 16, ty + 1, C("#e6ac13")); R4(7, 16, ty, YL); R4(7, 16, ty - 1, YL); [7, 11, 12, 16].forEach(x => S(x, ty - 2, YL)); [7, 16].forEach(x => S(x, ty - 3, YL)); S(11, ty - 3, YL); S(12, ty - 3, YL); S(11, ty, C("#e03a3e")); S(12, ty, C("#e03a3e")); S(8, ty, C("#5cc0f5")); S(15, ty, C("#5cc0f5")); }
    if (h === 2) [[13, 5], [13, 6], [13, 7], [14, 6], [15, 5], [16, 4], [16, 5], [16, 6], [16, 7], [15, 6], [15, 7], [17, 4], [17, 8], [17, 5], [17, 6], [17, 7], [12, 4], [12, 5], [12, 6], [12, 7], [12, 8], [11, 4], [11, 8], [11, 5], [11, 6], [11, 7]].forEach(t => S(t[0] + 1, t[1], t[0] === 14 ? d2 : C("#f562a8")));
    if (h === 3){ for (let y = 3; y < 7; y++) R4(7 + (y === 3 ? 1 : 0), 16 - (y === 3 ? 1 : 0), y, d1); R4(7, 21, 7, d2); } if (h === 4){ for (let i = 0; i < 7; i++) R4(12 - Math.ceil(i*.8), 12 + Math.ceil(i*.7), i, C("#6a35b5")); R4(4, 19, 7, C("#3a1a6b")); R4(7, 16, 6, YL); S(12, 3, YP); }
    if (h === 5) [[15, 4], [17, 4], [16, 3], [16, 5], [15, 3], [17, 5], [15, 5], [17, 3]].forEach(t => S(t[0], t[1], C("#ffadd2"))), S(16, 4, YL); if (h === 6){ R4(6, 17, 4, K); M(5, 5, K); M(4, 6, K); M(4, 7, K); for (let y = 8; y < 13; y++){ M(3, y, d1); M(2, y, d1); M(4, y, d2); } }
    if (h === 7){ for (let y = 2; y < 7; y++){ const r = [2, 4, 5, 6, 6][y - 2]; R4(12 - r, 11 + r, y, WH); } for (let x = 6; x < 18; x++) if (x % 3) S(x, 7, WH); S(8, 5, C("#dcdcea")); S(15, 4, C("#dcdcea")); }
    if (h === 8){ for (let i = 0; i < 5; i++) R4(9 - i*.6, 14 + i*.7, 2 + i, C("#e03a3e")); R4(6, 18, 7, WH); R4(6, 18, 6, WH); S(16, 3, C("#e03a3e")); S(17, 4, C("#e03a3e")); S(18, 4, WH); S(19, 4, WH); S(18, 5, WH); S(19, 5, WH); } if (h === 9){ R4(5, 18, 8, d1); S(17, 9, d2); S(18, 10, d2); S(19, 9, d2); }
    return o; }
  const mkRand = R => { const p = {}; for (const k in MK) p[k] = Math.floor(R()*MK[k].length); p.c1 = Math.floor(R()*MKC.length); do p.c2 = Math.floor(R()*MKC.length); while (p.c2 === p.c1); return p; };

  /* ---- 🧩 노노그램: 줄 하나만 보고 알 수 있는 칸 찾기 → 차근차근 풀리는지 확인 ---- */
  const clue = (a, i, st, n) => { const L = []; let r = 0; for (let k = 0; k < n; k++){ if (a[i + k*st] === 1) r++; else if (r){ L.push(r); r = 0; } } if (r) L.push(r); return L; };
  function line(cl, a, i, st, n){   // a: 0 모름 · 1 칠 · 2 빈칸 → 확실한 칸을 채워요. 바뀐 자리 목록, 모순이면 null
    const K = cl.length, W = n + 2, F = new Uint8Array((K + 1)*W), B = new Uint8Array((K + 2)*W), v = k => a[i + k*st], pre = new Uint8Array(n + 1); for (let k = 0; k < n; k++) pre[k + 1] = pre[k] + (v(k) === 2 ? 1 : 0);
    F[0] = 1; for (let p = 1; p <= n; p++) F[p] = F[p - 1] && v(p - 1) !== 1 ? 1 : 0;
    for (let c = 1; c <= K; c++){ const L = cl[c - 1]; for (let p = 1; p <= n; p++){ let ok = F[c*W + p - 1] && v(p - 1) !== 1; if (!ok && p >= L && pre[p] === pre[p - L]){ const q = p - L; ok = q === 0 ? c === 1 : v(q - 1) !== 1 && F[(c - 1)*W + q - 1]; } F[c*W + p] = ok ? 1 : 0; } }
    if (!F[K*W + n]) return null;
    B[K*W + n] = 1; for (let p = n - 1; p >= 0; p--) B[K*W + p] = B[K*W + p + 1] && v(p) !== 1 ? 1 : 0;
    for (let c = K - 1; c >= 0; c--){ const L = cl[c]; for (let p = n - 1; p >= 0; p--){ let ok = B[c*W + p + 1] && v(p) !== 1; if (!ok && p + L <= n && pre[p + L] === pre[p]){ const q = p + L; ok = q === n ? c === K - 1 : v(q) !== 1 && B[(c + 1)*W + q + 1]; } B[c*W + p] = ok ? 1 : 0; } }
    const can1 = new Uint8Array(n), can0 = new Uint8Array(n);
    for (let c = 0; c <= K; c++) for (let p = 0; p < n; p++) if (F[c*W + p] && v(p) !== 1 && B[c*W + p + 1]) can0[p] = 1;
    for (let c = 0; c < K; c++){ const L = cl[c]; for (let p = 0; p + L <= n; p++){ if (pre[p + L] !== pre[p]) continue; const l = p === 0 ? c === 0 : v(p - 1) !== 1 && F[c*W + p - 1], q = p + L, r = q === n ? c === K - 1 : v(q) !== 1 && B[(c + 1)*W + q + 1]; if (l && r){ for (let k = p; k < q; k++) can1[k] = 1; if (p) can0[p - 1] = 1; if (q < n) can0[q] = 1; } } }
    const ch = []; for (let p = 0; p < n; p++) if (!v(p) && can1[p] !== can0[p]){ a[i + p*st] = can1[p] ? 1 : 2; ch.push(p); } return ch; }
  function solve(m, w, h, start){ const R = [], Q = []; for (let y = 0; y < h; y++) R.push(clue(m, y*w, 1, w)); for (let x = 0; x < w; x++) Q.push(clue(m, x, w, h));
    const a = start ? start.slice() : new Uint8Array(w*h), dr = new Uint8Array(h).fill(1), dc = new Uint8Array(w).fill(1); let go = true;
    while (go){ go = false; for (let y = 0; y < h; y++) if (dr[y]){ dr[y] = 0; const c = line(R[y], a, y*w, 1, w); if (c === null) return null; if (c.length){ go = true; c.forEach(x => dc[x] = 1); } } for (let x = 0; x < w; x++) if (dc[x]){ dc[x] = 0; const c = line(Q[x], a, x, w, h); if (c === null) return null; if (c.length){ go = true; c.forEach(y => dr[y] = 1); } } }
    return a; }
  /* 그림 → 칠할 칸: 테두리 + 어두운 곳 (반쯤 차게), 그다음 끝까지 풀리게 몇 칸만 다듬어요 */
  function maskOf(a, w, h, seed = 1){
    const n = w*h, R = rng(seed), m = new Uint8Array(n); let full = 0; for (let i = 0; i < n; i++) if (a[i]) full++;
    if (full > n*.93){   // 배경까지 꽉 찬 그림: 밝기로 나눠요
      const L = Array.from(a, c => LUM[c]), U = [...new Set(L)].sort((p, q) => p - q); let best = null;
      for (let k = 0; k + 1 < U.length; k++){ const t = (U[k] + U[k + 1])/2; let d = 0; L.forEach(v => { if (v > t) d++; }); d /= n; for (const inv of [0, 1]){ const e = Math.abs((inv ? 1 - d : d) - .56); if (!best || e < best.e) best = {e, t, inv}; } }
      if (best && best.e < .36) L.forEach((v, i) => m[i] = (v > best.t) !== !!best.inv ? 1 : 0); else { const z = noise(R, 2.6); for (let i = 0; i < n; i++) m[i] = z(i % w, Math.floor(i/w)) > .46 ? 1 : 0; }
      return fix(m, w, h, R).m; }
    /* 빈 바탕이 있는 그림: 테두리 + 색이 바뀌는 선 + 어두운 색 → 몇 가지로 만들어 보고, 가장 덜 고쳐도 풀리는 것을 골라요 */
    const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[y*w + x]; let best = null;
    for (const [edge, part] of [[1, .72], [1, .55], [0, .72], [1, .88], [0, .6], [0, .9]]){
      const q = new Uint8Array(n), inn = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = y*w + x; if (!a[i]) continue; const N = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)]; if (N.some(v => !v) || edge && N.some(v => v !== a[i] && LUM[v] > LUM[a[i]] + .04)) q[i] = 1; else inn.push(i); }
      const cnt = {}; inn.forEach(i => cnt[a[i]] = (cnt[a[i]] || 0) + 1); const cs = Object.keys(cnt).sort((p, r) => LUM[p] - LUM[r]); let k = full - inn.length; const goal = Math.min(full*part, n*.58);
      for (const c of cs){ if (k + cnt[c]/2 > goal) continue; inn.forEach(i => { if (a[i] == c) q[i] = 1; }); k += cnt[c]; }
      const r = fix(q, w, h, R); let d = 0, on = 0; for (let i = 0; i < n; i++){ if (r.m[i] !== q[i]) d++; on += r.m[i]; } const e = d/n + Math.max(0, on/full - .9)*1.5; if (!best || e < best.e) best = {e, m: r.m}; if (e < .035) break; }
    return best.m; }
  /* 끝까지 풀리게: 막힌 칸 가운데 하나씩 뒤집어 보고 막힌 칸이 줄어들면 남겨요 */
  function fix(m, w, h, R){ const n = w*h, left = q => { const s = solve(q, w, h), L = []; if (s) for (let i = 0; i < n; i++) if (!s[i]) L.push(i); return s ? L : [...q.keys()]; }; let un = left(m), t = 0; const mx = n > 500 ? 110 : 160;
    while (un.length && t++ < mx){ const q = m.slice(), i = un[Math.floor(R()*un.length)]; q[i] ^= 1; const u = left(q); if (u.length < un.length || u.length === un.length && R() < .2){ m = q; un = u; } }
    while (un.length){ m = m.slice(); un.forEach(i => m[i] = 1); un = left(m); } return {m}; }
  /* ♾️ 무늬: 대칭으로 만든 새 문제 */
  function pattern(n, seed){ const R = rng(seed), z = noise(R, n/5 + 1), k = Math.floor(R()*3), p = [C("#f562a8"), C("#5cc0f5"), C("#ffd93b"), C("#78d67f"), C("#9a62e8"), C("#ff922b"), C("#35c9b7"), C("#ff7a70")], a = p[Math.floor(R()*8)], b = p[Math.floor(R()*8)], o = new Uint8Array(n*n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ const X = Math.min(x, n - 1 - x), Y = k ? Math.min(y, n - 1 - y) : y, u = k === 2 && Y > X ? z(Y, X) : z(X, Y); o[y*n + x] = u > .46 ? (u > .64 ? b : a) : 0; } if (!o.some(v => v)) o[0] = a; return o; }

  /* ---- 그리기 ---- */
  function paint(cv, a, w, h, s, bg){ cv.width = w*s; cv.height = h*s; const g = cv.getContext("2d"); if (bg && typeof bg === "string"){ g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); } for (const L of [typeof bg === "object" && bg, a]) if (L) for (let i = 0; i < w*h; i++) if (L[i]){ g.fillStyle = COL[L[i]]; g.fillRect(i % w*s, Math.floor(i/w)*s, s, s); } return cv; }
  const thumbs = (root, f) => root.querySelectorAll("canvas[data-px]").forEach(c => { const r = f(c.dataset.px, c); if (r) paint(c, r.a, r.w, r.h, r.s || Math.max(1, Math.floor(90/r.w)), r.bg); });
  function png(a, w, h, name, bg){ const c = paint(document.createElement("canvas"), a, w, h, Math.max(1, Math.floor(960/Math.max(w, h))), bg); c.toBlob(b => { const u = URL.createObjectURL(b), l = document.createElement("a"); l.href = u; l.download = `${name || "픽셀아트"}.png`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }); }
  return {COL, LUM, enc, dec, LIB, CATS, lib, shrink, near, flipH, rng, hash, put, BGS, bgOf, SC, scene, album, world, MK, MKN, MKC, maker, mkRand, clue, line, solve, maskOf, pattern, paint, thumbs, png};
})();

/* ---------- 💾 저장: ☁️ 반 전체 / 💻 이 기기 (길은 "px/아이디", "nono/방/t/3" 처럼 · arcade/{반} 아래) ---------- */
const PXDB = {
  cloud(){ return Store.mode === "cloud" && !!Store.fs; },
  key(){ return `arcade.px.${(Store.cls || {}).cid || "x"}`; },
  ls(){ if (!this._l){ try { this._l = JSON.parse(localStorage.getItem(this.key())) || {}; } catch(e){ this._l = {}; } } return this._l; },
  lsave(){ try { localStorage.setItem(this.key(), JSON.stringify(this._l)); } catch(e){ toast("이 기기에 저장할 자리가 부족해요. 안 쓰는 작품을 지워 주세요"); } this.subs.forEach(f => f()); },
  subs: new Set(),
  ref(p){ return Store.fs.doc(Store.db, "arcade", Store.cid, ...p.split("/")); },
  col(p){ return Store.fs.collection(Store.db, "arcade", Store.cid, ...p.split("/")); },
  mg(a, b){ for (const k in b) a[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? this.mg(a[k] && typeof a[k] === "object" ? Object.assign({}, a[k]) : {}, b[k]) : b[k]; return a; },
  async put(p, o, merge = true){ if (this.cloud()) return Store.fs.setDoc(this.ref(p), o, merge ? {merge: true} : {}); const L = this.ls(); L[p] = JSON.parse(JSON.stringify(merge ? this.mg(Object.assign({}, L[p]), o) : o)); this.lsave(); },
  async get(p){ if (this.cloud()){ const d = await Store.fs.getDoc(this.ref(p)); return d.exists() ? d.data() : null; } return this.ls()[p] || null; },
  async del(p){ if (this.cloud()) return Store.fs.deleteDoc(this.ref(p)); const L = this.ls(); Object.keys(L).forEach(k => { if (k === p || k.startsWith(p + "/")) delete L[k]; }); this.lsave(); },
  kids_(p){ const L = this.ls(), n = p.split("/").length + 1; return Object.keys(L).filter(k => k.startsWith(p + "/") && k.split("/").length === n).map(k => Object.assign({id: k.split("/").pop()}, L[k])); },
  q(p, o){ const fs = Store.fs, c = []; if (o.eq) c.push(fs.where(o.eq[0], "==", o.eq[1])); if (o.lt) c.push(fs.where("at", "<", o.lt)); if (o.desc) c.push(fs.orderBy("at", "desc")); if (o.n) c.push(fs.limit(o.n)); return c.length ? fs.query(this.col(p), ...c) : this.col(p); },
  loc(p, o){ let L = this.kids_(p); if (o.eq) L = L.filter(x => x[o.eq[0]] === o.eq[1]); if (o.lt) L = L.filter(x => x.at < o.lt); if (o.desc) L.sort((a, b) => b.at - a.at); return o.n ? L.slice(0, o.n) : L; },
  async list(p, o = {}){ if (this.cloud()){ const r = await Store.fs.getDocs(this.q(p, o)), L = []; r.forEach(d => L.push(Object.assign({id: d.id}, d.data()))); return L; } return JSON.parse(JSON.stringify(this.loc(p, o))); },
  watch(p, o, cb){ const bad = e => { console.warn("[픽셀]", p, e); toast("⚠️ 반 자료를 받지 못했어요. 인터넷을 확인해 주세요"); };
    if (this.cloud()) return Store.fs.onSnapshot(this.q(p, o), r => { const L = []; r.forEach(d => L.push(Object.assign({id: d.id}, d.data()))); cb(L); }, bad);
    let sig = ""; const f = () => { const L = this.loc(p, o), s = JSON.stringify(L); if (s !== sig){ sig = s; cb(JSON.parse(s)); } }; this.subs.add(f); setTimeout(f, 0); return () => this.subs.delete(f); },
  watchDoc(p, cb){ if (this.cloud()) return Store.fs.onSnapshot(this.ref(p), d => cb(d.exists() ? d.data() : null), e => console.warn("[픽셀]", p, e));
    let sig = "?"; const f = () => { const s = JSON.stringify(this.ls()[p] || null); if (s !== sig){ sig = s; cb(JSON.parse(s)); } }; this.subs.add(f); setTimeout(f, 0); return () => this.subs.delete(f); },
  /* 동시에 눌러도 한 명만 되게 */
  async tx(p, fn){ if (this.cloud()) return Store.fs.runTransaction(Store.db, async t => { const d = await t.get(this.ref(p)), o = fn(d.exists() ? d.data() : null); t.set(this.ref(p), o, {merge: true}); return o; }); const o = fn(this.ls()[p] || null); return this.put(p, o); }
};

/* ---------- 🔲 칸판: 손가락 하나 = 칠하기 · 둘 = 옮기기·크게 보기 · 마우스 바퀴 = 크게 보기 ---------- */
function PXGrid(el, o){
  const cv = document.createElement("canvas"); cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block"; el.appendChild(cv);
  const G = {cv, s: 10, ox: 0, oy: 0, L: 0, T: 0, w: o.w, h: o.h, hover: null}, P = new Map(); let W = 0, H = 0, raf = 0, stroke = null, pinch = null, z = 1, dead = false, pan = null;
  G.draw = () => { if (!raf && !dead) raf = requestAnimationFrame(() => { raf = 0; if (dead || !W) return; const d = Math.min(2, devicePixelRatio || 1), g = cv.getContext("2d"); if (cv.width !== Math.round(W*d) || cv.height !== Math.round(H*d)){ cv.width = Math.round(W*d); cv.height = Math.round(H*d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); o.draw(g, G, W, H); }); };
  const lim = () => { const vw = W - G.L, vh = H - G.T, gw = G.w*G.s, gh = G.h*G.s; G.ox = gw <= vw ? G.L + (vw - gw)/2 : Math.min(G.L, Math.max(W - gw, G.ox)); G.oy = gh <= vh ? G.T + (vh - gh)/2 : Math.min(G.T, Math.max(H - gh, G.oy)); if (o.hug && z <= 1.001){ const a = (W - G.L - gw)/2, b = (H - G.T - gh)/2; G.bx = G.ox - G.L; G.by = G.oy - G.T; } else { G.bx = Math.max(0, G.ox - G.L); G.by = Math.max(0, G.oy - G.T); } };
  const base = () => { if (o.band){ let s = Math.min(W/(G.w + 3), H/(G.h + 3)); for (let k = 0; k < 4; k++){ const b = o.band(s); s = Math.min((W - b.l - 4)/G.w, (H - b.t - 4)/G.h); } const b = o.band(s); G.L = b.l; G.T = b.t; return s; } return Math.min((W - 8)/G.w, (H - 8)/G.h); };
  G.fit = () => { const r = el.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return; G.s = base()*z; lim(); G.draw(); };
  G.zoom = (f, cx = W/2, cy = H/2) => { const z2 = Math.max(1, Math.min(8, z*f)), k = z2/z; z = z2; G.ox = cx - (cx - G.ox)*k; G.oy = cy - (cy - G.oy)*k; G.s = base()*z; lim(); G.draw(); };
  G.zoomed = () => z > 1.01; G.view = () => ({z, ox: G.ox/G.s, oy: G.oy/G.s}); G.setView = v => { if (!v || !W) return; z = v.z; G.s = base()*z; G.ox = v.ox*G.s; G.oy = v.oy*G.s; lim(); G.draw(); }; G.reset = () => { z = 1; G.fit(); }; G.size = (w, h) => { G.w = w; G.h = h; z = 1; G.fit(); };
  const cell = e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return {x: Math.floor((x - G.ox)/G.s), y: Math.floor((y - G.oy)/G.s), px: x, py: y, fx: (x - G.ox)/G.s, fy: (y - G.oy)/G.s}; };
  const mid = () => { const [a, b] = [...P.values()]; return {x: (a.px + b.px)/2, y: (a.py + b.py)/2, d: Math.hypot(a.px - b.px, a.py - b.py) || 1}; };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body) document.activeElement.blur(); try { cv.setPointerCapture(e.pointerId); } catch(_){} const c = cell(e); P.set(e.pointerId, c); try { getAC(); } catch(_){}
    if (P.size === 2){ if (stroke){ o.cancel && o.cancel(); stroke = null; } pinch = mid(); return; } if (P.size > 2) return;
    if (e.button === 1 || o.panning && o.panning()){ pan = c; return; }
    stroke = {b: e.button, x: c.x, y: c.y}; o.down && o.down(c, e.button); });
  cv.addEventListener("pointermove", e => { const c = cell(e); if (!P.size || e.pointerType === "mouse"){ if (!G.hover || G.hover.x !== c.x || G.hover.y !== c.y){ G.hover = c; o.hover && o.hover(c); } } if (!P.has(e.pointerId)) return; const was = P.get(e.pointerId); P.set(e.pointerId, c);
    if (pinch && P.size >= 2){ const m = mid(); G.ox += m.x - pinch.x; G.oy += m.y - pinch.y; G.zoom(m.d/pinch.d, m.x, m.y); pinch = m; return; }
    if (pan){ G.ox += c.px - was.px; G.oy += c.py - was.py; lim(); G.draw(); return; }
    if (stroke && o.drag && o.drag()){ stroke.d = (stroke.d || 0) + Math.hypot(c.px - was.px, c.py - was.py); if (stroke.d > 9 && z > 1.01){ stroke.mv = 1; G.ox += c.px - was.px; G.oy += c.py - was.py; lim(); G.draw(); } return; }
    if (stroke && (c.x !== stroke.x || c.y !== stroke.y)){ /* 빨리 그어도 사이 칸이 빠지지 않게 */ const n = Math.max(Math.abs(c.x - stroke.x), Math.abs(c.y - stroke.y)), x0 = stroke.x, y0 = stroke.y; stroke.x = c.x; stroke.y = c.y; if (o.move) for (let i = o.jump ? n : 1; i <= n; i++) o.move({x: Math.round(x0 + (c.x - x0)*i/n), y: Math.round(y0 + (c.y - y0)*i/n), fx: c.fx, fy: c.fy}, stroke.b); } });
  const end = e => { if (!P.delete(e.pointerId)) return; if (pinch){ if (!P.size) pinch = null; else if (P.size < 2) P.clear(), pinch = null; return; } pan = null; if (stroke){ const mv = stroke.mv; stroke = null; if (mv) return; e.type === "pointercancel" ? o.cancel && o.cancel() : o.up && o.up(cell(e)); } };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end); cv.addEventListener("pointerleave", () => { G.hover = null; o.hover && o.hover(null); }); cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("wheel", e => { e.preventDefault(); const c = cell(e); G.zoom(e.deltaY < 0 ? 1.18 : 1/1.18, c.px, c.py); }, {passive: false});
  const ro = new ResizeObserver(() => G.fit()); ro.observe(el); G.destroy = () => { dead = true; ro.disconnect(); cv.remove(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => G.draw()); setTimeout(G.fit, 0); return G;
}

/* ---------- 두 게임이 함께 쓰는 모양(CSS)·작은 창·기록 ---------- */
const PXUI = {
  css(){ if (this._c) return; this._c = 1; const s = document.createElement("style"); s.textContent = `
.pz{position:absolute;inset:0;display:flex;flex-direction:column;color:#fff;font-family:"Jua","Gowun Dodum",sans-serif;background:#171235;overflow:hidden;container-type:size;container-name:pz}
.pz *{box-sizing:border-box}.pz button,.pz input,.pz select{font-family:inherit}.pz [hidden]{display:none!important}
.pz-b{font-size:17px;border:0;border-radius:6px;background:#3a3180;color:#fff;padding:10px 14px;cursor:pointer;box-shadow:inset 0 -4px 0 #0003;white-space:nowrap;min-height:42px;line-height:1.2}
.pz-b:hover{filter:brightness(1.12)}.pz-b:active{transform:translateY(2px);box-shadow:none}.pz-b.p{background:#ffd43b;color:#33260a}.pz-b.g{background:#37b24d}.pz-b.r{background:#c2255c}.pz-b.on{background:#fff;color:#241c52}.pz-b:disabled{opacity:.4;cursor:default;transform:none}.pz-b small{display:block;font:12px "Gowun Dodum",sans-serif;opacity:.85}
.pz-tabs{display:flex;gap:6px;padding:10px 12px 8px;overflow-x:auto;touch-action:pan-x;scrollbar-width:none;flex:none;background:#0f0b26}.pz-tabs::-webkit-scrollbar{display:none}.pz-tabs button{flex:none}
.pz-sc{flex:1;min-height:0;overflow-y:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;padding:14px max(14px,calc(50cqw - 620px)) 40px}
.pz h3{font-weight:400;font-size:22px;margin:4px 0 6px;color:#ffe066}.pz h3 small,.pz-hint{font:14px "Gowun Dodum",sans-serif;color:#bdb4e6;line-height:1.55}.pz-hint{margin:0 0 10px}
.pz-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}
.pz-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}.pz-cards.big{grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:12px}
.pz-c{position:relative;border:0;border-radius:6px;background:#241d4d;color:#fff;padding:8px 6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:15px;line-height:1.2;text-align:center;min-width:0;overflow:hidden}
.pz-c:hover{background:#30275f}.pz-c canvas{image-rendering:pixelated;width:72px;height:72px;object-fit:contain;max-width:100%}.pz-cards.big canvas{width:100%;height:132px}.pz-c .q{width:72px;height:72px;display:flex;align-items:center;justify-content:center;font-size:34px;color:#7c70c4;background:repeating-conic-gradient(#1b153c 0 25%,#211a47 0 50%) 0 0/18px 18px;border-radius:4px}
.pz-c small{font:12.5px "Gowun Dodum",sans-serif;color:#bdb4e6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}.pz-c .ok{position:absolute;right:5px;top:5px;background:#37b24d;border-radius:4px;font-size:12px;padding:2px 5px}.pz-c.ing{outline:3px solid #ffd43b;outline-offset:-3px}
.pz-menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;margin-bottom:18px}.pz-m{border:0;border-radius:8px;text-align:left;color:#fff;cursor:pointer;padding:14px;display:grid;grid-template-columns:auto 1fr;gap:2px 12px;align-items:center;background:#2b2360;min-height:92px}.pz-m:hover{filter:brightness(1.14)}.pz-m canvas{grid-row:1/3;width:64px;height:64px;image-rendering:pixelated}.pz-m b{font-weight:400;font-size:21px;align-self:end}.pz-m small{font:14px/1.4 "Gowun Dodum",sans-serif;color:#d9d3f7;align-self:start}
.pz-ov{position:absolute;inset:0;z-index:20;background:rgba(10,7,28,.78);display:flex;align-items:center;justify-content:center;padding:12px}.pz-box{background:#2b2360;border-radius:10px;padding:18px;max-width:min(620px,100%);max-height:100%;overflow-y:auto;touch-action:pan-y;width:100%;position:relative;box-shadow:0 12px 40px #0008}.pz-box.w{max-width:min(980px,100%)}.pz-box>h3{padding-right:44px}.pz-box canvas.hero{display:block;margin:8px auto;image-rendering:pixelated;max-width:100%;max-height:44cqh;border-radius:4px;background:#1b153c}.pz-x{position:absolute;right:10px;top:10px;width:40px;height:40px;border:0;border-radius:6px;background:#463a96;color:#fff;font-size:22px;cursor:pointer}
.pz-in{font-size:18px;padding:10px 12px;border-radius:6px;border:2px solid #5a4fb0;background:#171235;color:#fff;width:100%;min-width:0;-webkit-user-select:text;user-select:text}
.pz-seg{display:inline-flex;gap:4px;flex-wrap:wrap}.pz-seg .pz-b{padding:8px 12px;min-height:38px;font-size:16px}
.pz-play{flex:1;min-height:0;display:grid;grid-template-columns:1fr auto;grid-template-rows:1fr}.pz-gr{position:relative;min-width:0;min-height:0;margin:6px}.pz-side{width:232px;padding:10px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;touch-action:pan-y;background:#0f0b26}.pz-side .pz-b{width:100%}.pz-side .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.pz-side .two .pz-b{padding:8px 4px;font-size:15px;white-space:normal}.pz-inf{font:14px/1.5 "Gowun Dodum",sans-serif;color:#cfc8f3}.pz-inf b{font:20px "Jua",sans-serif;color:#ffe066}
@container pz (max-width:720px){.pz-play{grid-template-columns:1fr;grid-template-rows:1fr auto}.pz-side{width:auto;flex-direction:row;flex-wrap:wrap;padding:8px;gap:6px;max-height:40cqh}.pz-side .pz-b{width:auto;flex:1 1 auto;font-size:15px;padding:8px 10px}.pz-side .two{display:contents}.pz-side .pz-inf{flex:1 1 100%}.pz-m{min-height:76px;padding:10px}.pz-cards{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))}.pz-cards.big{grid-template-columns:repeat(2,1fr)}.pz-cards.big canvas{height:112px}}
/* 💬 채팅 단추와 알림이 도구를 가리지 않게 위쪽으로 */
body:has(.pz) #gcBtn{left:auto;right:126px;top:calc(30px + env(safe-area-inset-top))}body:has(.pz) #vcGame{left:auto;right:176px;top:calc(30px + env(safe-area-inset-top));transform:translateY(-50%)}body:has(.pz) .ng-top h2{max-width:calc(100vw - 250px);overflow:hidden;text-overflow:ellipsis}body:has(.pz) #gcToast{left:auto;right:232px;top:calc(30px + env(safe-area-inset-top))}
body:has(.pz) #toast{top:calc(66px + env(safe-area-inset-top));bottom:auto}
.mk-side{width:min(400px,46cqw)}.mk-top{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}.pz-side .mk-top .pz-b{width:100%}
.mk-v{image-rendering:pixelated;width:min(90%,62cqh,480px);height:auto;max-height:100%;border-radius:8px;background:#241d4d}
@container pz (max-width:720px){.pz-side.mk-side{width:auto;max-height:54cqh;align-content:flex-start}.mk-v{width:min(60cqw,30cqh)}}
.pz-bar{height:12px;border-radius:3px;background:#171235;overflow:hidden}.pz-bar i{display:block;height:100%;background:#37b24d}
`; document.head.appendChild(s); },
  box(root, html, o = {}){ const d = document.createElement("div"); d.className = "pz-ov"; d.innerHTML = `<div class="pz-box${o.w ? " w" : ""}">${o.no ? "" : `<button class="pz-x" data-x title="닫기">×</button>`}${html}</div>`; root.appendChild(d);
    d.close = () => { d.remove(); o.close && o.close(); }; d.addEventListener("click", e => { if (e.target.closest("[data-x]") || e.target === d && !o.no){ e.stopPropagation(); d.close(); return; } o.on && o.on(e, d); }); return d; },
  ask(root, t, yes, ok = "좋아요"){ this.box(root, `<h3>${t}</h3><div class="pz-row" style="margin:16px 0 0"><button class="pz-b p" data-y>${ok}</button><button class="pz-b" data-x>아니요</button></div>`, {on: (e, d) => { if (e.target.closest("[data-y]")){ d.close(); yes(); } }}); },
  bad(t){ return typeof CHAT !== "undefined" && CHAT.bad && CHAT.bad(t); },
  /* 쌓이는 점수(문제·작품을 할 때마다 더해요) + 코인 */
  rec(gid, sid, pts, coin, key){ const c = Object.assign({best: 0, plays: 0}, ((Store.recs || {})[gid] || {})[sid] || {}), td = today(); if (c.day !== td){ c.day = td; c.dayBest = 0; c.dayPlays = 0; }
    c.best += pts; c.plays++; c.last = pts; c.dayBest = (c.dayBest || 0) + pts; c.dayPlays = (c.dayPlays || 0) + 1; c.bestAt = c.dayAt = Date.now(); Store.putScore(gid, sid, c); return coin ? Store.earn(sid, coin, key) : 0; },
  store(k, v){ try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch(e){ return null; } }
};
