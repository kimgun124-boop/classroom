/* =====================================================================
   🔢 스도쿠 (2026.12.17 효석쌤 요청: 깔끔한 화면)
   - 4×4 · 6×6 · 9×9(쉬움·보통·어려움·고수) · 📅 오늘의 문제 · 숫자/동물 바꾸기 · 메모 · 이유를 알려 주는 힌트
   - 문제는 그 자리에서 새로 만들어요(끝이 없어요). 모두 답이 하나이고, 찍지 않고 이유를 찾아 풀 수 있어요
   - 오늘의 문제는 날짜로 만들어서 반 모두 같은 문제예요 · 코인·점수는 PXUI.rec (쌓이는 점수)
   ===================================================================== */
GAMES.splice(GAMES.findIndex(g => g.id === "px") + 1, 0, GAME.sd = {id: "sd", e: "🔢", n: "스도쿠", kind: "score", c: "board", tag: "🆕 혼자 · 쉬움부터 고수까지", d: "가로줄, 세로줄, 상자마다 숫자를 한 번씩! 동물 스도쿠와 오늘의 문제도 있어요"});

const SUDO = (() => {
  const LV = [
    {k: "a", n: 4, bw: 2, bh: 2, t: "처음이에요", s: "4×4", give: 7, tech: 1, pts: 2, coin: 4},
    {k: "b", n: 6, bw: 3, bh: 2, t: "조금 익숙해요", s: "6×6", give: 15, tech: 1, pts: 5, coin: 10},
    {k: "c", n: 9, bw: 3, bh: 3, t: "쉬움", s: "9×9", give: 44, tech: 1, pts: 10, coin: 20},
    {k: "d", n: 9, bw: 3, bh: 3, t: "보통", s: "9×9", give: 36, tech: 1, pts: 18, coin: 30},
    {k: "e", n: 9, bw: 3, bh: 3, t: "어려움", s: "9×9", give: 29, tech: 1, pts: 28, coin: 45},
    {k: "f", n: 9, bw: 3, bh: 3, t: "고수", s: "9×9", give: 24, tech: 2, pts: 45, coin: 70}];
  const geo = {};
  function G(L){ const key = L.n; if (geo[key]) return geo[key]; const {n, bw, bh} = L, U = [], N = n*n, box = i => Math.floor(Math.floor(i/n)/bh)*(n/bw) + Math.floor(i % n/bw);
    for (let r = 0; r < n; r++) U.push({t: "가로줄", c: [...Array(n).keys()].map(k => r*n + k)}); for (let c = 0; c < n; c++) U.push({t: "세로줄", c: [...Array(n).keys()].map(k => k*n + c)}); for (let b = 0; b < n; b++) U.push({t: "상자", c: [...Array(N).keys()].filter(i => box(i) === b)});
    const P = [...Array(N).keys()].map(i => [...new Set(U.filter(u => u.c.includes(i)).flatMap(u => u.c))].filter(j => j !== i)); return geo[key] = {U, P, N, box}; }
  const bits = m => { let c = 0; while (m){ m &= m - 1; c++; } return c; }, low = m => 31 - Math.clz32(m & -m);
  function cands(L, a){ const g = G(L), full = (1 << L.n) - 1; return [...a].map((v, i) => { if (v) return 0; let m = full; for (const j of g.P[i]) if (a[j]) m &= ~(1 << a[j] - 1); return m; }); }
  /* 지금 이유를 댈 수 있는 한 칸: 이 칸에 하나만 가능 · 이 줄에서 여기만 가능 */
  function step(L, a, C){ const g = G(L); C = C || cands(L, a);
    for (const ty of ["상자", "가로줄", "세로줄"]) for (const u of g.U) if (u.t === ty) for (let v = 0; v < L.n; v++){ let k = -1, c = 0; for (const i of u.c){ if (a[i] === v + 1){ c = 9; break; } if (C[i] >> v & 1){ k = i; if (++c > 1) break; } } if (c === 1) return {i: k, v: v + 1, u}; }
    for (let i = 0; i < g.N; i++) if (!a[i] && bits(C[i]) === 1) return {i, v: low(C[i]) + 1};
    return null; }
  function reduce(L, a, C){ const g = G(L); let ch = false;   // 고수 기술: 짝꿍 숫자 · 상자와 줄이 겹치는 곳
    for (const u of g.U) for (const i of u.c) if (bits(C[i]) === 2){ const j = u.c.find(x => x > i && C[x] === C[i]); if (j !== undefined) for (const x of u.c) if (x !== i && x !== j && C[x] & C[i]){ C[x] &= ~C[i]; ch = true; } }
    for (const u of g.U) for (let v = 0; v < L.n; v++){ const at = u.c.filter(i => C[i] >> v & 1); if (at.length < 2 || at.length > 3) continue; for (const w of g.U) if (w !== u && w.t !== u.t && at.every(i => w.c.includes(i))) for (const x of w.c) if (!at.includes(x) && C[x] >> v & 1){ C[x] &= ~(1 << v); ch = true; } }
    return ch; }
  function logic(L, p, tech){ const a = Uint8Array.from(p), g = G(L); let C = cands(L, a), hard = 0, left = a.reduce((t, v) => t + (v ? 0 : 1), 0);
    while (left){ const s = step(L, a, C); if (s){ a[s.i] = s.v; C[s.i] = 0; for (const j of g.P[s.i]) C[j] &= ~(1 << s.v - 1); left--; continue; } if (tech > 1 && reduce(L, a, C)){ hard++; continue; } return {ok: false, hard}; } return {ok: true, hard, a}; }
  function full(L, R){ const g = G(L), a = new Uint8Array(g.N); const go = () => { let b = -1, bm = 0, bc = 99; const C = cands(L, a); for (let i = 0; i < g.N; i++) if (!a[i]){ const c = bits(C[i]); if (c < bc){ bc = c; b = i; bm = C[i]; if (c < 2) break; } } if (b < 0) return true; const V = []; for (let v = 0; v < L.n; v++) if (bm >> v & 1) V.push(v + 1); while (V.length){ a[b] = V.splice(Math.floor(R()*V.length), 1)[0]; if (go()) return true; } a[b] = 0; return false; }; go(); return a; }
  function make(li, seed){ const L = LV[li], R = PXA.rng(seed); let best = null;
    for (let t = 0; t < (L.tech > 1 ? 10 : 4); t++){ const sol = full(L, R), p = sol.slice(), N = p.length, O = [...p.keys()]; for (let i = N - 1; i > 0; i--){ const j = Math.floor(R()*(i + 1)); [O[i], O[j]] = [O[j], O[i]]; }
      let k = N; for (const i of O){ if (k <= L.give) break; const v = p[i]; if (!v) continue; p[i] = 0; if (logic(L, p, L.tech).ok) k--; else p[i] = v; }
      const h = L.tech > 1 ? logic(L, p, 2).hard : 0, e = L.tech > 1 ? (h ? 0 : 100) + k : k; if (!best || e < best.e) best = {e, p, sol}; if (L.tech > 1 ? h > 0 && k < 29 : k <= L.give) break; }
    return {p: best.p, s: best.sol}; }
  return {LV, G, make, step, logic, cands};
})();

NG.defs.sd = () => {
  const ANI = ["🐶", "🐱", "🐰", "🦊", "🐻", "🐼", "🐯", "🐸", "🐷"], sid = () => NG.sids[0], saveK = () => `arcade.sd.save.${(Store.cls || {}).cid}.${sid()}`, DAY = [1, 2, 4];
  let root, S = null, tick = null, dead = false, ani = !!PXUI.store("arcade.sd.ani"), chk = PXUI.store("arcade.sd.chk") !== false;
  const q = s => root.querySelector(s), sd = () => JSON.parse(JSON.stringify(walletOf(sid()).sd || {})), tm = s => `${Math.floor(s/60)}:${String(s % 60).padStart(2, "0")}`, dayB = o => { const [d, b] = String(o.dd || "").split(":"); return d === today() ? +b : 0; };
  const sym = v => ani ? ANI[v - 1] : v;
  const save = () => { if (S && !S.end) PXUI.store(saveK(), {l: S.l, p: [...S.p], s: [...S.s], a: [...S.a], m: S.m, sec: S.sec, hints: S.hints, miss: S.miss, day: S.day}); };
  function stop(){ clearInterval(tick); tick = null; save(); S = null; }

  function home(){ stop(); const o = sd(), sv = PXUI.store(saveK()), db = dayB(o);
    root.innerHTML = `<div class="pz-sc sd-home"><div class="sd-col">
      ${sv ? `<button class="sd-res" data-a="resume"><span><b>이어서 풀기</b><small>${SUDO.LV[sv.l].s} ${SUDO.LV[sv.l].t} · ${tm(sv.sec)}</small></span><i>▶</i></button>` : ""}
      <h3>새 문제</h3><div class="sd-lv">${SUDO.LV.map((L, i) => `<button data-l="${i}"><em>${L.s}</em><b>${L.t}</b><small>${(o.c || {})[L.k] ? `${o.c[L.k]}번 풀었어요 · 최고 ${tm(o.b[L.k])}` : "아직 안 풀었어요"}</small></button>`).join("")}</div>
      <h3>오늘의 문제 <small>우리 반 모두 같은 문제예요. 처음 풀면 코인 두 배!</small></h3><div class="sd-lv">${DAY.map((l, k) => `<button data-day="${k}"><em>${SUDO.LV[l].s}</em><b>${SUDO.LV[l].t}</b><small>${db >> k & 1 ? "✓ 오늘 풀었어요" : "도전하기"}</small></button>`).join("")}</div>
      <h3>무엇으로 풀까요?</h3><div class="pz-row"><div class="pz-seg"><button class="pz-b${ani ? "" : " on"}" data-ani="0">1 2 3 숫자</button><button class="pz-b${ani ? " on" : ""}" data-ani="1">🐶 🐱 🐰 동물</button></div><button class="pz-b" data-a="rule">푸는 방법</button></div></div></div>`; }
  function rule(){ PXUI.box(root, `<h3>스도쿠 푸는 방법</h3><p class="pz-hint" style="font-size:16px">빈칸을 채워서 <b>가로줄, 세로줄, 굵은 상자</b>마다 숫자가 한 번씩만 들어가게 해요.<br><br><b>1.</b> 숫자가 많이 채워진 줄이나 상자부터 봐요.<br><b>2.</b> 한 숫자를 골라, 상자마다 그 숫자가 들어갈 수 있는 칸을 찾아요. 한 칸뿐이면 거기예요!<br><b>3.</b> 헷갈리면 ✏️ 메모를 켜고 들어갈 수 있는 숫자를 작게 적어 둬요.<br><b>4.</b> 막히면 💡 힌트를 눌러요. 왜 그 칸인지 이유를 알려 줘요.</p><div class="pz-row" style="margin:0"><button class="pz-b p" data-first>4×4로 연습하기</button></div>`, {on: (e, d) => { if (e.target.closest("[data-first]")){ d.close(); start(0); } }}); }

  function start(l, day){ stop(); const seed = day !== undefined ? PXA.hash(`스도쿠${today()}:${day}`) : 1 + Math.floor(Math.random()*1e9); root.innerHTML = `<div class="pz-sc" style="text-align:center;padding-top:34cqh"><h3>문제를 만들고 있어요…</h3></div>`;
    setTimeout(() => { if (dead) return; const M = SUDO.make(l, seed); play({l, p: [...M.p], s: [...M.s], a: [...M.p], m: {}, sec: 0, hints: 0, miss: 0, day}); }, 40); }

  function play(o){
    S = Object.assign(o, {sel: -1, memo: false, undo: [], end: false, hint: null}); const L = SUDO.LV[S.l], g = SUDO.G(L), n = L.n;
    root.innerHTML = `<div class="sd"><div class="sd-hd"><button class="sd-ic" data-a="home" title="목록으로">←</button><span><b>${S.day !== undefined ? "오늘의 문제 · " : ""}${L.t}</b> ${L.s}</span><span class="sd-tm" id="sdT"></span></div>
      <div class="sd-bw"><div class="sd-bd n${n}${ani ? " ani" : ""}" style="grid-template-columns:repeat(${n},1fr)">${S.p.map((v, i) => { const r = Math.floor(i/n), c = i % n; return `<button data-i="${i}" class="${v ? "gv" : ""}${c % L.bw === L.bw - 1 && c < n - 1 ? " br" : ""}${r % L.bh === L.bh - 1 && r < n - 1 ? " bb" : ""}"></button>`; }).join("")}</div></div>
      <div class="sd-pn"><p class="sd-msg" id="sdM"></p><div class="sd-tl"><button data-a="undo"><i>↩</i>되돌리기</button><button data-a="del"><i>⌫</i>지우기</button><button data-a="memo"><i>✏️</i>메모 <span id="sdMe"></span></button><button data-a="hint"><i>💡</i>힌트</button></div><div class="sd-np n${n}">${[...Array(n).keys()].map(k => `<button data-v="${k + 1}">${sym(k + 1)}<small></small></button>`).join("")}</div><button class="sd-ck" data-a="chk"></button></div></div>`;
    S.el = [...root.querySelectorAll(".sd-bd button")]; tick = setInterval(() => { if (!S || S.end || document.hidden || q(".pz-ov")) return; S.sec++; q("#sdT").textContent = tm(S.sec); if (S.sec % 10 === 0) save(); }, 1000); q("#sdT").textContent = tm(S.sec); paint(); save(); }
  function paint(){ if (!S) return; const L = SUDO.LV[S.l], g = SUDO.G(L), n = L.n, sv = S.sel >= 0 ? S.a[S.sel] : 0, peer = S.sel >= 0 ? new Set(g.P[S.sel]) : new Set(), hu = S.hint && S.hint.u ? new Set(S.hint.u.c) : null;
    S.el.forEach((b, i) => { const v = S.a[i], c = b.classList, M = S.m[i] || 0, dup = v && g.P[i].some(j => S.a[j] === v); c.toggle("sel", i === S.sel); c.toggle("pr", !hu && peer.has(i)); c.toggle("sm", !!v && v === sv && i !== S.sel); c.toggle("bad", !S.p[i] && !!v && (chk ? v !== S.s[i] : dup)); c.toggle("hu", !!hu && hu.has(i)); c.toggle("ht", !!S.hint && S.hint.i === i);
      const h = v ? `${sym(v)}` : M ? `<span class="mm">${[...Array(n).keys()].map(k => `<i class="${sv === k + 1 ? "s" : ""}">${M >> k & 1 ? sym(k + 1) : ""}</i>`).join("")}</span>` : ""; if (b._h !== h){ b._h = h; b.innerHTML = h; } });
    root.querySelectorAll(".sd-np button").forEach(b => { const v = +b.dataset.v, k = n - S.a.reduce((t, x) => t + (x === v ? 1 : 0), 0); b.querySelector("small").textContent = k > 0 ? k : "✓"; b.classList.toggle("dn", k <= 0); b.classList.toggle("on", v === sv); });
    q('[data-a="memo"]').classList.toggle("on", S.memo); q("#sdMe").textContent = S.memo ? "켬" : "끔"; q(".sd-ck").textContent = chk ? "틀리면 바로 알려 주기: 켬" : "틀리면 바로 알려 주기: 끔"; }
  const msg = t => { q("#sdM").innerHTML = t || ""; };
  const snap = () => { S.undo.push({a: S.a.slice(), m: Object.assign({}, S.m)}); if (S.undo.length > 200) S.undo.shift(); };
  function put(v){ if (!S || S.end) return; const i = S.sel; if (i < 0) return msg("먼저 빈칸을 눌러요"); if (S.p[i]) return msg("처음부터 있던 숫자는 바꿀 수 없어요"); msg(""); const L = SUDO.LV[S.l], g = SUDO.G(L);
    if (S.memo && v){ if (S.a[i]) return; snap(); S.m[i] = (S.m[i] || 0) ^ 1 << v - 1; tone(700, 760, .04, "triangle", .04); paint(); return save(); }
    if (!v && !S.a[i] && !S.m[i]) return; snap(); S.hint = null; if (!v || S.a[i] === v){ S.a[i] = 0; if (!v) S.m[i] = 0; paint(); return save(); }
    S.a[i] = v; S.m[i] = 0; const ok = v === S.s[i]; if (!ok){ S.miss++; if (chk) SFX.hit(); else tone(600, 700, .05, "triangle", .06); } else { if (chk || true) g.P[i].forEach(j => { if (S.m[j]) S.m[j] &= ~(1 << v - 1); }); tone(620, 820, .07, "triangle", .07); const done = g.U.filter(u => u.c.includes(i) && u.c.every(j => S.a[j] === S.s[j])); if (done.length && chk){ SFX.pt(); done.forEach(u => u.c.forEach((j, k) => { const e = S.el[j]; e.style.animationDelay = k*25 + "ms"; e.classList.remove("zk"); void e.offsetWidth; e.classList.add("zk"); })); } }
    paint(); save(); if (S.a.every(x => x)){ if (S.a.every((x, k) => x === S.s[k])) finish(); else if (!chk) msg("다 채웠는데 틀린 곳이 있어요. '틀리면 바로 알려 주기'를 켜면 보여요"); } }
  function hint(){ if (!S || S.end) return; const L = SUDO.LV[S.l], bad = S.a.findIndex((v, i) => v && v !== S.s[i]);
    if (bad >= 0){ S.sel = bad; S.hint = null; paint(); return msg("이 칸부터 다시 생각해 봐요. 다른 숫자가 들어가야 해요"); }
    if (S.hint){ const h = S.hint; S.hint = null; S.sel = h.i; const m = S.memo; S.memo = false; put(h.v); if (S) S.memo = m; if (S && !S.end) paint(); return; }
    let h = SUDO.step(L, S.a); if (!h){ const C = SUDO.cands(L, S.a), cnt = m => { let c = 0; while (m){ m &= m - 1; c++; } return c; }; let i = -1; C.forEach((m, k) => { if (!S.a[k] && (i < 0 || cnt(m) < cnt(C[i]))) i = k; }); h = {i, v: S.s[i], hard: 1}; }
    S.hints++; S.hint = h; S.sel = h.i; paint(); const w = `<b>${sym(h.v)}</b>`; msg(h.hard ? `여기는 짝꿍 숫자를 찾아야 하는 어려운 자리예요. 답은 ${w}! 힌트를 한 번 더 누르면 채워져요` : h.u ? `색칠한 ${h.u.t}에서 ${w}${(ani ? [5] : [1, 3, 6, 7, 8]).includes(h.v) ? "이" : "가"} 들어갈 수 있는 칸은 여기뿐이에요. 한 번 더 누르면 채워져요` : `이 칸의 가로줄, 세로줄, 상자를 보면 남는 것은 ${w} 하나뿐이에요. 한 번 더 누르면 채워져요`); save(); }
  function finish(){ S.end = true; clearInterval(tick); PXUI.store(saveK(), null); const L = SUDO.LV[S.l], o = sd(), x = S; o.c = o.c || {}; o.b = o.b || {}; const best = !x.hints && (!o.b[L.k] || x.sec < o.b[L.k]); o.c[L.k] = (o.c[L.k] || 0) + 1; if (best || !o.b[L.k]) o.b[L.k] = x.sec;
    let co = Math.max(2, L.coin - x.hints*3), pts = Math.max(1, L.pts - x.hints), dbl = false; if (x.day !== undefined && !(dayB(o) >> x.day & 1)){ o.dd = `${today()}:${dayB(o) | 1 << x.day}`; co *= 2; dbl = true; } Store.putFields(sid(), {sd: o}); const got = PXUI.rec("sd", sid(), pts, co); SFX.rec(); S.el.forEach((b, i) => { b.style.animationDelay = (Math.floor(i/L.n) + i % L.n)*45 + "ms"; b.classList.remove("zk", "sel"); void b.offsetWidth; b.classList.add("zk"); });
    setTimeout(() => { if (dead || S !== x) return; PXUI.box(root, `${NG.conf(60)}<div class="sd-fin"><h3>${best && o.c[L.k] > 1 ? "🎉 내 최고 기록!" : "🎉 완성했어요!"}</h3><div class="big">${tm(x.sec)}</div><p class="pz-hint">${L.s} ${L.t} · 힌트 ${x.hints}번 · 틀린 횟수 ${x.miss}번${dbl ? "<br>오늘의 문제 코인 두 배!" : ""}</p><p class="cn">+${pts}점 · 🪙 +${got}</p><div class="pz-row" style="justify-content:center;margin:0"><button class="pz-b p" data-nx>${x.day !== undefined ? "새 문제 풀기" : "다음 문제"}</button><button class="pz-b" data-hm>목록으로</button></div></div>`, {no: 1, on: e => { if (e.target.closest("[data-nx]")) start(x.l); else if (e.target.closest("[data-hm]")) home(); }}); }, 1100); }
  function act(a){ if (a === "home") home(); else if (a === "resume"){ const s = PXUI.store(saveK()); s ? play(s) : home(); } else if (a === "rule") rule(); else if (!S || S.end) return; else if (a === "undo"){ const u = S.undo.pop(); if (!u) return msg("되돌릴 것이 없어요"); S.a = u.a; S.m = u.m; S.hint = null; msg(""); paint(); save(); } else if (a === "del") put(0); else if (a === "memo"){ S.memo = !S.memo; msg(S.memo ? "들어갈 수 있는 숫자를 작게 적어 둬요" : ""); paint(); } else if (a === "hint") hint(); else if (a === "chk"){ chk = !chk; PXUI.store("arcade.sd.chk", chk); paint(); } }
  function click(e){ const b = e.target.closest("button"); if (!b || b.closest(".pz-ov")) return; const v = b.dataset; if (v.i !== undefined){ if (!S || S.end) return; S.sel = +v.i; if (S.hint && S.hint.i !== S.sel){ S.hint = null; msg(""); } paint(); } else if (v.v) put(+v.v); else if (v.l) start(+v.l); else if (v.day) start(DAY[+v.day], +v.day); else if (v.ani){ ani = v.ani === "1"; PXUI.store("arcade.sd.ani", ani); home(); } else if (v.a) act(v.a); }
  function css(){ if (document.getElementById("sdCss")) return; const s = document.createElement("style"); s.id = "sdCss"; s.textContent = `
.pz.sdk{background:#f4f3fb;color:#241c52}.sdk .pz-box{color:#fff}.sdk .pz-sc{padding-top:22px}.sdk .sd-col{max-width:720px;margin:0 auto}.sdk .pz-sc h3{color:#241c52;margin:20px 0 10px}.sdk .pz-sc h3 small{color:#6b6391;margin-left:6px}
.sdk .sd-home .pz-b{background:#e3dff5;color:#241c52;box-shadow:none}.sdk .sd-home .pz-b.on{background:#4b3fb5;color:#fff}
.sd-lv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.sd-lv button,.sd-res{font-family:inherit;border:0;border-radius:10px;background:#fff;color:#241c52;padding:14px 16px;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:2px;box-shadow:0 1px 3px #241c5226}.sd-lv button:hover{background:#fbfaff;box-shadow:0 3px 10px #241c5230}.sd-lv em{font-style:normal;font-size:15px;color:#4b3fb5}.sd-lv b{font-weight:400;font-size:21px}.sd-lv small,.sd-res small{font:13px "Gowun Dodum",sans-serif;color:#6b6391}
.sd-res{width:100%;flex-direction:row;align-items:center;justify-content:space-between;background:#4b3fb5;color:#fff}.sd-res b{font-weight:400;font-size:20px;display:block}.sd-res small{color:#dcd7ff}.sd-res i{font-style:normal;font-size:22px}
.sd{flex:1;min-height:0;display:grid;grid-template:"hd hd" auto "bd pn" minmax(0,1fr)/minmax(0,1fr) 300px;column-gap:32px;width:min(100%,1040px);margin:0 auto;padding:10px 16px 16px}.sd button{font-family:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sd-hd{grid-area:hd;display:flex;align-items:center;gap:12px;font:16px "Gowun Dodum",sans-serif;color:#6b6391;padding-bottom:10px}.sd-hd b{font:20px "Jua",sans-serif;color:#241c52}.sd-tm{margin-left:auto;font:22px "Jua",sans-serif;color:#241c52;font-variant-numeric:tabular-nums}.sd-ic{width:42px;height:42px;border-radius:10px;background:#e3dff5;color:#241c52;font-size:20px}
.sd-bw{grid-area:bd;container-type:size;display:flex;align-items:center;justify-content:center;min-height:0}.sd-bd{width:min(100cqw,100cqh);aspect-ratio:1;display:grid;grid-auto-rows:minmax(0,1fr);background:#fff;border:3px solid #241c52;border-radius:8px;overflow:hidden;--c:calc(min(100cqw,100cqh)/9)}.sd-bd.n4{--c:calc(min(100cqw,100cqh)/4)}.sd-bd.n6{--c:calc(min(100cqw,100cqh)/6)}
.sd-bd button{background:#fff;border:0 solid #cfcae6;border-width:0 1px 1px 0;color:#3d57d6;font-size:calc(var(--c)*.56);padding:0;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;line-height:1;position:relative}.sd-bd.n4 button{font-size:calc(var(--c)*.46)}.sd-bd.ani button{font-size:calc(var(--c)*.5)}.sd-bd button.gv{color:#241c52}.sd-bd button.br{border-right:2.5px solid #241c52}.sd-bd button.bb{border-bottom:2.5px solid #241c52}
.sd-bd.ani button.gv{background:#f4f2fc}.sd-bd button.pr{background:#eeecfa}.sd-bd button.sm{background:#cdd6ff}.sd-bd button.hu{background:#fff3c4}.sd-bd button.bad{color:#d6293e;background:#ffe3e6}.sd-bd button.sel{background:#ffdf6b}.sd-bd button.sel.bad{background:#ffc2c8}.sd-bd button.ht{box-shadow:inset 0 0 0 3px #f08c00}
.sd-bd .mm{position:absolute;inset:4%;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr}.sd-bd.n4 .mm{grid-template-columns:1fr 1fr}.sd-bd .mm i{font-style:normal;font-size:calc(var(--c)*.2);color:#6b6391;display:flex;align-items:center;justify-content:center}.sd-bd .mm i.s{color:#3d57d6;font-weight:bold}
@keyframes sdOk{40%{background:#b9f0c4}}.sd-bd button.zk{animation:sdOk .55s ease-out}@media (prefers-reduced-motion:reduce){.sd-bd button.zk{animation:none}}
.sd-pn{grid-area:pn;display:flex;flex-direction:column;justify-content:center;gap:12px;min-height:0}.sd-msg{margin:0;min-height:48px;font:15px/1.55 "Gowun Dodum",sans-serif;color:#4a4274;display:flow-root}.sd-msg b{font:19px "Jua",sans-serif;color:#b35c00}
.sd-tl{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.sd-tl button{background:none;color:#4a4274;font-size:13.5px;padding:6px 0;border-radius:10px;white-space:nowrap}.sd-tl i{font-style:normal;font-size:20px;width:46px;height:46px;border-radius:50%;background:#e3dff5;display:flex;align-items:center;justify-content:center;margin:0 auto 4px}.sd-tl button.on i{background:#4b3fb5}.sd-tl button.on{color:#4b3fb5}
.sd-np{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.sd-np.n4{grid-template-columns:1fr 1fr}.sd-np button{background:#fff;color:#3d57d6;border-radius:10px;font-size:32px;height:min(74px,11cqh);min-height:50px;position:relative;box-shadow:0 1px 3px #241c5230}.sd-np button:active{background:#dfe4ff}.sd-np button.on{background:#cdd6ff}.sd-np small{position:absolute;right:8px;top:5px;font:12px "Gowun Dodum",sans-serif;color:#8a83ab}.sd-np button.dn{opacity:.35}
.sd-ck{background:none;color:#6b6391;font-size:14px;padding:8px;text-decoration:underline;text-underline-offset:3px}.sd-fin{text-align:center}.sd-fin .big{font-size:52px;line-height:1.2}.sd-fin .cn{font-size:21px;color:#ffe066;margin:8px 0 16px}
@container pz (max-width:720px){.sd-lv{grid-template-columns:1fr 1fr}.sd{grid-template:"hd" auto "bd" minmax(0,1fr) "pn" auto/minmax(0,1fr);padding:8px 10px 12px}.sd-pn{gap:8px;padding-top:8px}.sd-msg{min-height:44px;font-size:14px}.sd-np.n9{grid-template-columns:repeat(9,1fr);gap:4px}.sd-np.n6{grid-template-columns:repeat(6,1fr)}.sd-np.n4{grid-template-columns:repeat(4,1fr)}.sd-np button{font-size:26px;height:56px;padding:0 0 12px}.sd-np small{right:0;left:0;top:auto;bottom:4px;text-align:center}.sd-ck{padding:4px}}
`; document.head.appendChild(s); }
  return { dom: true, init(){ PXUI.css(); css(); const d = $("#ngDom"); d.style.cssText = "position:absolute;inset:0"; d.innerHTML = `<div class="pz sdk"></div>`; root = d.firstChild; root.addEventListener("pointerdown", e => { e.stopPropagation(); try { getAC(); } catch(_){} }); root.addEventListener("click", click); home(); },
    key(c, d){ if (!d || !S || S.end || q(".pz-ov")) return false; const n = SUDO.LV[S.l].n, m = /^(?:Digit|Numpad)([1-9])$/.exec(c), mv = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[c]; if (m){ if (+m[1] <= n) put(+m[1]); return true; }
      if (mv){ const i = S.sel < 0 ? 0 : S.sel, x = (i % n + mv[0] + n) % n, y = (Math.floor(i/n) + mv[1] + n) % n; S.sel = S.sel < 0 ? 0 : y*n + x; S.hint = null; msg(""); paint(); return true; } const a = {Backspace: "del", Delete: "del", Digit0: "del", KeyM: "memo", KeyZ: "undo", KeyH: "hint"}[c]; if (a){ act(a); return true; } return false; },
    hud(){ return ""; }, destroy(){ stop(); dead = true; }, dbg: {S: () => S, start, play}};
};
