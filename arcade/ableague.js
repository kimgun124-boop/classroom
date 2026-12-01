/* =====================================================================
   🏆 동물 프로야구 리그전 (2026.11.30)
   - 내 팀 + 우리 반 친구 5팀(친구가 만든 카드 팀 그대로 · 🤖 컴퓨터가 조종)이 한 시즌을 치러요
   - 정규 시즌 5경기(모두와 한 번씩) → 상위 4팀 준결승 → 결승
   - 다른 팀끼리 경기는 내 경기가 끝날 때 결과가 나와요(팀 전력으로 계산)
   - 리그 3단계: 🌱 루키 · ⚾ 프로 · 👑 레전드 (어려울수록 상대 선수가 강화되고 컴퓨터가 똑똑해져요 · 상도 커요)
   - 우승하면: 🪙 코인 + ⭐ 리그 포인트 → 🧢 투수 꾸미기(3D): 유니폼·무늬·모자·안경·목걸이·글러브·오라·공 꼬리
     · 꾸민 모습은 경기에서 내 투수에게 그대로 나와요 (친구 기기에서도) · 🏆 우승 전용 아이템도 있어요
   - 리그 포인트: 이길 때마다 +3 · 준결승 +3 · 준우승 +8 · 우승 +20 (레전드일수록 더) → 👑 명예의 전당
   - 경기 중에 나가면 기권패 (시작 전에 알려 줘요)
   - 저장: 학생 지갑의 abl 칸 (Store.putFields)
   ===================================================================== */
const ABL = (() => {
  const LV = [
    {n: "루키 리그", e: "🌱", ai: 0, bump: 0, coin: 300, rmax: 1, c: "#69db7c", pt: 1, d: "처음 하는 친구 · 상대 컴퓨터가 순해요"},
    {n: "프로 리그", e: "⚾", ai: 1, bump: 1, coin: 500, rmax: 2, c: "#4dabf7", pt: 1.5, d: "상대 선수 +1 강화 · 컴퓨터가 보통"},
    {n: "레전드 리그", e: "👑", ai: 2, bump: 3, coin: 800, rmax: 3, c: "#ffd43b", pt: 2, d: "상대 선수 +3 강화 · 컴퓨터가 아주 똑똑해요"}];
  const RN = ["일반", "고급", "희귀", "전설"];
  const COLS = ["#1c7ed6", "#e03131", "#2f9e44", "#f08c00", "#7048e8", "#212529", "#d6336c", "#0c8599"];
  const CPU = [["🦖", "공룡 랜드"], ["🐉", "드래곤 시티"], ["🦅", "독수리 산맥"], ["🐳", "고래 바다"], ["🦁", "사바나 킹즈"], ["🐼", "대나무 숲"]];
  const ROUNDS = 5;
  /* 🧢 투수 꾸미기 아이템: [값, 이름, 이모지, 가격(⭐ 포인트) 또는 {ch: 우승 횟수}] */
  const SHOP = [
    {k: "jc", n: "👕 유니폼 색", it: [["", "팀 색", "🎨", 0], ...COLS.map((c, i) => [c, ["파랑", "빨강", "초록", "주황", "보라", "검정", "분홍", "청록"][i], "", 0])]},
    {k: "js", n: "🎽 무늬", it: [["basic", "기본", "👕", 0], ["pin", "줄무늬", "📏", 6], ["star", "별무늬", "⭐", 10], ["flame", "불꽃 무늬", "🔥", 15], ["galaxy", "우주", "🌌", 25], ["gold", "황금 유니폼", "🥇", {ch: 1}]]},
    {k: "cap", n: "🧢 머리", it: [["cap", "야구 모자", "🧢", 0], ["band", "머리띠", "🎀", 5], ["helmet", "반짝 헬멧", "⛑️", 10], ["crown", "황금 왕관", "👑", {ch: 2}]]},
    {k: "eye", n: "🕶️ 눈", it: [["", "없음", "👀", 0], ["sun", "선글라스", "🕶️", 6], ["heart", "하트 안경", "💗", 8], ["goggle", "고글", "🥽", 12]]},
    {k: "neck", n: "📿 목", it: [["", "없음", "➖", 0], ["scarf", "목도리", "🧣", 6], ["chain", "금목걸이", "📿", 15], ["medal", "우승 메달", "🏅", {ch: 1}]]},
    {k: "gl", n: "🧤 글러브", it: [["", "갈색", "🟤", 0], ["black", "검정", "⚫", 4], ["red", "빨강", "🔴", 4], ["white", "하양", "⚪", 4], ["gold", "황금 글러브", "🌟", {ch: 1}]]},
    {k: "fx", n: "✨ 오라", it: [["", "없음", "➖", 0], ["spark", "반짝반짝", "✨", 15], ["fire", "불꽃 오라", "🔥", 25], ["bolt", "번개 오라", "⚡", 25], ["rainbow", "무지개 오라", "🌈", {ch: 3}]]},
    {k: "tr", n: "☄️ 공 꼬리", it: [["", "기본", "⚪", 0], ["ice", "얼음 꼬리", "❄️", 10], ["fire", "불꽃 꼬리", "☄️", 12], ["rainbow", "무지개 꼬리", "🌈", {ch: 2}]]}];
  const itemOf = (k, v) => { const c = SHOP.find(x => x.k === k); return c && c.it.find(x => x[0] === v); };
  const ptLeft = q => q.pt - (q.sp || 0);
  const ownIt = (q, k, v) => { const it = itemOf(k, v); if (!it) return false; const p = it[3]; return !p || (typeof p === "object" ? q.ch >= p.ch : !!q.own[k + ":" + v]); };
  /* 경기에 쓰는 내 투수 모습 (산 것만) */
  function lookOf(sid){ const q = of(sid), L = q.look || {}, o = {}; let any = 0;
    SHOP.forEach(c => { const v = L[c.k]; if (v && ownIt(q, c.k, v) && !(c.k === "js" && v === "basic") && !(c.k === "cap" && v === "cap")){ o[c.k] = v; any = 1; } });
    return any ? o : null; }
  const me = () => ARC.me, mySid = () => sidOf(ARC.me);
  /* 🛠️ (2026.12.01) 서버(Firestore)는 '배열 안의 배열'을 저장하지 못해요 — 시즌 대진표(R)가 바로 그 모양이라 저장이 늘 거절되고,
     거절되면 서버의 옛 자료로 되돌아가 시즌이 사라져서 '경기 시작'이 안 됐어요. 그래서 시즌·기록은 글자(JSON)로 바꿔 저장하고, 읽을 땐 둘 다 받아요 */
  const unj = v => { if (typeof v !== "string") return v; try { return JSON.parse(v); } catch(e){ return null; } };
  const of = sid => { const q = JSON.parse(JSON.stringify(walletOf(sid).abl || {})); q.s = unj(q.s) || undefined; q.hist = unj(q.hist); q.ch = q.ch || 0; q.pt = q.pt || 0; q.av = q.av || {}; q.tk = q.tk || []; q.own = q.own || {}; q.sp = q.sp || 0; q.hist = q.hist || []; return q; };
  const save = (sid, q) => { const o = Object.assign({}, q); o.s = q.s ? JSON.stringify(q.s) : null; o.hist = JSON.stringify(q.hist || []); return Store.putFields(sid, {abl: o}); };

  /* 6팀이 한 번씩 만나는 대진 (0번 = 나, 늘 첫 칸) */
  function rr(n){ const a = [...Array(n).keys()], R = []; for (let r = 0; r < n - 1; r++){ const P = []; for (let i = 0; i < n/2; i++) P.push([a[i], a[n - 1 - i]]); R.push(P); a.splice(1, 0, a.pop()); } return R; }

  /* 팀 i의 카드 묶음 (상대는 리그 단계만큼 강화) */
  function teamQ(s, i){
    const t = s.T[i]; let q;
    if (t.k === "me") return ABC.of(mySid());
    // 🤖 빈자리 컴퓨터 팀은 반 친구 팀 정도로 (너무 세지 않게)
    if (t.k === "kid") q = ABC.of(sidOf(t.no)); else q = ABC.cpuTeam([0, t.seed % 2, 1 + t.seed % 2][s.lv], t.seed);
    const L = ABC.team(q), b = t.k === "kid" ? LV[s.lv].bump : [0, 0, 1][s.lv]; q = {c: Object.assign({}, q.c), l: Object.assign({}, L)};
    Object.values(L).forEach(id => { if (ABC.BY[id] && ABC.BY[id].r >= 0) q.c[id] = Math.min(6, Math.max(1, q.c[id] || 1) + b); });
    return q;
  }
  const powerOf = q => { const L = ABC.team(q); return ABC.power(ABC.teamCards(L, q)); };
  const nameOf = (s, i) => { const t = s.T[i]; return t.k === "me" ? `${who(me())} (나)` : t.k === "kid" ? `${who(t.no)} 팀` : `${t.e} ${t.nm}`; };
  const aceOf = (s, i) => { const q = teamQ(s, i), L = ABC.team(q); return ABC.BY[L.P] || ABC.ST.P; };
  const pic = c => (ABC.pic ? ABC.pic(c) : `<span class="abc-e">${c.e}</span>`);

  /* 순위표 */
  function table(s){
    const R = s.T.map((t, i) => ({i, w: 0, l: 0, rs: 0, ra: 0}));
    for (let r = 0; r < ROUNDS; r++) s.R[r].forEach(([a, b], k) => { const x = s.res[`r${r}-${k}`]; if (!x) return;
      R[a].rs += x[0]; R[a].ra += x[1]; R[b].rs += x[1]; R[b].ra += x[0]; if (x[2]){ R[a].w++; R[b].l++; } else { R[b].w++; R[a].l++; } });
    return R.sort((p, q) => q.w - p.w || (q.rs - q.ra) - (p.rs - p.ra) || q.rs - p.rs || p.i - q.i);
  }
  /* 컴퓨터끼리 경기: 전력 차이로 이길 확률 */
  function sim(s, a, b){
    const pa = s.P[a], pb = s.P[b], p = 1/(1 + Math.exp(-(pa - pb)/4)), aw = Math.random() < p;
    const lo = Math.floor(Math.random()*4), hi = lo + 1 + Math.floor(Math.random()*4);
    return aw ? [hi, lo, 1] : [lo, hi, 0];
  }
  /* 지금 내 경기: [상대, 결과 칸 이름, 단계 이름] */
  function myMatch(s){
    if (s.ph === "reg") return {o: s.R[s.rd][0][1], key: `r${s.rd}-0`, st: `정규 시즌 ${s.rd + 1}라운드`};
    if (s.ph === "semi"){ const P = s.semi.find(p => p.includes(0)); return P ? {o: P[0] === 0 ? P[1] : P[0], key: `s${s.semi.indexOf(P)}`, st: "🔥 준결승"} : null; }
    if (s.ph === "final" && s.fin.includes(0)) return {o: s.fin[0] === 0 ? s.fin[1] : s.fin[0], key: "f", st: "🏆 결승전"};
    return null;
  }
  /* 내 경기 결과를 넣고 다음 단계로 */
  function advance(s, mine){
    const m = myMatch(s); s.res[m.key] = mine;
    const win = pair => { const x = s.res[pair.k]; return x[2] ? pair.p[0] : pair.p[1]; };
    if (s.ph === "reg"){
      s.R[s.rd].forEach(([a, b], k) => { if (k) s.res[`r${s.rd}-${k}`] = sim(s, a, b); });
      s.rd++;
      if (s.rd < ROUNDS) return;
      const T = table(s).map(x => x.i); s.seed = T;
      s.semi = [[T[0], T[3]], [T[1], T[2]]];
      if (!T.slice(0, 4).includes(0)){ s.semi.forEach((p, k) => s.res[`s${k}`] = sim(s, p[0], p[1])); finalSim(s); s.place = T.indexOf(0) + 1; return done(s); }
      s.ph = "semi"; return;
    }
    if (s.ph === "semi"){
      s.semi.forEach((p, k) => { if (!s.res[`s${k}`]) s.res[`s${k}`] = sim(s, p[0], p[1]); });
      const W = s.semi.map((p, k) => win({k: `s${k}`, p}));
      s.fin = [W[0], W[1]];
      if (!s.fin.includes(0)){ finalSim(s); s.place = 3; return done(s); }
      if (s.fin[1] === 0) s.fin.reverse();
      s.ph = "final"; return;
    }
    if (s.ph === "final"){ s.champ = mine[2] ? 0 : s.fin[1]; s.place = mine[2] ? 1 : 2; return done(s); }
  }
  function finalSim(s){ if (!s.fin){ const W = s.semi.map((p, k) => s.res[`s${k}`][2] ? p[0] : p[1]); s.fin = W; } s.res.f = sim(s, s.fin[0], s.fin[1]); s.champ = s.res.f[2] ? s.fin[0] : s.fin[1]; }
  /* 시즌 끝: 상 주기 (한 번만) */
  function done(s){
    s.ph = "done"; const L = LV[s.lv], place = s.place;
    s.rw = {pt: Math.round(({1: 20, 2: 8, 3: 3}[place] || 0)*L.pt), coin: place === 1 ? L.coin : place === 2 ? Math.round(L.coin/3) : place === 3 ? 60 : 30};
  }
  function payout(sid, q){
    const s = q.s; if (!s || s.ph !== "done" || s.paid) return; s.paid = 1;
    q.pt += s.rw.pt; if (s.place === 1) q.ch++;
    if (!q.best || s.place < q.best) q.best = s.place;
    q.hist.unshift({d: Date.now(), lv: s.lv, pl: s.place}); q.hist = q.hist.slice(0, 12);
    const c = s.rw.coin; Store.kidTx(sid, w => { w.coins = (w.coins || 0) + c; w.total = (w.total || 0) + c; return w; });
  }

  /* ---------- 새 시즌 ---------- */
  function newSeason(lv){
    const sid = mySid(), q = of(sid), mates = roster().filter(x => !x.t && x.no != me()).map(x => x.no);
    for (let i = mates.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [mates[i], mates[j]] = [mates[j], mates[i]]; }
    // 카드를 모은 친구 팀을 먼저 골라요
    mates.sort((a, b) => ((walletOf(sidOf(b)).abb || {}).n ? 1 : 0) - ((walletOf(sidOf(a)).abb || {}).n ? 1 : 0));
    const T = [{k: "me"}]; mates.slice(0, 5).forEach(no => T.push({k: "kid", no}));
    let ci = Math.floor(Math.random()*CPU.length); while (T.length < 6){ const [e, nm] = CPU[ci++ % CPU.length]; T.push({k: "cpu", e, nm, seed: Math.floor(Math.random()*1e6)}); }
    const s = {id: Date.now(), lv, T, R: rr(6), res: {}, rd: 0, ph: "reg"};
    s.P = T.map((t, i) => powerOf(teamQ(s, i)));
    q.s = s; save(sid, q); return q;
  }

  /* ---------- ▶ 경기 시작 ---------- */
  /* (2026.11.30) 경기를 먼저 연 다음에 '경기 중' 표시를 저장해요 — 예전엔 표시부터 저장해서, 경기가 열리지 못하면 다음에 리그를 열 때 기권패가 될 수 있었어요.
     못 열면 까닭을 화면에 보여 줘요 (선생님께 알려 주면 바로 고칠 수 있게) */
  function play(){
    const sid = mySid(), q = of(sid), s = q.s;
    if (!s){ toast("⚠️ 리그 시즌을 찾지 못했어요. 리그 창을 닫았다가 다시 열어 주세요"); return; }
    const m = myMatch(s); if (!m){ toast("⚠️ 지금 치를 리그 경기가 없어요"); return; }
    try {
      const oq = teamQ(s, m.o), t = s.T[m.o], oSid = t.k === "kid" ? sidOf(t.no) : sid;
      UI.close(true); ARC.game = "ab";
      try { ARC.enter(); } catch(e){ console.warn("[리그] enter", e); }
      try { ARC.prep(); } catch(e){ console.warn("[리그] prep", e); }
      NG.play("ab", [sid, oSid], {cpu: true, lv: LV[s.lv].ai, lg: {q: oq, nm: nameOf(s, m.o).replace(" 팀", ""), key: m.key, st: m.st}});
      if (NG.gid !== "ab" || !NG.cur) throw new Error("경기 화면이 열리지 않았어요");
    } catch(e){
      console.error("[리그 경기 시작]", e); try { NG.stop && NG.stop(); $("#ng").hidden = true; document.body.classList.remove("arc-playing"); } catch(_){}
      ARC.busy = false; UI.open("lg"); toast(`⚠️ 리그 경기를 열지 못했어요 (${String(e && e.message || e).slice(0, 60)}) — 이 문구를 선생님께 알려 주세요`, 6000); return;
    }
    s.live = m.key; save(sid, q);
  }
  /* 경기가 끝나면 (NG.win에서 불러요) → 결과 창 HTML */
  const ptsWin = s => Math.round(3*LV[s.lv].pt);
  function finish(w){
    const sid = mySid(), q = of(sid), s = q.s, o = NG.opt.lg || {};
    let sc = [0, 0]; try { sc = NG.cur.dbg.S().sc.slice(); } catch(e){}
    if (!s || s.live !== o.key) return `<div class="ng-box"><h3>경기 끝!</h3><div class="arc-row"><button class="arc-btn p" data-lgo>🏆 리그로</button></div></div>`;
    const win = w === 0, m = myMatch(s), st = m.st, oppN = nameOf(s, m.o);
    delete s.live; advance(s, [sc[0], sc[1], win ? 1 : 0]);
    if (win){ Store.earn(sid, 40); q.pt += ptsWin(s); }
    payout(sid, q); save(sid, q);
    const next = s.ph === "done" ? (s.place === 1 ? "🏆 우승!!! 리그로 가서 상을 확인해요" : `시즌 끝! 최종 ${s.place}위`) : (() => { const n = myMatch(s); return n ? `다음 경기: ${n.st} vs ${nameOf(s, n.o)}` : ""; })();
    const champ = s.ph === "done" && s.place === 1;
    return `${win ? NG.conf(champ ? 160 : 70) : ""}<div class="ng-box"><span class="avb">${avHTMLof(sid)}</span>
      <h3>${champ ? "🏆 우승!!!" : win ? "🎉 승리!" : "😢 아쉬워요"}</h3><div class="sc">${st}</div>
      <div class="info"><div style="font-size:22px">나 <b>${sc[0]}</b> : <b>${sc[1]}</b> ${esc(oppN)}</div>${win ? `<div class="ng-coin">🪙 승리 보너스 · 리그 포인트 +${Math.round(3*LV[s.lv].pt)}</div>` : ""}
        <div style="margin-top:6px">${esc(next)}</div></div>
      <div class="arc-row"><button class="arc-btn p" data-lgo>🏆 리그로 가기</button><button class="arc-btn" data-ng="home">🏠 홈으로</button></div></div>`;
  }
  /* 경기 중에 나갔으면 기권패 */
  function forfeit(sid, q){
    const s = q.s; if (!s || !s.live) return false; if (window.NG && NG.cur && NG.opt && NG.opt.lg && !NG.ended) return false;
    const m = myMatch(s); if (!m || m.key !== s.live){ delete s.live; return false; }
    delete s.live; advance(s, [0, 5, 0]); payout(sid, q); save(sid, q); return true;
  }

  /* ---------- 🧢 동물 투수 아바타 (손들고 말해요 아바타 위에 그려요) ---------- */
  const EMO = "Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif";
  const mix = (h, k) => { const n = parseInt(h.slice(1), 16), f = c => Math.round(c*(1 - k)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  function avSVG(a, id){
    const c = window.ABC && ABC.BY[a.abp]; if (!c) return "";
    const col = a.abpC || "#1c7ed6", dk = mix(col, .35), num = (parseInt(c.id.replace(/\D/g, "") || "7") % 99) || 7, leg = c.r >= 3, epic = c.r >= 2;
    return `<defs><linearGradient id="${id}jy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="${dk}"/></linearGradient>
      <radialGradient id="${id}ha" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${leg ? "#fff3bf" : "#ffffff"}" stop-opacity="${leg ? .9 : .45}"/><stop offset="1" stop-color="${leg ? "#ffd43b" : "#ffffff"}" stop-opacity="0"/></radialGradient></defs>
      ${epic ? `<circle cx="50" cy="47" r="${leg ? 34 : 28}" fill="url(#${id}ha)"/>` : ""}
      <path d="M14,100 C14,82 28,72 50,72 C72,72 86,82 86,100 Z" fill="url(#${id}jy)"/>
      <path d="M50,74 L50,100" stroke="#fff" stroke-width="1.3" opacity=".75"/><path d="M41,72.5 L50,80 L59,72.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M17,90 C19,82 24,78 28,77" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/><path d="M83,90 C81,82 76,78 72,77" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/>
      <text x="66" y="94" font-size="12" font-weight="900" fill="#fff" text-anchor="middle" font-family="Jua,sans-serif" stroke="${dk}" stroke-width=".6">${num}</text>
      <g transform="translate(25 90) rotate(-15)"><ellipse rx="10" ry="11" fill="#a0612b"/><ellipse rx="6.5" ry="7" fill="#c47d3c"/><path d="M-8,-4 L-8,6 M-4,-9 L-4,8 M0,-10 L0,9 M4,-9 L4,8" stroke="#6b3d17" stroke-width=".8"/>
        <g transform="translate(3 -3)"><circle r="4.2" fill="#fff" stroke="#ced4da" stroke-width=".4"/><path d="M-2.6,-3 Q-1,0 -2.6,3 M2.6,-3 Q1,0 2.6,3" stroke="#e03131" stroke-width=".6" fill="none"/></g></g>
      <text x="50" y="68" font-size="42" text-anchor="middle" font-family="${EMO}">${c.e}</text>
      <path d="M31.5,36 Q31,19.5 50,19 Q69,19.5 68.5,36 Q50,32.5 31.5,36 Z" fill="${col}"/><path d="M33,30 Q50,26.5 67,30" stroke="${dk}" stroke-width="1" fill="none" opacity=".6"/>
      <path d="M48,34.5 Q64,31 78,36.5 Q66,41 48,38 Z" fill="${dk}"/><circle cx="50" cy="19.6" r="1.6" fill="${dk}"/>
      <text x="50" y="31" font-size="9" text-anchor="middle" fill="#fff" font-family="Jua,sans-serif">★</text>
      ${leg ? `<text x="84" y="24" font-size="12" text-anchor="middle" font-family="${EMO}">✨</text><text x="15" y="40" font-size="9" text-anchor="middle" font-family="${EMO}">✨</text>` : ""}`;
  }

  /* ---------- 🖥️ 리그 화면 ---------- */
  const UI = {
    tab: "lg", pick: null, col: null,
    open(tab){
      this.css(); let el = $("#ablBox"); if (!el){ el = document.createElement("div"); el.id = "ablBox"; document.body.appendChild(el); el.addEventListener("click", e => this.click(e)); }
      const sid = mySid(), q = of(sid); if (forfeit(sid, q)) setTimeout(() => toast("🏳️ 지난 리그 경기를 중간에 나가서 기권패가 됐어요"), 300);
      this.tab = tab || "lg"; el.hidden = false; this.paint();
      this.draft = null; if (window.BB3D && !BB3D.ready()) BB3D.load(() => { if (!el.hidden) this.paint(); });
    },
    close(quiet){ const el = $("#ablBox"); if (el) el.hidden = true; if (!quiet && !$("#scrHome").hidden) LOBBY.renderGames && LOBBY.renderGames(); },
    paint(){
      const el = $("#ablBox"); if (!el || el.hidden) return; const sid = mySid(), q = of(sid);
      const tabs = [["lg", "🏆 리그"], ["av", "🧢 투수 꾸미기"], ["hof", "👑 명예의 전당"]];
      const body = this.tab === "av" ? this.avHTML(sid, q) : this.tab === "hof" ? this.hofHTML() : this.lgHTML(sid, q);
      el.innerHTML = `<div class="abl-box"><div class="abl-top"><h2>⚾ 동물 프로야구 리그</h2>
        <div class="abl-me"><span>🏆 우승 <b>${q.ch}</b></span><span>⭐ 리그 포인트 <b>${q.pt}</b> <small>(쓸 수 있는 ${ptLeft(q)})</small></span></div>
        <button class="abl-x" data-x>✕</button></div>
        <div class="abl-tabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${k === this.tab ? "on" : ""}">${n}</button>`).join("")}<button data-cards>🃏 카드 뽑기 · 내 팀</button></div>
        <div class="abl-body">${body}</div></div>`;
      if (this.tab === "av") this.loop();
    },
    lgHTML(sid, q){
      const s = q.s;
      if (!s || (s.ph === "done" && this.fresh)) return `<div class="abl-intro"><p>내 팀과 <b>우리 반 친구 5팀</b>이 시즌을 치러요! 친구 팀은 친구가 모은 카드 그대로 나오고 🤖 컴퓨터가 조종해요.</p>
        <ol><li>⚾ <b>정규 시즌 5경기</b> — 모든 팀과 한 번씩</li><li>🔥 <b>상위 4팀 준결승</b> (1위 vs 4위 · 2위 vs 3위)</li><li>🏆 <b>결승전</b> — 이기면 우승!</li></ol>
        <p class="abl-warn">⚠️ 리그 경기 중에 나가면 <b>기권패</b>예요. 시간이 넉넉할 때 시작해요!</p></div>
        <div class="abl-lvs">${LV.map((L, i) => `<button class="abl-lv" data-new="${i}" style="--c:${L.c}"><span class="e">${L.e}</span><b>${L.n}</b><small>${L.d}</small>
          <span class="rw">🏆 우승 상: 🪙 ${L.coin} · ⭐ ${Math.round(20*L.pt)} 포인트 · 🧢 우승 전용 꾸미기</span></button>`).join("")}</div>`;
      const L = LV[s.lv], tb = table(s), m = myMatch(s);
      const steps = [...Array(ROUNDS)].map((_, r) => ({n: `${r + 1}R`, on: s.ph === "reg" && s.rd === r, ok: s.rd > r})).concat([{n: "준결승", on: s.ph === "semi", ok: ["final", "done"].includes(s.ph) && !!s.semi}, {n: "결승", on: s.ph === "final", ok: s.ph === "done" && !!s.res.f}]);
      let main = "";
      if (s.ph === "done"){
        const pl = s.place, champ = s.champ != null ? nameOf(s, s.champ) : "";
        main = `<div class="abl-done ${pl === 1 ? "win" : ""}"><div class="big">${pl === 1 ? "🏆" : pl === 2 ? "🥈" : pl === 3 ? "🥉" : "⚾"}</div>
          <h3>${pl === 1 ? "우승!!! 축하해요!" : pl === 2 ? "준우승! 정말 잘했어요" : pl === 3 ? "4강 진출!" : `최종 ${pl}위`}</h3>
          ${pl !== 1 && champ ? `<p>이번 시즌 우승: <b>${esc(champ)}</b></p>` : ""}
          <p class="rw">받은 상: 🪙 ${s.rw.coin} 코인 · ⭐ 리그 포인트 +${s.rw.pt}</p>
          <button class="arc-btn p" data-tab="av">🧢 포인트로 내 투수 꾸미러 가기</button>
          <button class="arc-btn" data-again>🔁 새 시즌 시작</button></div>`;
      } else if (m){
        const me_ = aceOf(s, 0), op = aceOf(s, m.o);
        main = `<div class="abl-next"><div class="st">${m.st}</div><div class="vs">
          <div class="tm"><div class="pic">${pic(me_)}</div><b>${esc(nameOf(s, 0))}</b><small>💪 전력 ${powerOf(teamQ(s, 0))}</small></div><span class="v">VS</span>
          <div class="tm"><div class="pic">${pic(op)}</div><b>${esc(nameOf(s, m.o))}</b><small>💪 전력 ${s.P[m.o]}</small></div></div>
          <button class="arc-btn p big" data-play>▶ 경기 시작</button><small class="abl-warn">경기 중에 나가면 기권패예요</small></div>`;
      }
      const row = x => { const t = s.T[x.i]; return `<tr class="${x.i === 0 ? "me" : ""}"><td>${tb.indexOf(x) + 1}</td><td class="nm">${esc(nameOf(s, x.i))}</td><td>${x.w}</td><td>${x.l}</td><td>${x.rs - x.ra > 0 ? "+" : ""}${x.rs - x.ra}</td><td>${s.P[x.i]}</td></tr>`; };
      const mine = [];
      for (let r = 0; r < s.rd; r++){ const x = s.res[`r${r}-0`]; if (x) mine.push([`${r + 1}R`, s.R[r][0][1], x]); }
      if (s.semi){ const k = s.semi.findIndex(p => p.includes(0)); const x = k >= 0 && s.res[`s${k}`]; if (x) mine.push(["준결승", s.semi[k][0] === 0 ? s.semi[k][1] : s.semi[k][0], s.semi[k][0] === 0 ? x : [x[1], x[0], 1 - x[2]]]); }
      if (s.fin && s.fin.includes(0) && s.res.f) mine.push(["결승", s.fin[1], s.res.f]);
      return `<div class="abl-lgh"><span style="color:${L.c}">${L.e} ${L.n}</span><div class="abl-steps">${steps.map(x => `<i class="${x.on ? "on" : x.ok ? "ok" : ""}">${x.n}</i>`).join("")}</div></div>
        <div class="abl-grid"><div>${main}
          ${mine.length ? `<h4>📒 내 경기</h4><div class="abl-log">${mine.map(([n, o, x]) => `<span class="${x[2] ? "w" : "l"}">${n} ${x[2] ? "승" : "패"} <b>${x[0]}:${x[1]}</b> ${esc(nameOf(s, o))}</span>`).join("")}</div>` : ""}
          ${s.semi ? `<h4>🔥 플레이오프</h4><div class="abl-po">${s.semi.map((p, k) => { const x = s.res[`s${k}`]; return `<span>${esc(nameOf(s, p[0]))} ${x ? `<b>${x[0]}:${x[1]}</b>` : "vs"} ${esc(nameOf(s, p[1]))}</span>`; }).join("")}${s.fin ? `<span class="f">🏆 ${esc(nameOf(s, s.fin[0]))} ${s.res.f ? `<b>${s.res.f[0]}:${s.res.f[1]}</b>` : "vs"} ${esc(nameOf(s, s.fin[1]))}</span>` : ""}</div>` : ""}</div>
          <div><h4>📊 순위표 <small>상위 4팀이 준결승!</small></h4><table class="abl-tb"><tr><th>#</th><th>팀</th><th>승</th><th>패</th><th>득실</th><th>전력</th></tr>${tb.map(row).join("")}</table>
          ${s.ph !== "done" ? `<button class="abl-quit" data-quit>시즌 그만두고 새로 시작하기</button>` : ""}</div></div>`;
    },
    avHTML(sid, q){
      const T = ABC.teamCards(ABC.team(ABC.of(sid)), ABC.of(sid)), P = T.P, d = Object.assign({}, q.look || {}, this.draft || {}), cat = SHOP.find(c => c.k === this.cat) || SHOP[0];
      const need = SHOP.map(c => { const v = d[c.k]; if (!v || ownIt(q, c.k, v)) return null; const it = itemOf(c.k, v); return it ? [c.k, v, it] : null; }).filter(Boolean);
      const cost = need.reduce((a, x) => a + (typeof x[2][3] === "number" ? x[2][3] : 0), 0), lockCh = need.some(x => typeof x[2][3] === "object");
      const tile = it => { const v = it[0], p = it[3], on = (d[cat.k] || "") === v || (!d[cat.k] && v === cat.it[0][0]), own = ownIt(q, cat.k, v), sw = cat.k === "jc" && v;
        return `<button class="abl-it${on ? " on" : ""}${own ? " own" : ""}${typeof p === "object" && !own ? " lock" : ""}" data-it="${v}">
          <span class="ic"${sw ? ` style="background:${v}"` : ""}>${sw ? "" : it[2]}</span><b>${it[1]}</b>
          <small>${own ? (p ? "✔️ 내 것" : "무료") : typeof p === "object" ? `🏆 우승 ${p.ch}번` : `⭐ ${p}`}</small></button>`; };
      return `<div class="abl-lk"><div class="abl-stage"><canvas id="ablPv" width="560" height="640"></canvas>
          <div class="abl-pvn"><b>${esc(P.n)}</b><small>내 팀 투수 · 경기에서 이 모습으로 나와요!</small></div>
          <div class="abl-pvb"><button data-pv="pitch" class="${this.pvm !== "spin" ? "on" : ""}">⚾ 던지기</button><button data-pv="spin" class="${this.pvm === "spin" ? "on" : ""}">🔄 빙글빙글</button></div>
          ${window.BB3D && BB3D.ready() ? "" : `<div class="abl-load">🏟️ 3D 무대를 준비하는 중…</div>`}</div>
        <div class="abl-shop"><div class="abl-cats">${SHOP.map(c => `<button data-cat="${c.k}" class="${c.k === cat.k ? "on" : ""}">${c.n}</button>`).join("")}</div>
          <div class="abl-its">${cat.it.map(tile).join("")}</div>
          <div class="abl-buy">${need.length ? `<div>👀 입어 보는 중: ${need.map(x => `<b>${x[2][1]}</b>`).join(", ")}</div>
            ${lockCh ? `<p class="abl-lock">🏆 우승 전용 아이템은 리그에서 우승해야 입을 수 있어요!</p>` : `<button class="arc-btn p big" data-buy ${cost > ptLeft(q) ? "disabled" : ""}>⭐ ${cost} 포인트로 사서 입기</button>${cost > ptLeft(q) ? `<p class="abl-lock">포인트가 ${cost - ptLeft(q)} 모자라요. 리그에서 이겨서 모아요!</p>` : ""}`}
            <button class="arc-btn" data-undo>↩️ 원래대로</button>` : `<button class="arc-btn p big" data-savelk>💾 이 모습으로 경기하기</button>`}
            <p class="abl-tip">⭐ 쓸 수 있는 포인트 <b>${ptLeft(q)}</b> · 리그에서 이길 때마다 +3 · 우승하면 +20 (높은 리그일수록 더!)</p></div></div></div>`;
    },
    loop(){ cancelAnimationFrame(this.raf); const t0 = performance.now();
      const f = () => { const el = $("#ablBox"), cv = $("#ablPv"); if (!el || el.hidden || this.tab !== "av" || !cv) return;
        this.raf = requestAnimationFrame(f); const B = window.BB3D; if (!B || !B.ready()) return;
        const sid = mySid(), q = of(sid), A = ABC.of(sid), P = ABC.teamCards(ABC.team(A), A).P, d = Object.assign({}, q.look || {}, this.draft || {}), o = {};
        Object.keys(d).forEach(k => { if (d[k]) o[k] = d[k]; });
        try { B.preview(cv, P, 0x1c7ed6, o, (performance.now() - t0)/1000, this.pvm); } catch(e){ console.warn(e); } };
      this.raf = requestAnimationFrame(f); },
    hofHTML(){
      const L = roster().filter(x => !x.t).map(x => ({no: x.no, q: of(sidOf(x.no))})).filter(x => x.q.ch || x.q.pt).sort((a, b) => b.q.ch - a.q.ch || b.q.pt - a.q.pt);
      if (!L.length) return `<p class="abl-empty">아직 우승한 친구가 없어요. 첫 번째 챔피언이 되어 봐요! 🏆</p>`;
      return `<div class="abl-hof">${L.map((x, i) => `<div class="r${i < 3 ? " t" + (i + 1) : ""}"><span class="rk">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span><span class="avf">${avHTMLof(sidOf(x.no), {still: true, face: true})}</span>
        <b>${esc(who(x.no))}</b><span class="tr">${"🏆".repeat(Math.min(5, x.q.ch))}${x.q.ch > 5 ? `×${x.q.ch}` : ""}</span><span class="pt">⭐ ${x.q.pt}</span></div>`).join("")}</div>`;
    },
    click(e){
      const t = e.target, sid = mySid();
      if (t.id === "ablBox" || t.closest("[data-x]")) return this.close();
      const g = k => t.closest(`[${k}]`);
      let b;
      if ((b = g("data-tab"))){ this.tab = b.dataset.tab; this.fresh = 0; return this.paint(); }
      if (g("data-cards")){ this.close(true); ABC.UI.onClose = () => this.open(this.tab); ABC.UI.open(sid, "team"); return; }
      if ((b = g("data-new"))){ newSeason(+b.dataset.new); this.fresh = 0; SFX.rec && SFX.rec(); return this.paint(); }
      if (g("data-again")){ this.fresh = 1; return this.paint(); }
      if (g("data-quit")){ if (!confirm("지금 시즌을 그만두고 새로 시작할까요? (지금까지 결과는 사라져요)")) return; const q = of(sid); q.s = null; save(sid, q); this.fresh = 0; return this.paint(); }
      if (g("data-play")) return play();
      if ((b = g("data-cat"))){ this.cat = b.dataset.cat; return this.paint(); }
      if ((b = g("data-pv"))){ this.pvm = b.dataset.pv; return this.paint(); }
      if ((b = g("data-it"))){ const c = SHOP.find(x => x.k === (this.cat || SHOP[0].k)); this.draft = Object.assign({}, this.draft || {}, {[c.k]: b.dataset.it}); return this.paint(); }
      if (g("data-undo")){ this.draft = null; return this.paint(); }
      if (g("data-buy") || g("data-savelk")){ const q = of(sid), d = Object.assign({}, q.look || {}, this.draft || {});
        let cost = 0; for (const c of SHOP){ const v = d[c.k]; if (!v || ownIt(q, c.k, v)) continue; const p = itemOf(c.k, v)[3]; if (typeof p === "object") return toast("🏆 우승 전용 아이템이에요!"); cost += p; }
        if (cost > ptLeft(q)) return toast("⭐ 포인트가 모자라요");
        SHOP.forEach(c => { const v = d[c.k]; if (v && !ownIt(q, c.k, v)) q.own[c.k + ":" + v] = Date.now(); });
        q.sp += cost; q.look = d; save(sid, q); this.draft = null; SFX.rec && SFX.rec(); toast(cost ? `🧢 ⭐${cost}으로 사서 입었어요! 경기에서 이 모습으로 나와요` : "💾 이 모습으로 경기해요!"); return this.paint(); }
    },
    css(){ if ($("#ablCss")) return; const s = document.createElement("style"); s.id = "ablCss"; s.textContent = `
#ablBox{position:fixed;inset:0;z-index:8900;background:rgba(6,8,24,.8);display:flex;align-items:center;justify-content:center;padding:10px;font-family:"Gowun Dodum",sans-serif;color:#fff}
#ablBox[hidden]{display:none}
.abl-box{width:min(1100px,100%);max-height:100%;overflow:auto;border-radius:24px;background:radial-gradient(ellipse at 50% -10%,#24457e,#0d1530 55%,#080c1e);border:3px solid #ffd43b;box-shadow:0 0 50px rgba(255,212,59,.25);padding:16px 18px}
.abl-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.abl-top h2{font:30px "Jua";margin:0;color:#ffe066;text-shadow:0 3px 0 #7a4a00}
.abl-me{display:flex;gap:8px;flex-wrap:wrap;flex:1}.abl-me span{background:rgba(255,255,255,.08);border-radius:12px;padding:5px 12px;font:16px "Jua"}.abl-me b{color:#ffe066}
.abl-x{margin-left:auto;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:20px;cursor:pointer}
.abl-tabs{display:flex;gap:6px;margin:12px 0;flex-wrap:wrap}.abl-tabs button{border:0;border-radius:14px;padding:9px 16px;font:18px "Jua";background:rgba(255,255,255,.08);color:#dbe4ff;cursor:pointer}
.abl-tabs button.on{background:#ffd43b;color:#3b2a00}.abl-tabs button[data-cards]{margin-left:auto;background:#4c6ef5;color:#fff}.abl-tabs i{font-style:normal;background:#e03131;color:#fff;border-radius:9px;padding:0 7px;font-size:13px;margin-left:3px}
.abl-intro{background:rgba(255,255,255,.05);border-radius:16px;padding:10px 16px;font-size:16px}.abl-intro ol{margin:6px 0;padding-left:22px;line-height:1.7}
.abl-warn{color:#ffa8a8;font-size:14px}
.abl-lvs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}
.abl-lv{border:3px solid var(--c);border-radius:20px;background:linear-gradient(160deg,rgba(255,255,255,.12),rgba(0,0,0,.25));color:#fff;padding:14px;cursor:pointer;text-align:center;display:flex;flex-direction:column;gap:4px;transition:transform .15s}
.abl-lv:hover{transform:translateY(-3px)}.abl-lv .e{font-size:46px}.abl-lv b{font:24px "Jua";color:var(--c)}.abl-lv small{font-size:14px;color:#dbe4ff}.abl-lv .rw{font-size:13px;background:rgba(0,0,0,.3);border-radius:10px;padding:6px;margin-top:4px}
.abl-lgh{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font:20px "Jua"}.abl-steps{display:flex;gap:4px;flex-wrap:wrap}.abl-steps i{font:14px "Jua";font-style:normal;padding:4px 10px;border-radius:10px;background:rgba(255,255,255,.08);color:#8b95b8}
.abl-steps i.ok{background:#2b8a3e;color:#fff}.abl-steps i.on{background:#ffd43b;color:#3b2a00;box-shadow:0 0 10px #ffd43b}
.abl-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:16px;margin-top:10px}.abl-grid h4{font:19px "Jua";margin:12px 0 6px}.abl-grid h4 small{font:13px "Gowun Dodum";color:#a5b4fc}
.abl-next{background:linear-gradient(180deg,rgba(76,110,245,.25),rgba(0,0,0,.2));border:2px solid #4c6ef5;border-radius:20px;padding:12px;text-align:center}
.abl-next .st{font:22px "Jua";color:#ffe066}.abl-next .vs{display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0}
.abl-next .tm{flex:1;display:flex;flex-direction:column;align-items:center}.abl-next .tm b{font:18px "Jua"}.abl-next .tm small{color:#a5d8ff}
.abl-next .pic{height:120px;display:flex;align-items:center;justify-content:center}.abl-next .pic img{width:120px;height:120px}.abl-next .pic .abc-e{font-size:80px}
.abl-next .v{font:40px "Jua";color:#ff6b6b;text-shadow:0 3px 0 #5c0a0a}.abl-next .abl-warn{display:block;margin-top:4px}
.abl-done{text-align:center;padding:16px;border-radius:20px;background:rgba(255,255,255,.06)}.abl-done.win{background:radial-gradient(circle,rgba(255,212,59,.35),rgba(0,0,0,.2));border:2px solid #ffd43b}
.abl-done .big{font-size:84px;line-height:1.1}.abl-done h3{font:30px "Jua";margin:4px 0;color:#ffe066}.abl-done .rw{background:rgba(0,0,0,.3);border-radius:12px;padding:8px}.abl-done .arc-btn{margin:10px 4px 0;font-size:20px;padding:10px 18px}
.abl-log,.abl-po{display:flex;flex-direction:column;gap:4px}.abl-log span,.abl-po span{background:rgba(255,255,255,.06);border-radius:10px;padding:5px 10px;font-size:15px}
.abl-log .w{border-left:5px solid #51cf66}.abl-log .l{border-left:5px solid #ff6b6b}.abl-po .f{border:2px solid #ffd43b}
.abl-tb{width:100%;border-collapse:collapse;font-size:16px}.abl-tb th{font:14px "Jua";color:#a5b4fc;padding:4px}.abl-tb td{padding:6px 4px;text-align:center;border-top:1px solid rgba(255,255,255,.08)}
.abl-tb td.nm{text-align:left;font-family:"Jua"}.abl-tb tr.me td{background:rgba(255,212,59,.18);color:#ffe066}.abl-tb tr:nth-child(6) td{border-top:2px dashed #ffd43b}
.abl-quit{margin-top:10px;background:none;border:0;color:#8b95b8;text-decoration:underline;cursor:pointer}
.abl-av{display:grid;grid-template-columns:300px 1fr;gap:16px}.abl-avl{text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}
.abl-prev{width:220px;height:220px}.abl-prev svg{width:100%;height:100%}.abl-avl b{font:22px "Jua"}
.abl-cols{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}.abl-cols button{width:28px;height:28px;border-radius:50%;border:3px solid rgba(255,255,255,.3);cursor:pointer}.abl-cols button.on{border-color:#fff;box-shadow:0 0 8px #fff}
.abl-lock{color:#ffa8a8}.abl-tip{font-size:13px;color:#a5b4fc;margin:2px 0}.abl-tip b{color:#ffe066}
.abl-avg{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;align-content:start}
.abl-pc{border:2px solid #495057;border-radius:14px;background:rgba(255,255,255,.05);color:#fff;padding:6px;cursor:pointer;display:flex;flex-direction:column;align-items:center}
.abl-pc .pv{width:80px;height:80px;border-radius:12px;overflow:hidden;filter:grayscale(.6) brightness(.75)}.abl-pc .pv svg{width:100%;height:100%}.abl-pc.own .pv{filter:none}
.abl-pc b{font:14px "Jua"}.abl-pc small{font-size:12px;color:#a5b4fc}.abl-pc.r1{border-color:#4dabf7}.abl-pc.r2{border-color:#b197fc}.abl-pc.r3{border-color:#ffd43b;box-shadow:0 0 8px rgba(255,212,59,.5)}
.abl-pc.on{outline:3px solid #fff;transform:scale(1.04)}.abl-pc.own small{color:#69db7c}
.abl-hof{display:flex;flex-direction:column;gap:6px}.abl-hof .r{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.06);border-radius:14px;padding:6px 12px;font-size:17px}
.abl-hof .t1{background:linear-gradient(90deg,rgba(255,212,59,.35),rgba(255,255,255,.04))}.abl-hof .rk{width:32px;font:22px "Jua";text-align:center}.abl-hof .avf{width:44px;height:44px}.abl-hof .avf img{width:100%;border-radius:10px}
.abl-hof b{font-family:"Jua";flex:1}.abl-hof .pt{color:#ffe066;font-family:"Jua"}.abl-empty{text-align:center;font-size:18px;padding:30px}
@media (max-width:760px){.abl-lvs,.abl-grid,.abl-av{grid-template-columns:1fr}.abl-prev{width:160px;height:160px}}
.abl-me small{font:13px "Gowun Dodum";color:#a5b4fc}
.abl-lk{display:grid;grid-template-columns:minmax(260px,420px) 1fr;gap:16px}
.abl-stage{position:relative;border-radius:22px;overflow:hidden;border:2px solid #4c6ef5;background:#0b1430;aspect-ratio:7/8}
.abl-stage canvas{width:100%;height:100%;display:block}.abl-pvn{position:absolute;left:0;right:0;top:10px;text-align:center;text-shadow:0 2px 4px #000}.abl-pvn b{font:24px "Jua";display:block;color:#ffe066}.abl-pvn small{font-size:13px;color:#dbe4ff}
.abl-pvb{position:absolute;left:0;right:0;bottom:10px;display:flex;gap:6px;justify-content:center}.abl-pvb button{border:0;border-radius:12px;padding:6px 12px;font:15px "Jua";background:rgba(0,0,0,.55);color:#fff;cursor:pointer}.abl-pvb button.on{background:#ffd43b;color:#3b2a00}
.abl-load{position:absolute;inset:0;display:grid;place-items:center;font:20px "Jua";color:#a5d8ff}
.abl-cats{display:flex;flex-wrap:wrap;gap:5px}.abl-cats button{border:0;border-radius:12px;padding:7px 11px;font:15px "Jua";background:rgba(255,255,255,.08);color:#dbe4ff;cursor:pointer}.abl-cats button.on{background:#4c6ef5;color:#fff}
.abl-its{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;margin:12px 0}
.abl-it{border:2px solid rgba(255,255,255,.15);border-radius:16px;background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(0,0,0,.2));color:#fff;padding:8px 4px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;transition:transform .12s}
.abl-it:hover{transform:translateY(-2px)}.abl-it .ic{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:30px;background:rgba(0,0,0,.25)}
.abl-it b{font:15px "Jua"}.abl-it small{font-size:12px;color:#ffe066}.abl-it.own small{color:#69db7c}.abl-it.lock{opacity:.75}.abl-it.lock small{color:#ffa8a8}
.abl-it.on{border-color:#ffd43b;box-shadow:0 0 12px rgba(255,212,59,.6);background:linear-gradient(160deg,rgba(255,212,59,.25),rgba(0,0,0,.2))}
.abl-buy{background:rgba(0,0,0,.25);border-radius:16px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;align-items:flex-start}.abl-buy b{color:#ffe066}
@media (max-width:760px){.abl-lk{grid-template-columns:1fr}.abl-stage{max-width:360px;margin:auto;width:100%}}
/* ⭐ 홈 대표 게임 */
.ab-hero{grid-column:1/-1;position:relative;overflow:hidden;border-radius:24px;padding:18px 22px;color:#fff;border:3px solid #ffd43b;
  background:radial-gradient(ellipse at 80% 0%,rgba(255,248,200,.35),transparent 40%),radial-gradient(ellipse at 15% 0%,rgba(255,248,200,.25),transparent 35%),linear-gradient(180deg,#14275a 0%,#1a3a6e 55%,#2f9e44 56%,#237a35 100%);box-shadow:0 8px 30px rgba(255,212,59,.25)}
.ab-hero:before{content:"";position:absolute;left:50%;bottom:-120px;width:300px;height:300px;transform:translateX(-50%) rotate(45deg);background:#c4834f;opacity:.55;border-radius:10px}
.ab-hero>*{position:relative}.ab-hero .bd{display:inline-block;background:#ffd43b;color:#3b2a00;font:15px "Jua";border-radius:10px;padding:3px 10px}
.ab-hero h3{font:34px "Jua";margin:6px 0 2px;text-shadow:0 3px 0 #0b1a3a}.ab-hero p{margin:0 0 10px;font-size:15px;color:#e7f5ff;text-shadow:0 1px 2px #000}
.ab-hero .an{position:absolute;right:18px;top:12px;font-size:54px;letter-spacing:-6px;filter:drop-shadow(0 4px 4px rgba(0,0,0,.5))}
.ab-hero .bt{display:flex;gap:8px;flex-wrap:wrap}.ab-hero .bt button{border:0;border-radius:16px;padding:10px 16px;font:19px "Jua";cursor:pointer;color:#fff;background:rgba(0,0,0,.45);box-shadow:0 3px 0 rgba(0,0,0,.4)}
.ab-hero .bt button.lg{background:linear-gradient(180deg,#ffd43b,#f59f00);color:#3b2a00}.ab-hero .st{margin-top:8px;font:15px "Jua";color:#fff3bf}
@media (max-width:700px){.ab-hero .an{display:none}.ab-hero h3{font-size:26px}}
`; document.head.appendChild(s); }
  };

  /* ⭐ 홈 대표 게임 칸 */
  function heroHTML(){
    const q = of(mySid()), s = q.s, m = s && myMatch(s);
    const st = s && s.ph !== "done" ? `🏆 ${LV[s.lv].n} 진행 중 · ${m ? m.st : ""}` : q.ch ? `🏆 우승 ${q.ch}번 · ⭐ ${q.pt}점` : "🏆 리그에서 이기면 ⭐ 포인트 → 내 투수를 3D로 꾸며요!";
    return `<div class="ab-hero"><span class="bd">⭐ 우리반 대표 게임</span><span class="an">🦁🐯🐻🐼</span>
      <h3>⚾ 동물 프로야구 3D</h3><p>동물 선수 카드를 모아 내 팀을 만들고 · 친구와 대결하고 · 리그에서 우승해요!</p>
      <div class="bt"><button class="lg" data-hero="lg">🏆 리그전</button><button data-g="ab">⚔️ 친구와 대결</button><button data-hero="cards">🃏 카드 뽑기</button><button data-hero="av">🧢 투수 꾸미기</button></div>
      <div class="st">${st}</div></div>`;
  }
  function hero(k){
    if (!LOBBY.canPlay("ab")) return; UI.css();
    if (k === "cards"){ ABC.UI.open(mySid(), "gacha"); return; }
    UI.open(k === "av" ? "av" : "lg");
  }
  /* 리그 경기 결과 창의 '리그로 가기' */
  document.addEventListener("click", e => { const b = e.target.closest("[data-lgo]"); if (!b) return; NG.close(); setTimeout(() => UI.open("lg"), 60); });

  return {lookOf, SHOP, LV, UI, of, open: t => UI.open(t), finish, heroHTML, hero, play, newSeason, table, myMatch, avSVG, _sim: sim};
})();
window.ABL = ABL;
