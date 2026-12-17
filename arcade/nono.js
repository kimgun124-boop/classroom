/* =====================================================================
   🧩 노노그램 (2026.12.17 효석쌤 요청)
   - 혼자: 그림 650여 개 × 크기 4가지 · 📅 오늘의 문제 · ♾️ 끝없는 무늬 · 👫 친구가 낸 문제(픽셀아트 작품)
   - 🤝 반 협동: 큰 그림을 10×10 조각으로 나눠, 조각마다 한 명씩 맡아 풀어요 (같이 풀기 · 도와줘 · 스티커 꾸미기)
   - 🎨 협동 큰 그림은 '번호 색칠'이 기본이에요 (2026.12.17 효석쌤 요청): 칸마다 칠할 색이 연하게 + 번호로 보이고, 알맞은 물감을 골라 칠해요
     방 문서 md: "n" = 숫자 힌트(노노그램), 없으면 번호 색칠. 만든 사람·선생님이 방 안에서 언제든 바꿀 수 있고, 푼 만큼은 그대로 이어져요
     칸 값: 1 칠함(노노그램) · 2 ✕ 표시 · 3 알맞은 색으로 칠함(번호 색칠)
   ⚡ Firebase 아끼기 (28명이 함께 해도 괜찮게)
   - 큰 그림 화면을 보고 있을 때만 조각 소식을 들어요. 조각을 푸는 동안은 '내 조각' 하나만 들어요
   - 칠한 칸은 5초마다 모아서(친구와 같이 풀 때는 2초) 바뀐 칸만 올려요
   - 조각이 아주 많은 그림(300조각까지): 다 푼 조각은 방 문서(dn)만 보고, 조각 소식은 아직 안 끝난 것(on: 1)만 들어요
   - 🧍 나 혼자 도전: 같은 방식으로 nonome/{방} 에 저장 (나만 보여요)
   - 저장: arcade/{반}/nono/{방} (그림·끝난 조각·스티커) · nono/{방}/t/{조각} (누가 · 칠한 칸)
   ===================================================================== */
GAMES.splice(0, 0, GAME.nn = {id: "nn", e: "🧩", n: "노노그램", kind: "score", c: "board", tag: "🆕 혼자도 · 🤝 반 전체 협동도", d: "숫자 힌트로 칸을 칠하면 숨은 픽셀 그림이 나타나요! 그림 600개 넘게 · 친구가 낸 문제"});

NG.defs.nn = () => {
  const SID = () => NG.sids[0], PT = {5: 1, 10: 5, 15: 12, 20: 25, 30: 60}, CO = {5: 2, 10: 10, 15: 20, 20: 35, 30: 70}, STALE = 10*60000, SIZES = [[10, "🐣 쉬움"], [15, "🐥 보통"], [20, "🦅 어려움"], [30, "🐲 고수"]];
  let root, G = null, offs = [], timers = [], onKey = null, dead = false, size = PXUI.store("arcade.nn.size") || 10, cat = 0, flush = null, cur = "";
  const X = PXA, seg = (id, L, v) => `<div class="pz-seg" id="${id}">${L.map(([k, t]) => `<button class="pz-b${k === v ? " on" : ""}" data-v="${k}">${t}</button>`).join("")}</div>`;
  const q = s => root.querySelector(s), short = sid => { const n = noOf_(sid); return +n === TEACHER ? "선생님" : nameOf(n) || `${n}번`; };
  function clear(){ if (flush){ const f = flush; flush = null; f(true); } offs.forEach(f => { try { f(); } catch(e){} }); offs = []; timers.forEach(clearInterval); timers = []; if (G){ G.destroy(); G = null; } onKey = null; root.innerHTML = ""; }
  function tabs(on){ cur = on; return `<div class="pz-tabs">${[["home", "🏠 처음"], ["lib", "🖼️ 그림 창고"], ["coop", "🤝 협동 큰 그림"], ["fr", "👫 친구 문제"], ["rule", "📖 푸는 방법"]].map(([k, t]) => `<button class="pz-b${k === on ? " on" : ""}" data-go="${k}">${t}</button>`).join("")}</div>`; }
  const go = (v, a) => { if (dead) return; clear(); ({home, lib, coop, fr, rule: () => { home(); rule(); }, room})[v](a); };

  /* ---- 푼 그림 기억 (지갑 nn 칸: 크기마다 비트 글자) ---- */
  const W64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const nn = () => Object.assign({}, walletOf(SID()).nn || {});
  const has = (o, n, i) => { const s = o["s" + n] || "", c = W64.indexOf(s[Math.floor(i/6)] || "A"); return !!(c >> (i % 6) & 1); };
  const setBit = (o, n, i) => { const a = [...(o["s" + n] || "")], k = Math.floor(i/6); while (a.length <= k) a.push("A"); a[k] = W64[W64.indexOf(a[k]) | 1 << (i % 6)]; o["s" + n] = a.join(""); };
  const count = (o, n) => [...(o["s" + n] || "")].reduce((t, c) => { let v = W64.indexOf(c); while (v){ t += v & 1; v >>= 1; } return t; }, 0);
  const solvedAny = (o, i) => SIZES.some(([n]) => has(o, n, i));
  const saveK = () => `arcade.nn.save.${(Store.cls || {}).cid}.${SID()}`;
  const daily = () => { const R = X.rng(X.hash("오늘" + today())); return [10, 15, 20].map(n => ({n, i: Math.floor(R()*X.LIB.length)})); };
  const dayBits = o => { const [d, b] = String(o.dd || "").split(":"); return d === today() ? +b : 0; };

  /* ---------- 🏠 처음 화면 ---------- */
  function home(){
    const o = nn(), sv = PXUI.store(saveK()), D = daily(), db = dayBits(o), tot = X.LIB.filter(x => solvedAny(o, x.i)).length;
    root.innerHTML = tabs("home") + `<div class="pz-sc">
      ${sv ? `<div class="pz-row"><button class="pz-b p" data-a="resume">▶ 풀던 문제 이어서 풀기 (${sv.n}×${sv.n})</button></div>` : ""}
      <div class="pz-menu">
        <button class="pz-m" data-go="coop" style="background:#2b5f8f"><canvas data-px="🏰"></canvas><b>협동 큰 그림</b><small>조각을 나눠 맡아 번호대로 색칠하면 커다란 그림이 완성돼요. 300조각 끝판왕까지!</small></button>
        <button class="pz-m" data-go="lib" style="background:#7a3f9c"><canvas data-px="🦊"></canvas><b>그림 창고</b><small>${X.LIB.length}개 그림 · 지금까지 ${tot}개 찾았어요</small></button>
        <button class="pz-m" data-go="fr" style="background:#a83a6b"><canvas data-px="🎨"></canvas><b>친구가 낸 문제</b><small>친구의 픽셀아트 작품을 문제로 풀어요. 나도 낼 수 있어요</small></button>
      </div>
      <h3>📅 오늘의 문제 <small>처음 풀면 코인 두 배! 우리 반 모두 같은 문제예요</small></h3>
      <div class="pz-cards" style="max-width:420px;grid-template-columns:repeat(3,1fr);margin-bottom:18px">${D.map((d, k) => `<button class="pz-c" data-day="${k}">${db >> k & 1 ? `<canvas data-px="${d.i}/${d.n}"></canvas><span class="ok">풀었어요</span>` : `<span class="q">?</span>`}<span>${d.n}×${d.n}</span></button>`).join("")}</div>
      <h3>🎲 바로 풀기 <small>크기를 누르면 아직 안 푼 그림이 하나 나와요</small></h3>
      <div class="pz-row">${SIZES.map(([n, t]) => `<button class="pz-b" data-rnd="${n}">${t}<small>${n}×${n} · 푼 그림 ${count(o, n)}개</small></button>`).join("")}</div>
      <h3>♾️ 끝없는 무늬 <small>풀 때마다 새로 만들어지는 무늬예요. 처음이라면 5×5부터!</small></h3>
      <div class="pz-row">${[5, 10, 15, 20].map(n => `<button class="pz-b" data-pat="${n}">${n}×${n}</button>`).join("")}</div></div>`;
    X.thumbs(root, pics);
  }
  const pics = k => { const [i, n] = k.split("/"), id = /^\d+$/.test(i) ? +i : X.LIB.find(x => x.e === i).i, N = +n || 30; return {a: X.lib(id, N), w: N, h: N, s: 4}; };

  /* ---------- 🖼️ 그림 창고 ---------- */
  function lib(){
    const o = nn(), C = X.CATS[cat];
    root.innerHTML = tabs("lib") + `<div class="pz-sc"><div class="pz-row">${seg("nnSz", SIZES.map(([n, t]) => [n, `${t} ${n}×${n}`]), size)}</div>
      <div class="pz-row">${X.CATS.map((c, i) => `<button class="pz-b${i === cat ? " p" : ""}" style="padding:7px 10px;min-height:36px;font-size:15px" data-cat="${i}">${c.n} ${c.it.filter(x => has(o, size, x)).length}/${c.it.length}</button>`).join("")}</div>
      <p class="pz-hint">무슨 그림인지는 다 풀어야 알 수 있어요!</p>
      <div class="pz-cards">${C.it.map((i, k) => has(o, size, i) ? `<button class="pz-c" data-pic="${i}"><canvas data-px="${i}/${size}"></canvas><span>${esc(X.LIB[i].n)}</span><span class="ok">✓</span></button>` : `<button class="pz-c" data-pic="${i}"><span class="q">?</span><span>${k + 1}번</span></button>`).join("")}</div></div>`;
    X.thumbs(root, pics);
    q("#nnSz").onclick = e => { const b = e.target.closest("[data-v]"); if (b){ size = +b.dataset.v; PXUI.store("arcade.nn.size", size); go("lib"); } };
  }

  /* ---------- 👫 친구가 낸 문제 ---------- */
  function fr(){
    root.innerHTML = tabs("fr") + `<div class="pz-sc"><div class="pz-row"><button class="pz-b p" data-a="make">✏️ 나도 문제 내기</button><span class="pz-hint" style="margin:0">🎨 픽셀아트에서 그림을 그리고 '노노그램 문제로 내기'를 켜서 전시하면 여기에 나와요</span></div><div class="pz-cards big" id="nnFr"><p class="pz-hint">불러오는 중…</p></div></div>`;
    PXDB.list("pix", {desc: 1, n: 80}).then(L => { if (cur !== "fr" || dead) return; L = L.filter(d => d.q); const me = SID(); fr.L = L;
      q("#nnFr").innerHTML = L.length ? L.map((d, k) => { const ok = (d.sv || {})[me] || d.by === me; return `<button class="pz-c" data-fr="${k}">${ok ? `<canvas data-px="${k}"></canvas><span class="ok">${d.by === me ? "내 문제" : "풀었어요"}</span>` : `<span class="q" style="width:100%;height:132px">?</span>`}<span>${ok ? esc(d.n) : "비밀 그림"}</span><small>${esc(short(d.by))} · ${d.q}×${d.q} · ${Object.keys(d.sv || {}).length}명이 풀었어요</small></button>`; }).join("") : `<p class="pz-hint" style="grid-column:1/-1">아직 친구가 낸 문제가 없어요. 첫 번째 문제를 내 보세요!</p>`;
      X.thumbs(root, k => frPic(L[k])); }).catch(e => { console.warn(e); if (cur === "fr") q("#nnFr").innerHTML = `<p class="pz-hint">불러오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.</p>`; });
  }
  const frPic = d => { const a = X.dec(d.f[0], d.w*d.h); return {a: X.near(a, d.w, d.h, d.q, d.q), w: d.q, h: d.q, s: 8}; };

  /* ---------- 📖 푸는 방법 ---------- */
  function rule(){
    const ex = (cl, cells, t) => `<div style="display:flex;align-items:center;gap:8px;margin:10px 0 2px"><b style="font-weight:400;width:52px;text-align:right;font-size:20px;color:#ffe066">${cl}</b>${[...cells].map(c => `<i style="width:30px;height:30px;border-radius:3px;background:${c === "1" ? "#33276f" : "#fbf8ff"};color:#a596d6;display:flex;align-items:center;justify-content:center;font-style:normal;border:2px solid #8d7fd0">${c === "x" ? "✕" : ""}</i>`).join("")}</div><p class="pz-hint" style="margin:0 0 8px 60px">${t}</p>`;
    PXUI.box(root, `<h3>📖 노노그램 푸는 방법</h3><p class="pz-hint">숫자는 그 줄에서 <b>이어서 칠하는 칸 수</b>예요. 왼쪽 숫자는 가로줄, 위쪽 숫자는 세로줄의 힌트예요.</p>
      ${ex("5", "11111", "5칸 줄에 5 → 모두 칠해요")}${ex("2 2", "11x11", "2칸, 한 칸 이상 띄고, 2칸 → 자리가 하나뿐이에요")}${ex("4", "?111?", "4칸은 왼쪽 끝에 붙여도, 오른쪽 끝에 붙여도 가운데 3칸은 꼭 칠해져요")}${ex("1", "xx1xx", "숫자만큼 다 칠했으면 나머지는 ✕ 표시")}
      <p class="pz-hint"><b>칠하기</b>와 <b>✕ 표시</b>를 바꿔 가며 눌러요. 주르륵 그어도 돼요. 마우스는 오른쪽 단추가 ✕예요.<br>손가락 두 개로 벌리면 크게 볼 수 있어요. 찍지 않아도 끝까지 풀리는 문제만 나와요!</p>
      <div class="pz-row" style="margin:0"><button class="pz-b p" data-pat="5">5×5로 연습하기</button></div>`);
  }

  /* =====================================================================
     ✏️ 푸는 화면 (혼자·협동 함께 써요)
     o: {m 답, w, h, st 지금 칸, side(html), chg(바뀐 칸들), done(), save()}
     ===================================================================== */
  function board(o){
    const {m, w, h} = o, st = o.st, R = [], Q = [], undo = []; for (let y = 0; y < h; y++) R.push(X.clue(m, y*w, 1, w)); for (let x = 0; x < w; x++) Q.push(X.clue(m, x, w, h));
    const mr = Math.max(1, ...R.map(c => c.length)), mc = Math.max(1, ...Q.map(c => c.length)), eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    let mode = 1, act = null, hov = null, flash = null, ended = false, auto = PXUI.store("arcade.nn.auto") !== false, cr = null, anim = 0, bad = null;
    const rd = new Array(h), cd = new Array(w), recheck = () => { for (let y = 0; y < h; y++) rd[y] = eq(X.clue(st, y*w, 1, w), R[y]); for (let x = 0; x < w; x++) cd[x] = eq(X.clue(st, x, w, h), Q[x]); };
    recheck();
    const fsOf = s => Math.max(9, Math.min(24, s*.62));
    root.innerHTML = `<div class="pz-play"><div class="pz-gr"></div><div class="pz-side"><div class="pz-inf" id="nnInf">${o.info || ""}</div><div class="two"><button class="pz-b on" data-md="1">■ 칠하기</button><button class="pz-b" data-md="2">✕ 표시</button></div><div class="two"><button class="pz-b" data-a="undo">↩ 되돌리기</button><button class="pz-b" data-a="hint">💡 힌트</button></div><div class="two"><button class="pz-b" data-a="chk">🔎 틀린 곳</button><button class="pz-b" data-a="auto">자동 ✕ ${auto ? "켬" : "끔"}</button></div>${o.side || ""}</div></div>`;
    G = PXGrid(q(".pz-gr"), {w, h, hug: 1, band: s => { const f = fsOf(s); return {l: mr*f*1.12 + 10, t: mc*f*1.12 + 8}; }, draw, hover: c => { hov = c; G && G.draw(); },
      down(c, b){ if (ended || c.x < 0 || c.y < 0 || c.x >= w || c.y >= h) return; bad = null; cr = null; const i = c.y*w + c.x, v = b === 2 ? 2 : mode; act = {v: st[i] === v ? 0 : v, from: st[i], log: [], ax: null, x0: c.x, y0: c.y}; dab(c); },
      move(c){ if (!act) return; if (!act.ax && (c.x !== act.x0 || c.y !== act.y0)) act.ax = Math.abs(c.x - act.x0) >= Math.abs(c.y - act.y0) ? "x" : "y"; dab(act.ax === "x" ? {x: c.x, y: act.y0} : act.ax === "y" ? {x: act.x0, y: c.y} : c); },
      up(){ if (act) fin(); }, cancel(){ if (act){ act.log.forEach(([i, a]) => st[i] = a); act = null; recheck(); G.draw(); } }});
    function set(i, v, log){ if (st[i] === v) return; log.push([i, st[i], v]); st[i] = v; }
    function dab(c){ if (c.x < 0 || c.y < 0 || c.x >= w || c.y >= h) return; const i = c.y*w + c.x; if (act.v && st[i] && st[i] !== act.from) return; if (!act.v && st[i] !== act.from) return; const n = act.log.length; set(i, act.v, act.log); if (act.log.length > n){ rd[c.y] = eq(X.clue(st, c.y*w, 1, w), R[c.y]); cd[c.x] = eq(X.clue(st, c.x, w, h), Q[c.x]); act.v === 1 ? tone(520 + act.log.length*30, 620 + act.log.length*30, .05, "triangle", .06) : tone(300, 260, .04, "square", .03); G.draw(); } }
    function fin(){ const log = act.log; act = null; if (!log.length) return; recheck();
      if (auto && log.some(l => l[2] === 1)){ const ys = new Set(log.map(l => Math.floor(l[0]/w))), xs = new Set(log.map(l => l[0] % w)); ys.forEach(y => { if (rd[y]) for (let x = 0; x < w; x++) if (!st[y*w + x]) set(y*w + x, 2, log); }); xs.forEach(x => { if (cd[x]) for (let y = 0; y < h; y++) if (!st[y*w + x]) set(y*w + x, 2, log); }); }
      commit(log); }
    function commit(log){ undo.push(log); if (undo.length > 200) undo.shift(); o.chg && o.chg(log.map(l => l[0])); info(); G.draw(); test(); }
    function test(){ if (ended) return; for (let i = 0; i < m.length; i++) if ((st[i] === 1) !== (m[i] === 1)) return; ended = true; SFX.rec(); let t = 0; const T = setInterval(() => { anim = Math.min(1, ++t/24); if (G) G.draw(); if (t >= 24) clearInterval(T); }, 30); timers.push(T); o.done(); }
    const info = () => { if (o.inf) q("#nnInf").innerHTML = o.inf(); }; info();
    function draw(g, G, W, H){
      const s = G.s, bx = G.bx || 0, by = G.by || 0, L = G.L + bx, T = G.T + by, gw = w*s, gh = h*s, x0 = G.ox, y0 = G.oy; g.save(); g.beginPath(); g.rect(L - 1, T - 1, W - L + 2, H - T + 2); g.clip();
      g.fillStyle = "#fbf8ff"; g.fillRect(x0, y0, gw, gh);
      g.fillStyle = "#ebe4fb"; for (let y = 0; y < h; y += 5) for (let x = 0; x < w; x += 5) if ((x/5 + y/5) % 2) g.fillRect(x0 + x*s, y0 + y*s, Math.min(5, w - x)*s, Math.min(5, h - y)*s);
      if (flash){ g.fillStyle = "rgba(255,212,59,.45)"; flash.y !== undefined ? g.fillRect(x0, y0 + flash.y*s, gw, s) : g.fillRect(x0 + flash.x*s, y0, s, gh); }
      const p = Math.max(1, s*.06);
      for (let i = 0; i < w*h; i++){ const x = x0 + i % w*s, y = y0 + Math.floor(i/w)*s; if (x > W || y > H || x + s < L || y + s < T) continue;
        if (anim && (i % w + Math.floor(i/w))/(w + h) <= anim){ g.fillStyle = o.pic[i] ? X.COL[o.pic[i]] : "#fbf8ff"; g.fillRect(x, y, s + .6, s + .6); continue; }
        if (st[i] === 1){ g.fillStyle = bad && bad.has(i) ? "#e03a3e" : "#33276f"; g.fillRect(x + p, y + p, s - 2*p, s - 2*p); } else if (st[i] === 2){ g.strokeStyle = bad && bad.has(i) ? "#e03a3e" : "#a596d6"; g.lineWidth = Math.max(1.4, s*.08); const k = s*.3; g.beginPath(); g.moveTo(x + k, y + k); g.lineTo(x + s - k, y + s - k); g.moveTo(x + s - k, y + k); g.lineTo(x + k, y + s - k); g.stroke(); } }
      if (anim < 1){ g.globalAlpha = 1 - anim; for (let k = 0; k <= w; k++){ g.fillStyle = k % 5 ? "#c6bae8" : "#6f5fc0"; g.fillRect(x0 + k*s - (k % 5 ? .5 : 1), y0, k % 5 ? 1 : 2, gh); } for (let k = 0; k <= h; k++){ g.fillStyle = k % 5 ? "#c6bae8" : "#6f5fc0"; g.fillRect(x0, y0 + k*s - (k % 5 ? .5 : 1), gw, k % 5 ? 1 : 2); } g.globalAlpha = 1; }
      const c = cr || hov; if (c && !ended && c.x >= 0 && c.y >= 0 && c.x < w && c.y < h){ g.fillStyle = "rgba(92,192,245,.2)"; g.fillRect(x0, y0 + c.y*s, gw, s); g.fillRect(x0 + c.x*s, y0, s, gh); g.strokeStyle = "#2c94d6"; g.lineWidth = 2.5; g.strokeRect(x0 + c.x*s + 1, y0 + c.y*s + 1, s - 2, s - 2); }
      g.restore();
      /* 숫자 힌트: 크게 봐도 늘 왼쪽·위에 붙어 있어요 */
      const f = fsOf(G.zoomed() ? Math.min(s, (W - G.L)/w*1.3) : s), k = f*1.12; g.font = `${f}px "Jua",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      g.save(); g.beginPath(); g.rect(0, T, L, H - T); g.clip(); for (let y = 0; y < h; y++){ const Y = y0 + y*s; if (Y > H || Y + s < T) continue; if ((c && c.y === y) && !ended){ g.fillStyle = "#3f3590"; g.fillRect(0, Y, L, s); } g.fillStyle = rd[y] ? "#6e63b0" : "#fff"; const C = R[y].length ? R[y] : [0]; C.forEach((n, j) => g.fillText(n, L - 6 - k*(C.length - j - .5), Y + s/2 + 1)); } g.restore();
      g.save(); g.beginPath(); g.rect(L, 0, W - L, T); g.clip(); for (let x = 0; x < w; x++){ const Xx = x0 + x*s; if (Xx > W || Xx + s < L) continue; if ((c && c.x === x) && !ended){ g.fillStyle = "#3f3590"; g.fillRect(Xx, 0, s, T); } g.fillStyle = cd[x] ? "#6e63b0" : "#fff"; const C = Q[x].length ? Q[x] : [0]; C.forEach((n, j) => g.fillText(n, Xx + s/2, T - 4 - k*(C.length - j - .5))); } g.restore(); }
    const setMode = v => { mode = v; root.querySelectorAll("[data-md]").forEach(b => b.classList.toggle("on", +b.dataset.md === v)); };
    G.mode = setMode;
    const api = {st, G, R, Q, isEnd: () => ended, mode: setMode, test, refresh(){ recheck(); info(); G && G.draw(); }, info,
      undo(){ if (ended || act) return; const l = undo.pop(); if (!l) return toast("되돌릴 것이 없어요"); l.slice().reverse().forEach(([i, a]) => st[i] = a); recheck(); o.chg && o.chg(l.map(x => x[0])); info(); G.draw(); },
      wrong(){ const b = new Set(); st.forEach((v, i) => { if (v === 1 && !m[i] || v === 2 && m[i]) b.add(i); }); return b; },
      check(){ if (ended) return; const b = api.wrong(); bad = b; G.draw(); toast(b.size ? `빨간 칸 ${b.size}개를 다시 봐요` : "지금까지 모두 맞았어요! 👍"); setTimeout(() => { if (bad === b){ bad = null; G && G.draw(); } }, 4000); },
      hint(){ if (ended) return; const b = api.wrong(), log = []; if (b.size){ b.forEach(i => set(i, 0, log)); recheck(); commit(log); toast(`틀린 칸 ${b.size}개를 지웠어요`); return true; }
        for (const dir of [0, 1]) for (let k = 0; k < (dir ? w : h); k++){ const a = Uint8Array.from(st), ch = dir ? lineOf(Q[k], a, k, w, h) : lineOf(R[k], a, k*w, 1, w); if (ch && ch.length){ const on = ch.map(p => dir ? k + p*w : k*w + p), pick = on.filter(i => m[i]); flash = dir ? {x: k} : {y: k}; (pick.length ? pick.slice(0, 2) : on.slice(0, 2)).forEach(i => set(i, m[i] ? 1 : 2, log)); recheck(); commit(log); toast("노란 줄을 잘 보면 알 수 있는 칸이에요"); setTimeout(() => { flash = null; G && G.draw(); }, 2500); return true; } } return false; },
      auto(b){ auto = !auto; PXUI.store("arcade.nn.auto", auto); b.textContent = `자동 ✕ ${auto ? "켬" : "끔"}`; }};
    onKey = code => { if (ended) return false; const mv = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[code]; if (mv){ cr = cr || {x: 0, y: 0, n: 1}; cr = cr.n ? {x: 0, y: 0} : {x: (cr.x + mv[0] + w) % w, y: (cr.y + mv[1] + h) % h}; G.draw(); return true; }
      if ((code === "Space" || code === "KeyX") && cr){ const i = cr.y*w + cr.x, v = code === "Space" ? 1 : 2; act = {v: st[i] === v ? 0 : v, from: st[i], log: []}; dab(cr); fin(); return true; } if (code === "KeyZ"){ api.undo(); return true; } return false; };
    return o.api = api;
  }
  /* 힌트: 한 줄만 보고 알 수 있는 칸 (칸 수만 주는 작은 판으로 풀어요) */
  function lineOf(cl, a, i, s, n){ const b = new Uint8Array(n), was = new Uint8Array(n); for (let k = 0; k < n; k++) b[k] = was[k] = a[i + k*s]; const L = X.line(cl, b, 0, 1, n); return L; }

  /* =====================================================================
     🎨 번호 색칠 화면 (협동 큰 그림 조각) — 칸마다 칠할 색이 연하게 보이고, 같은 번호 물감을 골라 칠해요
     o: {pic 색, m 노노그램 답, st 지금 칸, w, h, side, inf(), chg(바뀐 칸들), done()}
     ===================================================================== */
  const okC = (v, m) => v === 3 || v === 1 && !!m;   // 노노그램으로 풀던 칸도 칠한 것으로 쳐요
  const mix = (c, k, b) => "rgb(" + [1, 3, 5].map((i, j) => Math.round(parseInt(c.slice(i, i + 2), 16)*k + b[j]*(1 - k))).join() + ")";
  function cboard(o){
    const {pic, m, st, w, h} = o, cs = [...new Set(pic)].filter(c => c).sort((a, b) => X.LUM[b] - X.LUM[a]), no = {}, soft = {}, ink = {}; cs.forEach((c, k) => { no[c] = k + 1; soft[c] = mix(X.COL[c], .74, [255, 255, 255]); ink[c] = X.LUM[c]*.74 + .26 > .56 ? "#171235" : "#fff"; });
    let sel = 0, ended = false, act = null, show = false, bad = -1, badT = 0;
    const ok = k => !pic[k] || okC(st[k], m[k]), left = c => { let n = 0; for (let k = 0; k < pic.length; k++) if (pic[k] === c && !ok(k)) n++; return n; };
    sel = cs.find(left) || cs[0];
    root.innerHTML = `<div class="pz-play"><div class="pz-gr"></div><div class="pz-side"><div class="pz-inf" id="nnInf"></div><div class="pz-inf" id="cbM"></div><div id="cbC" style="display:flex;flex-wrap:wrap;gap:6px"></div><button class="pz-b" data-a="hint">💡 남은 칸 보기</button>${o.side || ""}</div></div>`;
    const say = t => { q("#cbM").innerHTML = t || `칸에 적힌 번호와 <b>같은 번호 물감</b>을 골라 칠해요`; }; say();
    const pal = () => { q("#cbC").innerHTML = cs.map(c => { const l = left(c); return `<button data-pn="${c}" aria-label="${no[c]}번 물감" style="width:54px;height:54px;border-radius:6px;cursor:pointer;background:${X.COL[c]};color:${X.LUM[c] > .55 ? "#171235" : "#fff"};font-size:20px;border:${c === sel ? "4px solid #ffd43b" : "2px solid #0006"};line-height:1;opacity:${l ? 1 : .45}">${l ? no[c] : "✓"}<small style="display:block;font:11px 'Gowun Dodum'">${l || ""}</small></button>`; }).join(""); };
    const info = () => { if (o.inf) q("#nnInf").innerHTML = o.inf(); };
    const pick = c => { if (ended || !no[c]) return; sel = c; say(); pal(); G.draw(); };
    function dab(c){ if (ended || !act || c.x < 0 || c.y < 0 || c.x >= w || c.y >= h) return; const k = c.y*w + c.x, A = pic[k]; if (ok(k)){ act.n++; return; }
      if (A !== sel){ if (!act.n){ tone(220, 180, .08, "square", .04); bad = k; clearTimeout(badT); badT = setTimeout(() => { bad = -1; G && G.draw(); }, 900); say(`여기는 <b style="color:#ffe066">${no[A]}번</b> <i style="display:inline-block;width:16px;height:16px;border-radius:3px;vertical-align:-2px;border:1px solid #fff8;background:${X.COL[A]}"></i> 색이에요. 물감을 바꿔 봐요`); G.draw(); } act.n++; return; }
      st[k] = 3; act.n++; o.chg && o.chg([k]); tone(500 + no[sel]*30, 620 + no[sel]*30, .05, "triangle", .06);
      if (!left(sel)){ const nx = cs.find(left); if (nx){ SFX.pt(); sel = nx; act.stop = 1; say(`다 칠했어요! 이제 <b style="color:#ffe066">${no[nx]}번</b> 색이에요`); } } pal(); G.draw(); test(); }
    function test(){ if (ended || cs.some(left)) return; ended = true; SFX.rec(); G && G.draw(); o.done(); }
    G = PXGrid(q(".pz-gr"), {w, h, down: c => { act = {n: 0}; dab(c); }, move: c => { if (act && !act.stop) dab(c); }, up(){ act = null; }, cancel(){ act = null; },
      draw(g, G){ const s = G.s, f = Math.max(7, s*.46); g.fillStyle = "#fbf8ff"; g.fillRect(G.ox, G.oy, w*s, h*s); g.textAlign = "center"; g.textBaseline = "middle"; g.font = `${f}px "Jua",sans-serif`;
        for (let k = 0; k < w*h; k++){ const A = pic[k], x = G.ox + k % w*s, y = G.oy + Math.floor(k/w)*s; if (!A) continue; if (ok(k)){ g.fillStyle = X.COL[A]; g.fillRect(x, y, s + .5, s + .5); continue; }
          const on = A === sel; g.fillStyle = show && on ? "#ffd43b" : soft[A]; g.fillRect(x, y, s, s); g.strokeStyle = "#fffc"; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, s - 1, s - 1);
          if (on || k === bad){ const t = Math.max(1.5, s*.05); g.lineWidth = t; g.strokeStyle = k === bad ? "#e03a3e" : "#171235"; g.strokeRect(x + t, y + t, s - 2*t, s - 2*t); g.strokeStyle = k === bad ? "#e03a3e" : "#fff"; g.strokeRect(x + 2*t, y + 2*t, s - 4*t, s - 4*t); }
          g.fillStyle = show && on ? "#171235" : ink[A]; g.globalAlpha = on || k === bad ? 1 : .8; g.fillText(no[A], x + s/2, y + s/2 + 1); g.globalAlpha = 1; } }});
    pal(); info(); onKey = code => { const d = /^(?:Digit|Numpad)([1-9])$/.exec(code); if (d && cs[d[1] - 1]){ pick(cs[d[1] - 1]); return true; } return false; };
    setTimeout(() => { if (o.api === api && !dead && G) test(); }, 60);   // 마지막 칸까지 이미 칠해진 조각을 이어받았을 때
    const api = {st, colors: cs.length, isEnd: () => ended, pick, test, info, refresh(){ if (!left(sel)) sel = cs.find(left) || sel; pal(); info(); G && G.draw(); }, hint(){ show = true; G.draw(); setTimeout(() => { show = false; G && G.draw(); }, 2500); }};
    return o.api = api;
  }

  /* ---------- 혼자 풀기 ---------- */
  function solo(p){ if (p.n >= 20 && !p._r){ p._r = 1; clear(); cur = "make"; root.innerHTML = `<div class="pz-sc" style="text-align:center;padding-top:30cqh"><h3>🧩 문제를 만들고 있어요…</h3></div>`; setTimeout(() => { if (cur === "make" && !dead) solo(p); }, 60); return; }
    delete p._r;   // p: {n, kind: lib|pat|day|fr, i, seed, d}
    let pic; if (p.kind === "pat") pic = X.pattern(p.n, p.seed); else if (p.kind === "fr") pic = frPic(p.d).a; else pic = X.lib(p.i, p.n).slice();
    const n = p.n, seed = p.kind === "pat" ? p.seed : p.kind === "fr" ? 7 : p.i + 1, m = X.maskOf(pic, n, n, seed), tot = m.reduce((a, b) => a + b, 0);
    const st = p.st ? X.dec(p.st, n*n) : new Uint8Array(n*n); let hints = p.hints || 0, t0 = Date.now() - (p.ms || 0); clear(); cur = "solo";
    const save = () => { if (B && !B.isEnd()) PXUI.store(saveK(), Object.assign({}, p, {d: undefined, did: p.d && p.d.id, st: X.enc(st), hints, ms: Date.now() - t0})); };
    const B = board({m, w: n, h: n, st, pic, inf: () => { const c = st.reduce((a, v) => a + (v === 1 ? 1 : 0), 0); return `<b>${n}×${n}</b> ${p.kind === "day" ? "오늘의 문제" : p.kind === "fr" ? `${esc(short(p.d.by))}의 문제` : p.kind === "pat" ? "끝없는 무늬" : "비밀 그림"}<br>칠한 칸 ${c} / ${tot}${hints ? ` · 힌트 ${hints}번` : ""}`; },
      side: `<button class="pz-b" data-a="reset">🧹 처음부터</button><button class="pz-b" data-go="${p.kind === "fr" ? "fr" : p.kind === "lib" ? "lib" : "home"}">← 목록으로</button>`, chg: () => save(), done: () => finish(p, pic, n, hints, Date.now() - t0) });
    solo.B = B; solo.hint = () => { if (B.hint()){ hints++; B.info(); } }; solo.reset = () => PXUI.ask(root, "칠한 칸을 모두 지울까요?", () => { st.fill(0); B.refresh(); save(); }, "지우기");
  }
  function finish(p, pic, n, hints, ms){
    PXUI.store(saveK(), null); const o = nn(), sid = SID(); let pts = Math.max(1, PT[n] - hints), co = Math.max(2, CO[n] - hints*2), note = "", again = false, nm = "무늬";
    if (p.kind === "lib" || p.kind === "day"){ nm = X.LIB[p.i].n; again = has(o, n, p.i); setBit(o, n, p.i); const k = p.kind === "day" ? daily().findIndex(d => d.n === n && d.i === p.i) : -1; if (k >= 0 && !(dayBits(o) >> k & 1)){ o.dd = `${today()}:${dayBits(o) | 1 << k}`; co *= 2; again = false; note = "📅 오늘의 문제 코인 두 배!"; } Store.putFields(sid, {nn: o}); }
    if (p.kind === "pat"){ pts = Math.ceil(pts/2); co = Math.ceil(co/2); }
    if (p.kind === "fr"){ nm = p.d.n; again = !!(p.d.sv || {})[sid] || p.d.by === sid; if (!again) PXDB.put("pix/" + p.d.id, {sv: {[sid]: 1}}).catch(() => {}); }
    if (again){ pts = 0; co = 2; note = "전에 풀었던 그림이에요"; }
    const got = PXUI.rec("nn", sid, pts, co), s = Math.round(ms/1000);
    setTimeout(() => { if (dead || cur !== "solo") return; PXUI.box(root, `${NG.conf(60)}<h3>🎉 ${esc(nm)} 완성!</h3><canvas class="hero" style="width:260px"></canvas><p class="pz-hint" style="text-align:center">${Math.floor(s/60)}분 ${s % 60}초 · 힌트 ${hints}번${note ? `<br>${note}` : ""}<br><b style="font:20px Jua,sans-serif;color:#ffe066">${pts ? `+${pts}점 ` : ""}${got ? `🪙 +${got}` : ""}</b></p>
      <div class="pz-row" style="justify-content:center;margin:0"><button class="pz-b p" data-nx>다음 문제 ▶</button><button class="pz-b" data-png>💾 그림 저장</button><button class="pz-b" data-l>목록으로</button></div>`, {no: 1, on: e => { if (e.target.closest("[data-nx]")) next(p); else if (e.target.closest("[data-png]")) X.png(pic, n, n, nm, "#fbf8ff"); else if (e.target.closest("[data-l]")) go(p.kind === "fr" ? "fr" : p.kind === "lib" ? "lib" : "home"); }});
      X.paint(q("canvas.hero"), pic, n, n, Math.floor(480/n), "#fbf8ff"); }, 1300);
  }
  const rndOf = (n, inCat) => { const o = nn(), all = inCat ? X.CATS[cat].it : X.LIB.map(x => x.i), L = all.filter(i => !has(o, n, i)), P = L.length ? L : all; return P[Math.floor(Math.random()*P.length)]; };
  const pat = n => solo({kind: "pat", n, seed: 1 + Math.floor(Math.random()*1e9)});
  const next = p => p.kind === "pat" ? pat(p.n) : p.kind === "lib" ? solo({kind: "lib", n: p.n, i: rndOf(p.n, p.cat)}) : go(p.kind === "fr" ? "fr" : "home");

  /* =====================================================================
     🤝 협동 큰 그림
     ===================================================================== */
  const mine = d => d.by === SID() || isT(ARC.me);
  const tileOf = (a, TW, i) => { const o = new Uint8Array(100), tx = i % TW*10, ty = Math.floor(i/TW)*10; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) o[y*10 + x] = a[(ty + y)*TW*10 + tx + x]; return o; };
  function coop(){
    root.innerHTML = tabs("coop") + `<div class="pz-sc"><div class="pz-row"><button class="pz-b p" data-a="mkroom">➕ 함께 풀 큰 그림 만들기</button><button class="pz-b g" data-a="mksolo">🧍 나 혼자 도전 만들기</button><span class="pz-hint" style="margin:0">${PXDB.cloud() ? "만들면 우리 반 모두의 화면에 나와요. 조각을 하나씩 맡아 함께 풀어요!" : "지금은 이 기기에서만 해요. 선생님이 ☁️ Firebase로 연결하면 각자 기기에서 함께할 수 있어요"}</span></div><div id="nnSolo"></div><div id="nnRooms"><p class="pz-hint">불러오는 중…</p></div></div>`;
    const bar = (d, at) => { const N = d.W*d.H, c = Object.keys(d.dn || {}).length; return `<button class="pz-c" data-room="${at}"><canvas data-px="${at}"></canvas><span>${esc(d.n)}</span><small>${c >= N ? "완성!" : `${c} / ${N}조각`}</small><span class="pz-bar" style="width:100%"><i style="width:${c/N*100}%"></i></span></button>`; };
    PXDB.list("nonome", {eq: ["by", SID()]}).then(L => { if (cur !== "coop" || dead || !L.length) return; L.sort((a, b) => b.at - a.at); q("#nnSolo").innerHTML = `<h3>🧍 나 혼자 도전 <small>나에게만 보여요. 며칠에 걸쳐 풀어도 그대로 남아 있어요</small></h3><div class="pz-cards big" style="margin-bottom:18px">${L.map(d => bar(d, "me:" + d.id)).join("")}</div>`; const M = Object.fromEntries(L.map(d => ["me:" + d.id, d])); X.thumbs(q("#nnSolo"), k => ({a: roomPic(M[k]), w: M[k].W*10, h: M[k].H*10, s: M[k].W > 10 ? 2 : 4, bg: "#1b153c"})); }).catch(e => console.warn(e));
    offs.push(PXDB.watch("nono", {desc: 1, n: 30}, L => { if (cur !== "coop") return; coop.L = L; const card = (d, k) => { const N = d.W*d.H, c = Object.keys(d.dn || {}).length, end = d.st !== "open"; return `<button class="pz-c" data-room="${d.id}"><canvas data-px="${k}"></canvas><span>${esc(d.n)}</span><small>${esc(short(d.by))} · ${end ? (c >= N ? "완성!" : "끝낸 그림") : `${c} / ${N}조각`}</small><span class="pz-bar" style="width:100%"><i style="width:${c/N*100}%"></i></span></button>`; };
      const A = L.map((d, k) => [d, k]), O = A.filter(([d]) => d.st === "open"), E = A.filter(([d]) => d.st !== "open");
      q("#nnRooms").innerHTML = `<h3>🧩 함께 푸는 중 <small>${O.length ? "눌러서 들어가요" : ""}</small></h3>${O.length ? `<div class="pz-cards big">${O.map(x => card(...x)).join("")}</div>` : `<p class="pz-hint">지금 푸는 큰 그림이 없어요. 새로 만들어 친구들을 불러 봐요!</p>`}${E.length ? `<h3 style="margin-top:20px">🖼️ 완성한 그림</h3><div class="pz-cards big">${E.map(x => card(...x)).join("")}</div>` : ""}`;
      X.thumbs(q("#nnRooms"), k => ({a: roomPic(L[k]), w: L[k].W*10, h: L[k].H*10, s: L[k].W > 10 ? 2 : 4, bg: "#1b153c"})); }));
  }
  /* 끝난 조각만 색으로, 나머지는 어둡게 */
  function roomPic(d){ const a = X.dec(d.pic, d.W*d.H*100), o = new Uint8Array(a.length), dn = d.dn || {}, w = d.W*10; for (let i = 0; i < a.length; i++){ const t = Math.floor(i/w/10)*d.W + Math.floor(i % w/10); if (dn[t] || d.st === "done") o[i] = a[i]; else if ((i % w >> 1) + (Math.floor(i/w) >> 1) & 1) o[i] = 2; } return o; }

  const SZS = [[4, 3, "작게"], [5, 4, "중간"], [6, 5, "크게"], [8, 6, "아주 크게"], [10, 8, "대왕"], [12, 10, "초대왕"], [16, 12, "전설"], [20, 15, "끝판왕"]];
  function mkRoom(alone){
    let md = "", kind = "sc", t = Math.floor(Math.random()*X.SC.length), sz = alone ? 1 : 3, acat = 0, seed = Math.floor(Math.random()*1e6), art = null, arts = null, pic, SZ = SZS;
    const d = PXUI.box(root, `<h3>${alone ? "🧍 나 혼자 도전 만들기" : "➕ 함께 풀 큰 그림 만들기"}</h3><div class="pz-row">${seg("mkM", [["", "🎨 번호 보고 색칠하기"], ["n", "🧩 숫자 힌트로 풀기"]], md)}</div><div class="pz-row">${seg("mkK", [["sc", "🌄 장면"], ["wd", "🗺️ 세계 여행"], ["al", "📖 도감"], ["one", "🖼️ 그림 하나 크게"], ["art", "👫 우리 반 작품"]], kind)}</div><div id="mkT" class="pz-row"></div><div class="pz-row">${seg("mkS", SZS.map(([a, b, t], i) => [i, `${t} ${a*b}조각`]), sz)}</div><div class="pz-row"><button class="pz-b" data-re>🎲 다른 그림</button><span class="pz-hint" id="mkH" style="margin:0"></span></div><canvas class="hero" style="width:min(100%,460px)"></canvas><div class="pz-row" style="margin:10px 0 0;flex-wrap:nowrap"><input class="pz-in" id="mkN" maxlength="16" placeholder="그림 이름"><button class="pz-b p" data-ok>만들기</button></div>`, {w: 1, on});
    const $q = s => d.querySelector(s); let one = Math.floor(Math.random()*X.LIB.length), named = false;
    const bgFor = (a, w, h, W, H) => { const ks = Object.keys(X.BGS), o = X.bgOf(ks[seed % ks.length], W, H, seed), n = Math.min(W, H); const k = w === h ? n : 0, b = k ? X.near(a, w, h, k, k) : X.near(a, w, h, W, H); X.put(o, W, H, b, k || W, k || H, k ? Math.floor((W - k)/2) : 0, k ? H - k : 0); return o; };
    function paint(){ const [TW, TH] = SZ[sz], W = TW*10, H = TH*10; let nm;
      if (kind === "sc"){ pic = X.scene(t, W, H, seed); nm = X.SC[t].n; } else if (kind === "wd"){ pic = X.world(W, H, seed); nm = "세계 여행"; } else if (kind === "al"){ pic = X.album(acat < 0 ? X.LIB.map(x => x.i) : X.CATS[acat].it, W, H, seed); nm = (acat < 0 ? "모두 모여라" : X.CATS[acat].n) + " 도감"; } else if (kind === "one"){ pic = bgFor(X.lib(one), 30, 30, W, H); nm = X.LIB[one].n; } else if (art === "all" && arts && arts.length){ pic = X.album(arts.map(x => { const a = X.dec(x.f[0], x.w*x.h), b = x.bg ? X.dec(x.bg, x.w*x.h) : null; if (b) for (let i = 0; i < a.length; i++) a[i] = a[i] || b[i]; return {a, w: x.w, h: x.h}; }), W, H, seed); nm = "우리 반 작품 모음"; } else { const x = art; if (!x){ pic = null; } else { const a = X.dec(x.f[0], x.w*x.h), b = x.bg ? X.dec(x.bg, x.w*x.h) : null; if (b) for (let i = 0; i < a.length; i++) a[i] = a[i] || b[i]; pic = bgFor(a, x.w, x.h, W, H); nm = x.n; } }
      { const n = TW*TH; $q("#mkH").textContent = alone ? (n <= 20 ? "하루면 풀 수 있어요" : n <= 48 ? "며칠 동안 조금씩 풀어요" : n <= 120 ? "몇 주짜리 큰 도전이에요!" : "졸업 전까지 풀 수 있을까요? 엄청난 도전이에요!") : n <= 30 ? "한 시간 안에 함께 풀기 좋아요" : n <= 80 ? "반 친구들과 한두 시간이면 풀어요" : n <= 120 ? "며칠 동안 함께 풀어요" : "반 전체가 오래오래 함께 푸는 그림이에요. 푼 만큼 계속 남아 있어요"; }
      if (pic) X.paint($q("canvas.hero"), pic, W, H, W > 120 ? 4 : 8); $q("canvas.hero").hidden = !pic; if (!named && nm) $q("#mkN").value = nm;
      $q("#mkT").innerHTML = kind === "sc" ? X.SC.map((s, i) => `<button class="pz-b${i === t ? " p" : ""}" style="padding:7px 10px;min-height:36px;font-size:15px" data-t="${i}">${s.e} ${s.n}</button>`).join("") : kind === "wd" ? `<span class="pz-hint" style="margin:0">서로 다른 세상 여러 곳이 한 장에 들어가요${sz < 4 ? ". 조각이 많을수록 멋져요!" : ""}</span>` : kind === "al" ? [["모두", -1]].concat(X.CATS.map((c, i) => [c.n, i])).map(([n, i]) => `<button class="pz-b${i === acat ? " p" : ""}" style="padding:7px 10px;min-height:36px;font-size:15px" data-ac="${i}">${n}</button>`).join("") : kind === "one" ? `<span class="pz-hint" style="margin:0">🎲 다른 그림을 눌러 마음에 드는 그림을 찾아요</span>` : arts === null ? `<span class="pz-hint">작품을 불러오는 중…</span>` : arts.length ? `<button class="pz-b${art === "all" ? " p" : ""}" data-all>🖼️ 작품 모두 모으기</button><div class="pz-cards" style="width:100%;max-height:190px;overflow-y:auto;touch-action:pan-y">${arts.map((x, i) => `<button class="pz-c${x === art ? " ing" : ""}" data-art="${i}"><canvas data-px="${i}"></canvas><small>${esc(x.n)}</small></button>`).join("")}</div>` : `<span class="pz-hint">아직 전시한 작품이 없어요. 🎨 픽셀아트에서 그려 전시해 봐요!</span>`;
      if (kind === "art" && arts) X.thumbs($q("#mkT"), i => { const x = arts[i]; return {a: X.dec(x.f[0], x.w*x.h), w: x.w, h: x.h, s: 2, bg: x.bg ? X.dec(x.bg, x.w*x.h) : null}; }); }
    async function on(e){ const b = e.target.closest("button"); if (!b) return; const v = b.dataset;
      if (b.closest("#mkM")){ md = v.v; $q("#mkM").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); }
      else if (b.closest("#mkK")){ kind = v.v; $q("#mkK").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); if (kind === "art" && arts === null) PXDB.list("pix", {desc: 1, n: 60}).then(L => { arts = L; art = L[0] || null; paint(); }).catch(() => { arts = []; paint(); }); paint(); }
      else if (b.closest("#mkS")){ sz = +v.v; $q("#mkS").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); paint(); }
      else if (v.t !== undefined){ t = +v.t; paint(); } else if (v.ac !== undefined){ acat = +v.ac; paint(); } else if ("all" in v){ art = "all"; paint(); } else if (v.art !== undefined){ art = arts[+v.art]; paint(); } else if ("re" in v){ seed = Math.floor(Math.random()*1e6); one = Math.floor(Math.random()*X.LIB.length); paint(); }
      else if ("ok" in v){ if (!pic) return toast("먼저 작품을 골라요"); const n = $q("#mkN").value.trim() || "큰 그림"; if (PXUI.bad(n)) return toast("고운 이름으로 지어 주세요"); b.disabled = true; b.textContent = "만드는 중…"; const [W, H] = SZ[sz], m = new Uint8Array(W*H*100);
        for (let i = 0; i < W*H; i++){ const q = X.maskOf(tileOf(pic, W, i), 10, 10, seed + i + 1); for (let k = 0; k < 100; k++) m[(Math.floor(i/W)*10 + Math.floor(k/10))*W*10 + i % W*10 + k % 10] = q[k]; }
        const id = rid(10), col = alone ? "nonome" : "nono"; try { await PXDB.put(`${col}/${id}`, {v: 2, n, by: SID(), at: CLOCK.now(), W, H, pic: X.enc(pic), m: X.enc(m), st: "open", md, dn: {}}, false); go("room", alone ? "me:" + id : id); } catch(err){ console.error(err); b.disabled = false; b.textContent = "만들기"; toast("⚠️ 만들지 못했어요. 인터넷을 확인해 주세요"); } } }
    $q("#mkN").oninput = () => named = true; paint();
  }

  /* ---- 방: 큰 그림 화면 ⇄ 조각 푸는 화면 ---- */
  function room(id){
    cur = "room"; let D = null, pic, msk, T = {}, tab = null, stick = null, spos = null, seenDone = null, view = null, base = null, qt = null; const me = SID(), M = 10, alone = String(id).startsWith("me:"), P = alone ? "nonome/" + id.slice(3) : "nono/" + id;
    const nono = () => D.md === "n", filled = (v, k) => v === 3 || v === 1 && (nono() || !!msk[k]);
    const N = () => D.W*D.H, dn = () => D.dn || {}, nd = () => Object.keys(dn()).length, fresh = t => t && CLOCK.now() - (t.at || 0) < STALE, prog = (t, i) => { let a = 0, b = 0; const c = t && t.c || {}; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++){ const k = (Math.floor(i/D.W)*10 + y)*D.W*10 + i % D.W*10 + x; if (nono() ? msk[k] : pic[k]){ b++; if (filled(c[y*10 + x], k)) a++; } } return a/Math.max(1, b); };
    const helpers = t => Object.entries(t && t.hp || {}).filter(([s, at]) => s !== t.o && CLOCK.now() - at < STALE).map(x => x[0]);
    const myTile = () => { const k = Object.keys(T).find(i => T[i].o === me && !dn()[i] && fresh(T[i])); return k === undefined ? -1 : +k; };
    const solved = s => Object.values(dn()).filter(x => x === s).length + Object.values(D.hb || {}).filter(h => h && h[s]).length, stk = s => Object.values(D.sk || {}).filter(x => x && x.by === s).length;
    const people = () => new Set([...Object.values(dn()), ...Object.values(T).filter(t => t.o && fresh(t)).flatMap(t => [t.o, ...helpers(t)])]);
    big();
    function keep(){ if (tab === null && G) view = G.zoomed() ? G.view() : null; }
    function big(){ keep(); tab = null; stick = null; clear(); cur = "room";
      root.innerHTML = `<div class="pz-play"><div class="pz-gr"></div><div class="pz-side" id="rmS"><p class="pz-hint">불러오는 중…</p></div></div>`;
      let first = true;
      offs.push(PXDB.watchDoc(P, d => { if (dead || cur !== "room") return; if (!d){ toast("이 그림은 지워졌어요"); return go("coop"); } const was = D; D = d; if (!pic){ pic = X.dec(d.pic, d.W*d.H*100); msk = X.dec(d.m, d.W*d.H*100); }
        if (first){ first = false; grid(); offs.push(PXDB.watch(P + "/t", D.v >= 2 ? {eq: ["on", 1]} : {}, L => { T = {}; L.forEach(t => T[t.id] = t); paint(); })); }
        { const p = Math.floor(nd()/N()*4); if (qt !== null && p > qt && p < 4){ SFX.gold(); toast(["", "👏 벌써 4분의 1을 완성했어요!", "🎉 절반을 완성했어요!", "🔥 이제 4분의 1만 남았어요!"][p]); } qt = p; }
        if (nd() >= N()){ if (D.st === "open") PXDB.put(P, {st: "done", dat: CLOCK.now()}).catch(() => {}); if (seenDone === false) party(); seenDone = true; } else seenDone = false;
        if (seenDone && people().has(me) && !(D.bn || {})[me] && !room["b" + id]){ room["b" + id] = 1; PXDB.put(P, {bn: {[me]: 1}}).catch(() => {}); const g = PXUI.rec("nn", me, 5, Math.min(400, 30 + Object.values(dn()).filter(x => x === me).length*3)); toast(`🎉 큰 그림 완성 보너스! 🪙 +${g}`); }
        paint(); }));
      timers.push(setInterval(() => { if (D) paint(); }, 20000)); }
    function grid(){ G = PXGrid(q(".pz-gr"), {w: D.W*10 + 2*M, h: D.H*10 + 2*M, jump: 1, draw, drag: () => stick === null, hover: c => { spos = c; if (stick) G.draw(); }, up: c => { if (stick) return place(c); const x = Math.floor((c.x - M)/10), y = Math.floor((c.y - M)/10); if (c.x >= M && c.y >= M && x < D.W && y < D.H) tap(y*D.W + x); else { const k = Object.keys(D.sk || {}).reverse().find(k => { const s = D.sk[k]; return s && c.x >= s.x && c.x < s.x + 10 && c.y >= s.y && c.y < s.y + 10; }); if (k) stInfo(k); } }}); if (view) setTimeout(() => G && G.setView(view), 30); }
    const spr = new Map(), img = (k, f) => { if (!spr.has(k)) spr.set(k, f()); return spr.get(k); };
    function draw(g, G, W, H){ const s = G.s, ox = G.ox, oy = G.oy, w = D.W*10, h = D.H*10; g.imageSmoothingEnabled = false; g.fillStyle = "#0f0b26"; g.fillRect(ox, oy, (w + 2*M)*s, (h + 2*M)*s);
      const X0 = ox + M*s, Y0 = oy + M*s; g.fillStyle = "#241d4d"; g.fillRect(X0 - s*.6, Y0 - s*.6, (w + 1.2)*s, (h + 1.2)*s);
      /* ⚡ 칸은 작은 그림 한 장에 모아 그려요 (조각이 300개여도 가볍게) */
      if (!base){ base = document.createElement("canvas"); base.width = w; base.height = h; const b = base.getContext("2d"), I = b.createImageData(w, h), C = X.COL.map(c => c ? [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)) : [23, 18, 53]);
        for (let k = 0; k < w*h; k++){ const x = k % w, y = Math.floor(k/w), ti = Math.floor(y/10)*D.W + Math.floor(x/10), t = T[ti], e = (x + y) % 2 ? [31, 24, 74] : [23, 18, 53], c = dn()[ti] || t && t.c && filled(t.c[y % 10*10 + x % 10], k) ? C[pic[k]] : nono() || !pic[k] ? e : C[pic[k]].map((v, j) => v*.34 + e[j]*.66); I.data.set([c[0], c[1], c[2], 255], k*4); } b.putImageData(I, 0, 0); }
      g.drawImage(base, X0, Y0, w*s, h*s);
      for (let i = 0; i < N(); i++){ if (dn()[i]) continue; const cx = i % D.W*10, cy = Math.floor(i/D.W)*10, x = X0 + cx*s, y = Y0 + cy*s, S = 10*s, t = T[i];
        if (x > W || y > H || x + S < 0 || y + S < 0) continue;
        const on = t && t.o && fresh(t), hp = on ? helpers(t).length : 0; g.strokeStyle = t && t.o === me && on ? "#ffd43b" : t && t.h && on ? "#f562a8" : "#4a3f95"; g.lineWidth = on && (t.o === me || t.h) ? 3 : 1; g.strokeRect(x + 1.5, y + 1.5, S - 3, S - 3);
        if (S < 46){ if (t && t.h && on){ g.fillStyle = "#f562a8"; g.fillRect(x + 2, y + 2, S*.34, S*.34); } else if (on){ g.fillStyle = t.o === me ? "#ffd43b" : "#5cc0f5"; g.fillRect(x + S*.1, y + S*.76, S*.8*Math.max(.12, prog(t, i)), S*.13); } continue; }
        const f = Math.max(9, Math.min(20, S*.19)); g.font = `${f}px "Jua",sans-serif`; g.textBaseline = "middle"; g.textAlign = "left"; const tag = (tx, X1, Y1, bg, co, al) => { const tw = g.measureText(tx).width + f*.6; const xx = al ? X1 - tw : X1; g.fillStyle = bg; g.fillRect(xx, Y1, tw, f*1.35); g.fillStyle = co; g.fillText(tx, xx + f*.3, Y1 + f*.72); };
        if (on){ const nm = short(t.o); tag(nm.length > 5 ? nm.slice(0, 5) : nm, x + s*.5, y + S - f*1.9, t.o === me ? "#ffd43b" : "rgba(15,11,38,.85)", t.o === me ? "#33260a" : "#fff"); if (hp) tag(`+${hp}`, x + S - s*.5, y + s*.5, "#5cc0f5", "#0b1030", 1); if (t.h) tag("도와줘!", x + s*.5, y + s*.5, "#f562a8", "#fff"); }
        else if (S > 56) { const tx = t && prog(t, i) > 0 ? (nono() ? "이어 풀기" : "이어 칠하기") : "빈 조각"; if (!nono()){ const tw = g.measureText(tx).width + f*.8; g.fillStyle = "rgba(15,11,38,.72)"; g.fillRect(x + S/2 - tw/2, y + S/2 - f*.8, tw, f*1.5); } g.textAlign = "center"; g.fillStyle = nono() ? "#7c70c4" : "#d8d0ff"; g.fillText(tx, x + S/2, y + S/2); }
        if (t && prog(t, i) > 0){ g.fillStyle = "#0f0b26"; g.fillRect(x + s*.5, y + S - f*.42, S - s, f*.28); g.fillStyle = "#5cc0f5"; g.fillRect(x + s*.5, y + S - f*.42, (S - s)*prog(t, i), f*.28); } }
      const dk = (i, x, y, al) => { g.globalAlpha = al; g.drawImage(img("s" + i, () => X.paint(document.createElement("canvas"), X.lib(i, 10), 10, 10, 1)), ox + x*s, oy + y*s, 10*s, 10*s); g.globalAlpha = 1; };
      Object.values(D.sk || {}).forEach(k => k && k.i !== undefined && X.LIB[k.i] && dk(k.i, k.x, k.y, 1));
      if (stick !== null){ g.strokeStyle = "#ffd43b"; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(ox + 1, oy + 1, (w + 2*M)*s - 2, (h + 2*M)*s - 2); g.setLineDash([]); if (spos) dk(stick, clampN(spos.x - 5, 0, w + M), clampN(spos.y - 5, 0, h + M), .75); } }
    function side(){ const n = nd(), A = N(), my = myTile(), open = D.st === "open", left = solved(me) - stk(me), top = Object.entries(Object.values(dn()).reduce((a, s) => (a[s] = (a[s] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 5), H = Object.entries(T).filter(([i, t]) => t.h && !dn()[i] && fresh(t)), busy = Object.entries(T).filter(([i, t]) => t.o && fresh(t) && !dn()[i]);
      const log = Object.entries(D.dt || {}).filter(([i]) => dn()[i]).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const html = `<div class="pz-inf"><b>${esc(D.n)}</b><br>완성한 조각 <b>${n}</b> / ${A}</div><div class="pz-bar" style="flex:none;width:100%"><i style="width:${n/A*100}%"></i></div>
        ${D.pz && open ? `<div class="pz-inf" style="color:#ffe066">⏸ 잠깐 멈췄어요. 선생님 말씀을 들어요!</div>` : ""}
        ${open && n < A ? `<button class="pz-b p" data-a="${my >= 0 ? "mytile" : "any"}">${my >= 0 ? nono() ? "▶ 내 조각 이어 풀기" : "▶ 내 조각 이어 칠하기" : "🧩 아무 조각이나 받기"}</button>` : ""}
        ${left > 0 ? `<button class="pz-b g" data-a="stick">🌟 스티커 붙이기 (${left})</button>` : ""}
        ${H.length ? `<div class="pz-inf"><b style="color:#ffadd2">도와줘!</b>${H.map(([i, t]) => `<br>${esc(short(t.o))}${helpers(t).length ? " · 도움 받는 중" : ""}`).join("")}</div>` : ""}
        ${alone ? "" : `<div class="pz-inf">지금 푸는 친구 ${busy.length}명 · 함께한 친구 ${people().size}명</div>`}
        ${!alone && top.length ? `<div class="pz-inf"><b>조각을 많이 푼 친구</b>${top.map(([s, n]) => `<br>${esc(short(s))} · ${n}조각`).join("")}</div>` : ""}
        ${N() > 48 ? `<div class="pz-inf">🔍 바퀴를 굴리거나 두 손가락으로 벌리면 크게, 끌면 옮겨져요</div>` : ""}
        ${!alone && log.length ? `<div class="pz-inf"><b>기록</b>${log.map(([i, t]) => `<br>${esc(short(dn()[i]))} · 조각 완성`).join("")}</div>` : ""}
        ${mine(D) && open && !alone ? `<div class="two"><button class="pz-b" data-a="pz">${D.pz ? "▶ 다시 시작" : "⏸ 잠깐 멈추기"}</button><button class="pz-b" data-a="end">🏁 여기서 끝내기</button></div>` : ""}
        ${mine(D) && open ? `<button class="pz-b" data-a="md">${nono() ? "🎨 번호 색칠로 바꾸기" : "🧩 숫자 힌트로 바꾸기"}</button>` : ""}
        <div class="two"><button class="pz-b" data-a="rpng">💾 저장</button>${mine(D) ? `<button class="pz-b" data-a="rdel">🗑 지우기</button>` : ""}</div><button class="pz-b" data-go="coop">← 목록으로</button>`;
      const el = q("#rmS"); if (el && el._h !== html){ el._h = html; el.innerHTML = stick !== null ? `<div class="pz-inf"><b>스티커 붙이기</b><br>그림 둘레의 빈자리를 톡 눌러요</div><button class="pz-b" data-a="nostick">그만 붙이기</button>` : html; } }
    function paint(){ base = null; if (tab !== null || !D || dead || cur !== "room") return; side(); G && G.draw(); }
    room.act = async (a, b) => { if (!D) return;
      if (a === "any"){ const F = [...Array(N()).keys()].filter(i => !dn()[i] && !(T[i] && T[i].o && fresh(T[i]))); if (!F.length) return toast("빈 조각이 없어요. 친구 조각을 눌러 같이 풀어 봐요!"); const w = F.filter(i => T[i] && T[i].c || [i % D.W ? i - 1 : -1, (i + 1) % D.W ? i + 1 : -1, i - D.W, i + D.W].some(k => dn()[k])); claim((w.length ? w : F)[Math.floor(Math.random()*(w.length || F.length))]); }
      else if (a === "mytile") claim(myTile()); else if (a === "stick") pickSt(); else if (a === "nostick"){ stick = null; q("#rmS")._h = ""; paint(); }
      else if (a === "md"){ const to = nono() ? "" : "n"; PXUI.ask(root, to ? "숫자 힌트를 보고 푸는 노노그램으로 바꿀까요? 지금까지 칠한 칸은 그대로 남아요." : "칸마다 색과 번호가 보이는 색칠하기로 바꿀까요? 지금까지 푼 칸은 그대로 남아요.", () => PXDB.put(P, {md: to}).catch(() => toast("⚠️ 바꾸지 못했어요")), "바꾸기"); }
      else if (a === "pz") PXDB.put(P, {pz: D.pz ? 0 : 1}); else if (a === "end") PXUI.ask(root, "여기서 끝낼까요? 지금까지 완성한 모습으로 남아요.", () => PXDB.put(P, {st: "end"}), "끝내기");
      else if (a === "rdel") PXUI.ask(root, "이 큰 그림을 지울까요? 되돌릴 수 없어요.", async () => { clear(); try { const L = await PXDB.list(P + "/t"); await PXDB.del(P); L.forEach(x => PXDB.del(`${P}/t/${x.id}`).catch(() => {})); } catch(e){ toast("⚠️ 지우지 못했어요"); } go("coop"); }, "지우기");
      else if (a === "rpng"){ const w = D.W*10 + 2*M, h = D.H*10 + 2*M, o = new Uint8Array(w*h).fill(X.COL.indexOf("#232c56")); X.put(o, w, h, roomPic(D), D.W*10, D.H*10, M, M); Object.values(D.sk || {}).forEach(k => k && X.put(o, w, h, X.lib(k.i, 10), 10, 10, k.x, k.y)); X.png(o, w, h, D.n); }
      else if (solveR.act) solveR.act(a, b); };
    function tap(i){ const t = T[i], d = dn()[i]; if (d){ const hb = Object.keys((D.hb || {})[i] || {}).filter(s => s !== d); return toast(`${short(d)}${hb.length ? `, ${hb.map(short).join(", ")}` : ""} 친구가 완성한 조각이에요`); } if (D.st !== "open") return; if (D.pz && !isT(ARC.me)) return toast("⏸ 지금은 잠깐 멈췄어요"); if (!t || !t.o || !fresh(t) || t.o === me) return claim(i);
      PXUI.box(root, `<h3>${esc(short(t.o))} 친구의 조각</h3><p class="pz-hint">${t.h ? "도움을 기다리고 있어요! " : ""}${Math.round(prog(t, i)*100)}% 풀었어요.</p><div class="pz-row" style="margin:0"><button class="pz-b p" data-j>🤝 같이 풀기</button><button class="pz-b" data-x>그냥 보기</button></div>`, {on: (e, b) => { if (e.target.closest("[data-j]")){ b.close(); join(i); } }}); }
    async function claim(i){ if (D.pz && !isT(ARC.me)) return toast("⏸ 지금은 잠깐 멈췄어요"); const my = myTile(); if (my >= 0 && my !== i) { toast("먼저 맡은 내 조각부터 풀어요!"); return solveR(my); }
      try { await PXDB.tx(`${P}/t/${i}`, t => { if (t && t.o && t.o !== me && fresh(t)) throw new Error("take"); return {o: me, on: 1, at: CLOCK.now()}; }); solveR(i); } catch(e){ if (e.message === "take") toast("앗, 방금 다른 친구가 맡았어요!"); else { console.error(e); toast("⚠️ 조각을 받지 못했어요. 다시 눌러 주세요"); } } }
    async function join(i){ try { await PXDB.put(`${P}/t/${i}`, {hp: {[me]: CLOCK.now()}}); solveR(i, true); } catch(e){ toast("⚠️ 들어가지 못했어요. 다시 눌러 주세요"); } }
    function pickSt(){ let c = 9; const html = () => `<div class="pz-row">${X.CATS.map((x, k) => `<button class="pz-b${k === c ? " p" : ""}" style="padding:6px 9px;min-height:34px;font-size:14px" data-c="${k}">${x.n}</button>`).join("")}</div><div class="pz-cards">${X.CATS[c].it.map(i => `<button class="pz-c" data-s="${i}"><canvas data-px="${i}/10"></canvas></button>`).join("")}</div>`;
      const d = PXUI.box(root, `<h3>🌟 어떤 스티커를 붙일까요?</h3><div id="stB">${html()}</div>`, {w: 1, on: (e, d) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.c){ c = +b.dataset.c; d.querySelector("#stB").innerHTML = html(); X.thumbs(d, pics); } else if (b.dataset.s){ stick = +b.dataset.s; d.close(); q("#rmS")._h = ""; paint(); toast("그림 둘레의 빈자리를 눌러 붙여요"); } }}); X.thumbs(d, pics); }
    function place(c){ const w = D.W*10, h = D.H*10, x = clampN(c.x - 5, 0, w + M), y = clampN(c.y - 5, 0, h + M); if (x > M - 8 && x < w + M - 2 && y > M - 8 && y < h + M - 2) return toast("그림 바깥 둘레에만 붙일 수 있어요");
      if (Object.values(D.sk || {}).some(s => s && Math.abs(s.x - x) < 7 && Math.abs(s.y - y) < 7)) return toast("다른 스티커와 겹쳐요. 옆자리에 붙여 봐요"); const i = stick; stick = null; q("#rmS")._h = ""; SFX.item(); PXDB.put(P, {sk: {[me + "_" + rid(5)]: {i, x, y, by: me}}}).catch(() => toast("⚠️ 붙이지 못했어요")); paint(); }
    function stInfo(k){ const s = D.sk[k]; if (s.by === me || mine(D)) PXUI.ask(root, `${esc(short(s.by))}의 ${esc((X.LIB[s.i] || {}).n || "")} 스티커를 뗄까요?`, () => PXDB.put(P, {sk: {[k]: null}}), "떼기"); else toast(`${short(s.by)} 친구가 붙인 스티커예요`); }
    function party(){ SFX.rec(); PXUI.box(root, `${NG.conf(110)}<h3>🎉 큰 그림 완성!</h3><canvas class="hero" style="width:min(100%,460px)"></canvas><p class="pz-hint" style="text-align:center">함께한 친구: ${[...people()].map(s => esc(short(s))).join(", ")}</p><div class="pz-row" style="justify-content:center;margin:0"><button class="pz-b p" data-x>좋아요!</button></div>`, {w: 1}); X.paint(q("canvas.hero"), pic, D.W*10, D.H*10, D.W > 12 ? 4 : 8); }

    /* ---- 조각 하나 풀기 (help: 친구 조각 같이 풀기) ---- */
    function solveR(i, help){
      const t0 = T[i] || {}, st = new Uint8Array(100), pend = new Map(), sent = new Map(), tp = `${P}/t/${i}`; let t = t0, done = false, want = !!t0.h, last = Date.now(), paused = !!D.pz; const isN = nono(), tm = tileOf(msk, D.W, i);
      const load = c => { let ch = false; for (const k in c || {}){ if (pend.has(+k)) continue; if (sent.has(+k)){ if (sent.get(+k) === c[k]) sent.delete(+k); else continue; } const v = isN && c[k] === 3 ? (tm[k] ? 1 : 2) : c[k]; if (st[k] !== v){ st[k] = v; ch = true; } } return ch; };
      load(t0.c); keep(); clear(); cur = "tile"; tab = i;
      const push = async final => { if (!pend.size && !final) return; const c = Object.fromEntries(pend); pend.forEach((v, k) => sent.set(k, v)); pend.clear(); last = Date.now(); const o = {c, at: CLOCK.now()}; if (help) o.hp = {[me]: CLOCK.now()}; if (!Object.keys(c).length) delete o.c; try { await PXDB.put(tp, o); } catch(e){ console.warn(e); for (const k in c) if (!pend.has(+k)) pend.set(+k, c[k]); } setTimeout(() => sent.clear(), 4000); };
      const B = (isN ? board : cboard)({m: tm, pic: tileOf(pic, D.W, i), w: 10, h: 10, st,
        inf: () => { const hs = helpers(t), o = t.o || me; return `<b>${help ? `${esc(short(o))} 돕기` : "내 조각"}</b> ${hs.length ? `<br>같이 푸는 친구: ${hs.map(s => esc(short(s))).join(", ")}` : ""}${paused ? `<br><span style="color:#ffe066">⏸ 잠깐 멈췄어요</span>` : ""}`; },
        side: `${help || alone ? "" : `<button class="pz-b r" data-a="help">${want ? "🙋 도움 그만 받기" : "🙋 도와줘!"}</button>`}<button class="pz-b" data-a="back">🗺️ 큰 그림 보기</button>${help ? "" : `<button class="pz-b" data-a="drop">✋ 조각 내려놓기</button>`}`,
        chg: L => { L.forEach(k => pend.set(k, st[k])); }, done: () => { done = true; win(); }});
      room.pick = isN ? null : B.pick; room.B = B;
      flush = () => { if (!done && pend.size) push(); };
      const pz = document.createElement("div"); pz.className = "pz-ov"; pz.innerHTML = `<div class="pz-box" style="text-align:center"><h3 style="padding:0;font-size:30px">⏸ 잠깐 멈춤</h3><p class="pz-hint" style="font-size:17px">선생님을 봐요. 다시 시작하면 이어서 풀 수 있어요.</p></div>`; pz.hidden = !paused || isT(ARC.me); root.appendChild(pz);
      timers.push(setInterval(() => { if (done || dead) return; if (pend.size && Date.now() - last > (helpers(t).length || help ? 2000 : 5000)) push(); else if (Date.now() - last > 4*60000) push(true); }, 500));
      offs.push(PXDB.watchDoc(tp, d => { if (!d || done || tab !== i) return; t = T[i] = d; if (load(d.c)){ B.refresh(); B.test(); } else B.info(); if (!help && d.o !== me){ toast("다른 친구가 이 조각을 이어받았어요"); big(); } }));
      offs.push(PXDB.watchDoc(P, d => { if (!d){ return go("coop"); } D = d; paused = !!d.pz; pz.hidden = !paused || isT(ARC.me); B.info(); if (nono() !== isN && !done){ toast(isN ? "🎨 번호 색칠로 바뀌었어요!" : "🧩 숫자 힌트로 바뀌었어요!"); big(); } else if (d.st !== "open" && !done){ toast("큰 그림 놀이가 끝났어요"); big(); } else if (dn()[i] && !done){ toast("이 조각이 완성됐어요!"); big(); } }));
      solveR.act = (a, b) => { if (a === "back") big(); else if (a === "help"){ want = !want; b.textContent = want ? "🙋 도움 그만 받기" : "🙋 도와줘!"; PXDB.put(tp, {h: want ? 1 : 0}); if (want) toast("큰 그림 화면에 '도와줘!'가 나타났어요"); } else if (a === "drop") PXUI.ask(root, "이 조각을 내려놓을까요? 푼 만큼은 남아서 다른 친구가 이어서 풀어요.", async () => { await push(); await PXDB.put(tp, {o: null, h: 0}); big(); }, "내려놓기"); else if (a === "undo") B.undo(); else if (a === "hint") B.hint(); else if (a === "chk") B.check(); else if (a === "auto") B.auto(b); };
      function win(){ const o = t.o || me, hs = {}; helpers(t).concat(help ? [me] : []).forEach(s => { if (s !== o) hs[s] = 1; }); const c = Object.fromEntries(pend); pend.clear();
        Promise.all([PXDB.put(tp, {c, d: 1, on: 0, h: 0, dat: CLOCK.now(), at: CLOCK.now()}), PXDB.put(P, Object.assign({dn: {[i]: o}, dt: {[i]: CLOCK.now()}}, Object.keys(hs).length ? {hb: {[i]: hs}} : {}))]).catch(e => { console.error(e); toast("⚠️ 완성을 올리지 못했어요. 인터넷을 확인해 주세요"); });
        (D.dn = Object.assign({}, D.dn))[i] = o; const g = isN ? PXUI.rec("nn", me, help ? 3 : 5, help ? 6 : 10) : PXUI.rec("nn", me, help ? 1 : 2, (help ? 1 : 2) + Math.min(5, B.colors)); setTimeout(() => { if (dead || tab !== i) return; toast(`🧩 조각 완성! 🪙 +${g} · 🌟 스티커 한 장을 받았어요`); big(); }, 1500); }
    }
    solveR.act = null;
  }

  function click(e){
    const b = e.target.closest("button"); if (!b || !root.contains(b)) return; const v = b.dataset; if (b.closest(".pz-ov") && !v.pat) return;
    if (v.pn) return cur === "tile" && room.pick && room.pick(+v.pn); if (v.go) return go(v.go); if (v.md) return G && G.mode && G.mode(+v.md);
    if (v.cat !== undefined){ cat = +v.cat; return go("lib"); } if (v.pic) return solo({kind: "lib", cat: 1, n: size, i: +v.pic}); if (v.rnd) return solo({kind: "lib", n: +v.rnd, i: rndOf(+v.rnd)}); if (v.pat) return pat(+v.pat);
    if (v.day){ const d = daily()[+v.day]; return solo({kind: "day", n: d.n, i: d.i}); } if (v.fr) return solo({kind: "fr", n: fr.L[+v.fr].q, d: fr.L[+v.fr]}); if (v.room) return go("room", v.room);
    const a = v.a; if (!a) return; if (a === "mkroom") return mkRoom(); if (a === "mksolo") return mkRoom(true); if (a === "make"){ NG.opt.x = 1; PXUI.next = {q: 10}; return ARC.play("px"); }
    if (a === "resume"){ const s = PXUI.store(saveK()); if (!s) return; if (s.kind === "fr") return PXDB.get("pix/" + s.did).then(d => { if (!d) return toast("친구가 이 문제를 지웠어요"), PXUI.store(saveK(), null), go("home"); solo(Object.assign(s, {d: Object.assign({id: s.did}, d)})); }); return solo(s); }
    if (cur === "room" || cur === "tile") return room.act(a, b);
    if (a === "undo") solo.B.undo(); else if (a === "hint") solo.hint(); else if (a === "chk") solo.B.check(); else if (a === "auto") solo.B.auto(b); else if (a === "reset") solo.reset();
  }
  return { dom: true, init(){ PXUI.css(); const d = $("#ngDom"); d.style.cssText = "position:absolute;inset:0"; d.innerHTML = `<div class="pz"></div>`; root = d.firstChild; root.addEventListener("pointerdown", e => { e.stopPropagation(); try { getAC(); } catch(_){} }); root.addEventListener("click", click); go(NG.opt.view || "home", NG.opt.arg); },
    fit(){ G && G.fit(); }, key(c, d){ return d && onKey && !root.querySelector(".pz-ov:not([hidden])") ? onKey(c) : false; }, hud(){ return ""; }, destroy(){ if (root) clear(); dead = true; },
    dbg: {go, solo: p => solo(p), B: () => cur === "tile" ? room.B : solo.B, G: () => G, cur: () => cur, room: () => room} };
};
