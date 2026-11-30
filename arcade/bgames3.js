/* =====================================================================
   🎲 보드게임 모음 ③ — 🌏 세계 여행 · 🀫 숫자 타일
   ===================================================================== */

/* ---------------- 🌏 세계 여행 (2026.11.30 새 판) ----------------
   - 32칸 · 도시 땅 → 🏠 별장 → 🏢 빌딩 → 🏨 호텔 → 🗼 랜드마크(4단계)
   - 🤝 인수: 친구 도시(랜드마크 빼고)에 서면 통행료를 낸 뒤 두 배 값으로 살 수 있어요
   - 🎉 라인 독점: 한 줄의 도시·관광지를 모두 가지면 그 줄 통행료 2배 · 🏝️ 관광지 4곳을 다 가지면 바로 승리!
   - 🏝️ 무인도(더블이면 탈출 · 돈 내고 탈출) · 🎊 세계 축제(내 도시 통행료 2배) · ✈️ 세계 여행(원하는 칸으로) · 🧾 국세청
   - 그림: 기기가 되면 marble3d.js(3D 판) · 안 되면 아래 2D 판 */
const MB_T = (() => {
  const C = (e, n, p) => ({k: "city", e, n, p}), K = () => ({k: "key", e: "🔑", n: "황금 열쇠"}), TR = (e, n) => ({k: "tour", e, n, p: 300});
  return [{k: "start", e: "🏁", n: "출발"},
    C("🐘", "방콕", 100), C("🍜", "하노이", 120), K(), C("🦁", "싱가포르", 140), TR("🌴", "발리"), C("🐫", "카이로", 160), C("🕌", "이스탄불", 180),
    {k: "island", e: "🏝️", n: "무인도"},
    C("🏺", "아테네", 200), K(), C("💃", "마드리드", 220), C("🏛️", "로마", 240), TR("🏔️", "알프스"), C("🥨", "베를린", 260), C("🎡", "런던", 280),
    {k: "fest", e: "🎊", n: "세계 축제"},
    C("🗼", "파리", 300), K(), C("🍁", "토론토", 320), C("⚽", "리우", 340), TR("🌺", "하와이"), C("🎬", "LA", 360), C("🗽", "뉴욕", 380),
    {k: "fly", e: "✈️", n: "세계 여행"},
    C("🦘", "시드니", 400), K(), C("🗻", "도쿄", 420), TR("🍊", "제주도"), C("🐼", "베이징", 450), {k: "tax", e: "🧾", n: "국세청"}, C("🏯", "서울", 500)];
})();
const MB_N = 32, MB_SIDE = i => Math.floor(((i + MB_N - 1) % MB_N)/8);   // 1~8 → 0줄, 9~16 → 1줄 … (모퉁이 0·8·16·24는 쓰지 않음)
const MB_LINE = [0, 1, 2, 3].map(s => MB_T.map((t, i) => (t.k === "city" || t.k === "tour") && MB_SIDE(i) === s ? i : -1).filter(i => i >= 0));
const MB_BLD = ["🚩", "🏠", "🏢", "🏨", "🗼"], MB_BLDN = ["땅", "별장", "빌딩", "호텔", "랜드마크"];
const MB_KEY = [["💰 용돈 200을 받아요", "m", 200], ["🎂 생일! 모두에게 50씩 받아요", "bd"], ["🚑 병원비 150을 내요", "m", -150], ["🏁 출발점으로! 월급도 받아요", "go"],
  ["🔙 뒤로 3칸 가요", "bk"], ["📚 장학금 300을 받아요", "m", 300], ["😇 천사 카드! 다음 통행료 한 번 공짜", "angel"], ["🌪️ 태풍! 친구의 가장 비싼 건물이 한 층 내려가요", "storm"],
  ["✈️ 세계 여행 칸으로 날아가요", "fly"], ["🎊 세계 축제 칸으로 가요", "fest"], ["🎁 복권 당첨! 500", "m", 500], ["🚓 과속 딱지 100을 내요", "m", -100]];
BG.def({
  id: "mb", e: "🌏", n: "세계 여행", like: "부루마블 같은 게임", time: "25분", min: 2, max: 4, col: ["#ff6b6b", "#4dabf7", "#51cf66", "#cc5de8"],
  d: "주사위를 굴려 세계 도시를 사고 건물을 올려요. 한 줄을 다 가지면 라인 독점! 친구 도시도 인수할 수 있어요.",
  bg: ["#3b2a6b", "#160f33"], aiDelay: 700,
  rules: ["<b>🎲 굴리기</b>로 주사위 2개를 굴려요. 같은 숫자(더블)면 한 번 더! 더블 세 번이면 🏝️ 무인도로.",
    "빈 도시에 서면 <b>땅</b>을 사고, 내 도시에 서면 <b>🏠 별장 → 🏢 빌딩 → 🏨 호텔 → 🗼 랜드마크</b>를 한 층씩 올려요. 높을수록 통행료가 훨씬 비싸져요.",
    "친구 도시에 서면 통행료를 내요. 그다음 <b>🤝 인수</b>(들인 돈의 두 배)로 빼앗을 수 있어요. 🗼 랜드마크는 인수할 수 없어요!",
    "<b>🎉 라인 독점</b>: 한 줄의 도시·관광지를 모두 가지면 그 줄 통행료가 2배! <b>🏝️ 관광지 4곳</b>(발리·알프스·하와이·제주도)을 다 가지면 바로 승리!",
    "🏝️ 무인도: 더블이 나와야 탈출(또는 200 내고 탈출) · 🎊 세계 축제: 내 도시 하나 통행료 2배 · ✈️ 세계 여행: 가고 싶은 칸을 눌러 날아가요 · 🧾 국세청: 재산의 10%",
    "출발점을 지나면 월급 300! 돈이 모자라면 건물을 반값에 팔아 내고, 그래도 모자라면 파산. 15바퀴가 끝나면 재산(돈+땅·건물)이 가장 많은 친구가 이겨요."],
  setup(n){ return {n, pos: Array(n).fill(0), m: Array(n).fill(3000), own: Array(MB_N).fill(-1), lv: Array(MB_N).fill(0), t: 0, ph: "roll", d: [1, 1], db: 0,
    isl: Array(n).fill(0), angel: Array(n).fill(0), out: [], round: 1, last: "", win: -1, fest: -1, mono: [-1, -1, -1, -1], tw: 0}; },
  turn: S => S.win >= 0 ? -1 : S.t,
  /* ---- 값 계산 ---- */
  price: i => MB_T[i].p || 0,
  bcost(i, L){ return Math.round(this.price(i)*[0, .5, 1, 1.5, 2][L]); },              // L층 짓는 값
  inv(S, i){ let v = this.price(i); for (let L = 1; L <= S.lv[i]; L++) v += this.bcost(i, L); return v; },   // 들인 돈
  toll(S, i){ const o = S.own[i]; if (o < 0) return 0; let v;
    if (MB_T[i].k === "tour"){ const c = MB_T.reduce((a, t, k) => a + (t.k === "tour" && S.own[k] === o ? 1 : 0), 0); v = 100*Math.pow(2, c - 1); }
    else v = this.price(i)*[.3, .9, 2, 3.4, 5.5][S.lv[i]];
    if (S.fest === i) v *= 2; if (S.mono[MB_SIDE(i)] === o) v *= 2; return Math.round(v/10)*10; },
  takeCost(S, i){ return this.inv(S, i)*2; },
  worth(S, p){ return S.m[p] + S.own.reduce((a, o, i) => a + (o === p ? this.inv(S, i) : 0), 0); },
  alive(S){ return Array.from({length: S.n}, (_, i) => i).filter(i => !S.out.includes(i)); },
  /* ---- 차례 넘기기 · 끝 ---- */
  next(S){ S.db = 0; S.ph = "roll"; let q = S.t; for (let k = 0; k < S.n; k++){ q = (q + 1) % S.n; if (!S.out.includes(q)) break; } if (q <= S.t) S.round++; S.t = q;
    if (S.round > 15) this.finish(S); },
  finish(S){ const al = this.alive(S); al.sort((a, b) => this.worth(S, b) - this.worth(S, a)); S.win = al[0]; S.wr = "rich"; },
  /* 돈 내기: 모자라면 건물을 반값에 팔아서 내고, 그래도 모자라면 파산 */
  pay(S, p, q, v){
    if (S.m[p] < v){ const mine = S.own.map((o, i) => o === p ? i : -1).filter(i => i >= 0).sort((a, b) => this.inv(S, a) - this.inv(S, b)); const sold = [];
      for (const i of mine){ if (S.m[p] >= v) break; S.m[p] += Math.round(this.inv(S, i)/2); S.own[i] = -1; S.lv[i] = 0; if (S.fest === i) S.fest = -1; sold.push(MB_T[i].n); }
      if (sold.length) S.sold = sold.slice(0, 3).join("·"); this.monoCheck(S); }
    if (S.m[p] >= v){ S.m[p] -= v; if (q >= 0) S.m[q] += v; return true; }
    if (q >= 0) S.m[q] += S.m[p]; S.m[p] = 0; S.out.push(p); S.own = S.own.map(o => o === p ? -1 : o); S.lv = S.lv.map((l, i) => S.own[i] < 0 ? 0 : l); this.monoCheck(S); return false; },
  /* 라인 독점 · 관광지 독점 확인 (새로 독점하면 알려줘요) */
  monoCheck(S, p){ let got = -1;
    MB_LINE.forEach((L, s) => { const o = S.own[L[0]], all = o >= 0 && L.every(i => S.own[i] === o); const nv = all ? o : -1; if (nv >= 0 && S.mono[s] !== nv) got = s; S.mono[s] = nv; });
    if (p != null){ const T4 = MB_T.map((t, i) => t.k === "tour" ? i : -1).filter(i => i >= 0); if (T4.every(i => S.own[i] === p)){ S.win = p; S.wr = "tour"; } }
    return got; },
  /* ---- 칸에 섰을 때 ---- */
  land(S, p, R){ const i = S.pos[p], t = MB_T[i];
    if (t.k === "city" || t.k === "tour"){
      if (S.own[i] < 0){ S.ph = S.m[p] >= t.p ? "buy" : "done"; return `${t.e} ${t.n} 도착!${S.ph === "done" ? " (돈이 모자라요)" : ""}`; }
      if (S.own[i] === p){ const L = S.lv[i] + 1; S.ph = t.k === "city" && L <= 4 && S.m[p] >= this.bcost(i, L) ? "build" : "done"; return `${t.e} 내 도시 ${t.n}`; }
      const v = this.toll(S, i), o = S.own[i];
      if (S.angel[p]){ S.angel[p] = 0; S.ph = this.canTake(S, p, i) ? "take" : "done"; return `😇 천사 카드로 ${t.n} 통행료 ${v} 면제!`; }
      const ok = this.pay(S, p, o, v); if (!ok) { S.ph = "done"; return `💥 통행료 ${v}을 못 내서 파산!`; }
      S.ph = this.canTake(S, p, i) ? "take" : "done"; return `💸 ${t.n} 통행료 ${v}${S.sold ? ` (${S.sold} 팔았어요)` : ""}`; }
    if (t.k === "key"){ const k = MB_KEY[Math.floor(R()*MB_KEY.length)], v = k[1]; S.key = k[0]; S.ph = "done";
      if (v === "m"){ if (k[2] > 0) S.m[p] += k[2]; else this.pay(S, p, -1, -k[2]); }
      else if (v === "bd"){ for (const q of this.alive(S)) if (q !== p){ const x = Math.min(50, S.m[q]); S.m[q] -= x; S.m[p] += x; } }
      else if (v === "go"){ S.pos[p] = 0; S.m[p] += 300; }
      else if (v === "angel") S.angel[p] = 1;
      else if (v === "storm"){ let best = -1; S.own.forEach((o, j) => { if (o >= 0 && o !== p && S.lv[j] > 0 && S.lv[j] < 4 && (best < 0 || this.inv(S, j) > this.inv(S, best))) best = j; }); if (best >= 0){ S.lv[best]--; return `🔑 ${k[0]} → ${MB_T[best].n} 한 층 내려갔어요`; } return `🔑 ${k[0]} → 다행히 무너질 건물이 없어요`; }
      else if (v === "bk"){ S.pos[p] = (i + MB_N - 3) % MB_N; return `🔑 ${k[0]} → ${this.land(S, p, R)}`; }
      else if (v === "fly"){ S.pos[p] = 24; return `🔑 ${k[0]} → ${this.land(S, p, R)}`; }
      else if (v === "fest"){ if (S.pos[p] > 16) S.m[p] += 300; S.pos[p] = 16; return `🔑 ${k[0]} → ${this.land(S, p, R)}`; }
      return `🔑 ${k[0]}`; }
    if (t.k === "island"){ S.isl[p] = 3; S.db = 0; S.ph = "done"; return "🏝️ 무인도에 갇혔어요! 더블이 나와야 탈출"; }
    if (t.k === "fest"){ const mine = S.own.some((o, j) => o === p && MB_T[j].k === "city"); S.ph = mine ? "fest" : "done"; return mine ? "🎊 세계 축제! 축제를 열 내 도시를 눌러요" : "🎊 세계 축제 — 아직 내 도시가 없어요"; }
    if (t.k === "fly"){ S.ph = "fly"; return "✈️ 세계 여행! 가고 싶은 칸을 눌러요"; }
    if (t.k === "tax"){ const v = Math.round(this.worth(S, p)*.1/10)*10; this.pay(S, p, -1, v); S.ph = "done"; return `🧾 국세청: 재산의 10%, ${v}을 냈어요`; }
    S.ph = "done"; return ""; },
  canTake(S, p, i){ return S.own[i] >= 0 && S.own[i] !== p && MB_T[i].k === "city" && S.lv[i] < 4 && S.m[p] >= this.takeCost(S, i); },
  /* 말을 움직여요(출발점 지나면 월급) */
  go(S, p, to){ const from = S.pos[p]; if (to < from || (to === 0 && from)) { S.m[p] += 300; S.pay0 = 1; } S.pos[p] = to; },
  act(S, p, a, R){
    S.sold = null; S.key = null; S.pay0 = 0; let got = -1;
    if (a.k === "roll" || a.k === "escape"){ if (S.ph !== "roll") return false;
      if (a.k === "escape"){ if (!S.isl[p] || S.m[p] < 200) return false; S.m[p] -= 200; S.isl[p] = 0; }
      const d = [1 + Math.floor(R()*6), 1 + Math.floor(R()*6)], dbl = d[0] === d[1]; S.d = d; const from = S.pos[p];
      if (S.isl[p]){ if (!dbl){ S.isl[p]--; S.last = S.isl[p] ? `🏝️ 탈출 실패… (${S.isl[p]}번 남음)` : "🏝️ 탈출 실패… 다음 차례엔 나가요"; if (!S.isl[p]) S.isl[p] = 0; bgFx(S, {k: "roll", d, p, from, mid: from, say: S.last, snd: "bad"}); this.next(S); return true; }
        S.isl[p] = 0; S.db = 0; }
      else { S.db = dbl ? S.db + 1 : 0;
        if (S.db >= 3){ S.pos[p] = 8; S.isl[p] = 3; S.db = 0; S.last = "🎲 더블 세 번! 🏝️ 무인도로 가요"; bgFx(S, {k: "roll", d, p, from, mid: from, say: S.last, snd: "bad"}); this.next(S); return true; } }
      this.go(S, p, (from + d[0] + d[1]) % MB_N); const mid = S.pos[p];
      let say = (S.pay0 ? "💰 월급 300! " : "") + this.land(S, p, R);
      if (S.win < 0 && !S.out.includes(p)) got = this.monoCheck(S, p);
      S.last = say; if (S.out.includes(p) || S.ph === "done") this.after(S, p);
      bgFx(S, {k: "roll", d, p, from, mid, key: S.key, mono: got, say: say || null, snd: "pt"}); return true; }
    const i = S.pos[p];
    if (a.k === "buy"){ if (S.ph !== "buy") return false; const t = MB_T[i]; if (S.m[p] < t.p) return false; S.m[p] -= t.p; S.own[i] = p; S.lv[i] = 0;
      got = this.monoCheck(S, p); S.last = `🚩 ${t.n}을(를) 샀어요!`;
      if (S.win < 0 && t.k === "city" && S.m[p] >= this.bcost(i, 1)) S.ph = "build"; else this.after(S, p);
      bgFx(S, {k: "buy", i, p, mono: got, say: S.last, snd: "gold"}); return true; }
    if (a.k === "build"){ if (S.ph !== "build") return false; const L = S.lv[i] + 1, c = this.bcost(i, L); if (L > 4 || S.m[p] < c) return false;
      S.m[p] -= c; S.lv[i] = L; S.last = `${MB_BLD[L]} ${MB_T[i].n}에 ${MB_BLDN[L]}!`; this.after(S, p); bgFx(S, {k: "build", i, p, lv: L, say: S.last, snd: "gold"}); return true; }
    if (a.k === "take"){ if (S.ph !== "take" || !this.canTake(S, p, i)) return false; const o = S.own[i], c = this.takeCost(S, i);
      S.m[p] -= c; S.m[o] += c; S.own[i] = p; got = this.monoCheck(S, p); S.last = `🤝 ${MB_T[i].n} 인수 성공! (${c})`; this.after(S, p);
      bgFx(S, {k: "take", i, p, from: o, mono: got, say: S.last, snd: "gold"}); return true; }
    if (a.k === "fly"){ if (S.ph !== "fly") return false; const to = a.i | 0; if (to < 0 || to >= MB_N || to === 24) return false; const from = S.pos[p];
      this.go(S, p, to); let say = `✈️ ${MB_T[to].n}(으)로 슝! ` + (S.pay0 ? "💰 월급 300! " : "") + this.land(S, p, R); if (S.win < 0) got = this.monoCheck(S, p);
      S.last = say; if (S.out.includes(p) || S.ph === "done") this.after(S, p); bgFx(S, {k: "fly", p, from, mid: to, mono: got, say, snd: "jump"}); return true; }
    if (a.k === "fest"){ if (S.ph !== "fest") return false; const j = a.i | 0; if (S.own[j] !== p || MB_T[j].k !== "city") return false; S.fest = j;
      S.last = `🎊 ${MB_T[j].n}에서 세계 축제! 통행료 2배`; this.after(S, p); bgFx(S, {k: "fest", i: j, say: S.last, snd: "gold"}); return true; }
    if (a.k === "pass"){ if (!["buy", "build", "take", "fest", "fly"].includes(S.ph)) return false; S.last = ""; this.after(S, p); bgFx(S, {k: "pass"}); return true; }
    return false; },
  after(S, p){ const al = this.alive(S); if (S.win >= 0) return; if (al.length <= 1){ S.win = al[0]; S.wr = "last"; return; }
    if (!S.out.includes(p) && S.db > 0 && S.db < 3 && !S.isl[p]){ S.ph = "roll"; S.last += " · 🎲 더블! 한 번 더"; return; } this.next(S); },
  over(S){ if (S.win < 0) return null; const rank = Array.from({length: S.n}, (_, i) => i).sort((a, b) => (S.out.includes(a) - S.out.includes(b)) || this.worth(S, b) - this.worth(S, a));
    return {w: S.win, rank, txt: S.wr === "tour" ? "🏝️ 관광지 독점 승리!" : `가장 부자! 💰 ${this.worth(S, S.win).toLocaleString()}`}; },
  pinfo(S, i){ return S ? (S.out.includes(i) ? "💥 파산" : `💰${S.m[i].toLocaleString()} · 🏠${S.own.filter(o => o === i).length}${S.isl[i] ? " · 🏝️" : ""}${S.angel[i] ? " · 😇" : ""}`) : ""; },
  ai(S, p, R, X){ const i = S.pos[p], keep = [300, 600, 900][X.lv], m = S.m[p];
    if (S.ph === "roll") return S.isl[p] && m > 1500 && R() < .5 ? {k: "escape"} : {k: "roll"};
    if (S.ph === "buy") return m - MB_T[i].p >= keep*(R() < .25 ? 0 : 1) || MB_T[i].k === "tour" ? (m >= MB_T[i].p ? {k: "buy"} : {k: "pass"}) : {k: "pass"};
    if (S.ph === "build") return m - this.bcost(i, S.lv[i] + 1) >= keep*1.2 ? {k: "build"} : {k: "pass"};
    if (S.ph === "take") return m - this.takeCost(S, i) >= keep*1.6 && R() < .75 ? {k: "take"} : {k: "pass"};
    if (S.ph === "fest"){ let b = -1; S.own.forEach((o, j) => { if (o === p && MB_T[j].k === "city" && (b < 0 || this.toll(S, j) > this.toll(S, b))) b = j; }); return b >= 0 ? {k: "fest", i: b} : {k: "pass"}; }
    if (S.ph === "fly"){ let b = -1, bv = -1; MB_T.forEach((t, j) => { if (j === 24) return; let v = -1;
        if (S.own[j] === p && t.k === "city" && S.lv[j] < 4) v = 50 + this.price(j) - S.lv[j]*20; else if (S.own[j] < 0 && (t.k === "city" || t.k === "tour") && m - t.p >= keep) v = 40 + (t.k === "tour" ? 200 : this.price(j)/4); else if (j === 0) v = 30;
        if (v > bv){ bv = v; b = j; } }); return {k: "fly", i: b < 0 ? 0 : b}; }
    return null; },
  /* ---- 화면 ---- */
  start(S, ui){ ui.fx0 = 0; },
  live(S, ui){ if (ui.dirty3){ ui.dirty3 = 0; return true; } return !!(ui.fx && (ui.fxT || 0) < this.fxLen(ui.fx) + 60); },
  fxLen(fx){ if (!fx) return 0; if (fx.k === "roll") return 46 + Math.max(0, ((fx.mid - fx.from + MB_N) % MB_N))*11 + 40; if (fx.k === "fly") return 70; return fx.mono >= 0 ? 150 : 60; },
  /* 말 위치(애니메이션 중이면 가는 길 위) → {i, j, u, hop}: i에서 j로 u만큼 */
  where(S, q, ui){ const fx = ui.fx, T = ui.fxT || 0;
    if (!fx || fx.p !== q || (fx.k !== "roll" && fx.k !== "fly")) return {i: S.pos[q], j: S.pos[q], u: 0, hop: 0};
    if (fx.k === "fly"){ const u = Math.min(1, T/55); return u >= 1 ? {i: S.pos[q], j: S.pos[q], u: 0, hop: 0} : {i: fx.from, j: fx.mid, u, hop: 3.2, fly: 1}; }
    const steps = (fx.mid - fx.from + MB_N) % MB_N; if (T < 46) return {i: fx.from, j: fx.from, u: 0, hop: 0};
    const k = (T - 46)/11, n = Math.floor(k); if (n >= steps){ const t2 = (T - 46 - steps*11)/24; return S.pos[q] !== fx.mid && t2 < 1 ? {i: fx.mid, j: S.pos[q], u: Math.max(0, t2), hop: 2.2, fly: 1} : {i: S.pos[q], j: S.pos[q], u: 0, hop: 0}; }
    const a = (fx.from + n) % MB_N; return {i: a, j: (a + 1) % MB_N, u: k - n, hop: .55}; },
  /* 지금 내가 고를 수 있는 칸(✈️·🎊) */
  pickable(S, me){ if (S.t !== me || S.win >= 0) return null; if (S.ph === "fly") return MB_T.map((t, i) => i !== 24 ? i : -1).filter(i => i >= 0);
    if (S.ph === "fest") return S.own.map((o, i) => o === me && MB_T[i].k === "city" ? i : -1).filter(i => i >= 0); return null; },
  draw(g, S, me, A, ui, X){
    let C = null;   // 판 가운데 화면 위치
    if (typeof MB3D !== "undefined"){
      if (MB3D.st === 0) MB3D.load(() => { ui.dirty3 = 1; });
      if (MB3D.st === 2){ try { C = MB3D.draw(g, A, S, me, ui, this, NG.k || 1); } catch(e){ console.warn("[3D 세계 여행]", e); MB3D.st = -1; C = null; } }
    }
    if (!C) C = this.draw2D(g, S, me, A, ui);
    this.hud(g, S, me, A, ui, X, C);
  },
  /* 가운데 정보·단추 (3D·2D 같이) */
  hud(g, S, me, A, ui, X, C){
    const cx = C.x, cy = C.y, cw = Math.min(C.w, 520), fx = ui.fx, T = ui.fxT || 0, busy = this.live(S, ui) && fx && (fx.k === "roll" || fx.k === "fly") && T < this.fxLen(fx) - 30;
    /* 바퀴 · 소식 */
    BGD.box(g, A.x + 8, A.y + 8, 178, 36, 18, "rgba(20,12,50,.75)"); outlined(g, `🌏 ${Math.min(15, S.round)} / 15 바퀴`, A.x + 97, A.y + 26, 19, "#ffe066");
    if (S.last && !busy){ g.font = `bold 19px ${BGD.F}`; let t = S.last; while (g.measureText(t).width > cw - 40 && t.length > 4) t = t.slice(0, -2); if (t !== S.last) t += "…";
      const tw = Math.min(cw, g.measureText(t).width + 44), my = cy + 118; BGD.box(g, cx - tw/2, my, tw, 44, 22, "rgba(255,255,255,.93)", "rgba(0,0,0,.15)"); BGD.txt(g, t, cx, my + 22, 19, "#2b2350", "center", "bold "); }
    /* 지금 선 도시 카드 */
    const myT = S.t === me && S.win < 0 && !busy, i = S.pos[me], t = MB_T[i];
    ui.bt = []; const bw = Math.min(190, cw/2 - 10), bh = 64, by = cy;
    if (myT && ["buy", "build", "take"].includes(S.ph)){ const L = S.lv[i], card = {x: cx - 160, y: cy - 175, w: 320, h: 150};
      g.save(); BGD.shadow(g, true, 18, 6); BGD.box(g, card.x, card.y, card.w, card.h, 18, "#fffdf5"); g.restore();
      BGD.box(g, card.x, card.y, card.w, 40, 18, this.col[S.own[i] >= 0 ? S.own[i] : me] || "#748ffc"); outlined(g, `${t.e} ${t.n}`, cx, card.y + 21, 22);
      const L2 = S.ph === "build" ? L + 1 : L, ln = (k, s, c = "#495057") => BGD.txt(g, s, cx, card.y + 32 + k*30, 18, c, "center", "bold ");
      if (S.ph === "buy") { ln(1, `땅값 ${t.p.toLocaleString()}`); ln(2, t.k === "tour" ? "🏝️ 관광지: 많이 가질수록 통행료 ↑" : `통행료 ${Math.round(t.p*.3/10)*10} → 랜드마크 ${Math.round(t.p*5.5/10)*10}`, "#868e96"); ln(3, `내 돈 ${S.m[me].toLocaleString()}`, "#2b8a3e"); }
      if (S.ph === "build"){ ln(1, `${MB_BLD[L2]} ${MB_BLDN[L2]} 짓기 ${this.bcost(i, L2).toLocaleString()}`); ln(2, `통행료 ${this.toll(S, i).toLocaleString()} → ${(Math.round(this.price(i)*[.3, .9, 2, 3.4, 5.5][L2]/10)*10).toLocaleString()}`, "#e8590c"); ln(3, `내 돈 ${S.m[me].toLocaleString()}`, "#2b8a3e"); }
      if (S.ph === "take"){ ln(1, `${MB_BLD[L]} ${MB_BLDN[L]} · 인수 ${this.takeCost(S, i).toLocaleString()}`); ln(2, "인수하면 이 도시가 내 것!", "#c2255c"); ln(3, `내 돈 ${S.m[me].toLocaleString()}`, "#2b8a3e"); } }
    const two = (k, txt, c) => ui.bt.push({k, x: cx - bw - 6, y: by, w: bw, h: bh, t: txt, p: 1, c}, {k: "pass", x: cx + 6, y: by, w: bw, h: bh, t: "그냥 가기"});
    if (myT && S.ph === "roll"){ ui.bt.push({k: "roll", x: cx - 95, y: by - 20, w: 190, h: 86, t: S.isl[me] ? "🎲 더블 노리기" : "🎲 굴리기", p: 1, c: "#e64980"});
      if (S.isl[me] && S.m[me] >= 200) ui.bt.push({k: "escape", x: cx - 95, y: by + 74, w: 190, h: 48, t: "💸 200 내고 탈출"}); }
    if (myT && S.ph === "buy") two("buy", `🚩 사기 ${t.p.toLocaleString()}`, "#20c997");
    if (myT && S.ph === "build") two("build", `${MB_BLD[S.lv[i] + 1]} 짓기 ${this.bcost(i, S.lv[i] + 1).toLocaleString()}`, "#f76707");
    if (myT && S.ph === "take") two("take", `🤝 인수 ${this.takeCost(S, i).toLocaleString()}`, "#d6336c");
    if (myT && (S.ph === "fly" || S.ph === "fest")){ BGD.box(g, cx - 210, by - 6, 420, 48, 24, "rgba(20,12,50,.8)"); outlined(g, S.ph === "fly" ? "✈️ 판에서 가고 싶은 칸을 눌러요" : "🎊 축제를 열 내 도시를 눌러요", cx, by + 18, 20, "#ffe066");
      ui.bt.push({k: "pass", x: cx - 80, y: by + 52, w: 160, h: 46, t: S.ph === "fly" ? "안 갈래요" : "그냥 가기"}); }
    ui.bt.forEach(q => BGD.btn(g, q));
    /* 🎉 라인 독점 · 🔑 황금 열쇠 큰 알림 */
    if (fx && fx.mono >= 0 && T > (fx.k === "roll" ? this.fxLen(fx) - 150 : 0) && T < this.fxLen(fx) + 60){ const k = Math.min(1, (T - (fx.k === "roll" ? this.fxLen(fx) - 150 : 0))/14);
      g.save(); g.globalAlpha = Math.min(1, k); g.translate(cx, cy - 10); g.scale(.6 + .4*k, .6 + .4*k);
      BGD.box(g, -230, -70, 460, 140, 30, BGD.lg(g, 0, -70, 0, 70, ["#ffe066", "#f59f00"]), "#fff", 5); outlined(g, "🎉 라인 독점!", 0, -18, 46, "#c92a2a", "#fff"); outlined(g, "이 줄 통행료 2배", 0, 38, 26, "#5f3dc4", "#fff"); g.restore();
      for (let k2 = 0; k2 < 26; k2++){ const a = k2*0.7 + T*.05, r = 60 + ((T*3 + k2*37) % 220); g.fillStyle = ["#ffd43b", "#ff6b6b", "#4dabf7", "#69db7c", "#f783ac"][k2 % 5]; g.globalAlpha = Math.max(0, 1 - r/280); g.fillRect(cx + Math.cos(a)*r, cy + Math.sin(a)*r*.7, 7, 7); } g.globalAlpha = 1; }
    if (fx && fx.key && fx.k === "roll" && T > this.fxLen(fx) - 40 && T < this.fxLen(fx) + 50){ BGD.box(g, cx - 200, cy - 120, 400, 70, 20, "#fff3bf", "#f59f00", 4); outlined(g, fx.key.length > 22 ? fx.key.slice(0, 22) + "…" : fx.key, cx, cy - 85, 21, "#5f3dc4", "#fff"); }
  },
  /* 2D 판(3D가 안 되는 기기) */
  sq2(b, i){ const c = b.s/10.5, cc = c*1.75, L = b.x, T = b.y, s = b.s; let x, y, w = c, h = c;
    if (i % 8 === 0){ w = h = cc; const k = i/8; x = k === 0 || k === 3 ? L + s - cc : L; y = k <= 1 ? T + s - cc : T; return {x, y, w, h}; }
    if (i < 8){ x = L + s - cc - i*c; y = T + s - cc; h = cc; } else if (i < 16){ x = L; y = T + s - cc - (i - 8)*c; w = cc; } else if (i < 24){ x = L + cc + (i - 17)*c; y = T; h = cc; } else { x = L + s - cc; y = T + cc + (i - 25)*c; w = cc; }
    return {x, y, w, h}; },
  draw2D(g, S, me, A, ui){ const s = Math.min(A.w, A.h) - 10, b = {x: A.x + (A.w - s)/2, y: A.y + (A.h - s)/2, s}; ui.b2 = b;
    g.save(); BGD.shadow(g, true, 24, 8); BGD.box(g, b.x - 6, b.y - 6, s + 12, s + 12, 18, "#9be3ef"); g.restore();
    const SC = ["#ff922b", "#f06595", "#4dabf7", "#51cf66"], pk = this.pickable(S, me) || [];
    for (let i = 0; i < MB_N; i++){ const {x, y, w, h} = this.sq2(b, i), t = MB_T[i], o = S.own[i], m = Math.min(w, h);
      BGD.box(g, x + 1.5, y + 1.5, w - 3, h - 3, 6, i % 8 === 0 ? "#ffe066" : t.k === "key" ? "#fff3bf" : "#fff", o >= 0 ? this.col[o] : "rgba(0,0,0,.18)", o >= 0 ? 4 : 1);
      if (t.k === "city" || t.k === "tour"){ g.fillStyle = t.k === "tour" ? "#20c997" : SC[MB_SIDE(i)]; g.fillRect(x + 3, y + 3, w - 6, m*.14); }
      outlined(g, t.e, x + w/2, y + h*.42, m*.34); BGD.txt(g, t.n, x + w/2, y + h*.72, Math.min(13, m*.2), "#343a40");
      if (o >= 0) BGD.txt(g, MB_BLD[S.lv[i]] + (S.fest === i ? "🎊" : ""), x + w/2, y + h*.9, Math.min(13, m*.2));
      if (pk.includes(i)){ g.lineWidth = 4; g.strokeStyle = "#ffd43b"; rrect(g, x + 2, y + 2, w - 4, h - 4, 6); g.stroke(); } }
    for (let q = 0; q < S.n; q++){ if (S.out.includes(q)) continue; const W2 = this.where(S, q, ui), a = this.sq2(b, W2.i), c2 = this.sq2(b, W2.j), u = W2.u;
      const x = a.x + a.w/2 + (c2.x + c2.w/2 - a.x - a.w/2)*u + (q % 2 - .5)*16, y = a.y + a.h/2 + (c2.y + c2.h/2 - a.y - a.h/2)*u + (Math.floor(q/2) - .5)*14 - Math.sin(Math.PI*u)*W2.hop*14;
      BGD.disc(g, x, y, 13, this.col[q]); outlined(g, ["🐯", "🐰", "🐶", "🐱"][q], x, y, 15); }
    const fx = ui.fx; if (fx && fx.k === "roll" && (ui.fxT || 0) < 46){ [0, 1].forEach(k => { BGD.tile(g, b.x + s/2 - 70 + k*80, b.y + s/2 - 140, 60, 60, "#fff", "#495057", 12); outlined(g, String(1 + Math.floor(Math.random()*6)), b.x + s/2 - 40 + k*80, b.y + s/2 - 110, 30, "#212529"); }); }
    else if (S.d){ [0, 1].forEach(k => { BGD.tile(g, b.x + s/2 - 70 + k*80, b.y + s/2 - 140, 60, 60, "#fff", "#495057", 12); outlined(g, String(S.d[k]), b.x + s/2 - 40 + k*80, b.y + s/2 - 110, 30, S.d[k] === 1 ? "#e03131" : "#212529"); }); }
    return {x: b.x + s/2, y: b.y + s/2 + 30, w: s*.7, h: s*.7}; },
  tap(S, me, px, py, A, ui){ for (const q of ui.bt || []) if (BGD.hit(q, px, py)) return {k: q.k};
    const pk = this.pickable(S, me); if (!pk) return null; let i = -1;
    if (typeof MB3D !== "undefined" && MB3D.st === 2) i = MB3D.pick(px, py, A); else if (ui.b2){ for (let k = 0; k < MB_N; k++){ const r = this.sq2(ui.b2, k); if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h){ i = k; break; } } }
    return pk.includes(i) ? {k: S.ph === "fly" ? "fly" : "fest", i} : null; }
});

/* ---------------- 🀫 숫자 타일 (루미큐브 같은) ---------------- */
const RK_C = ["#e03131", "#1971c2", "#f08c00", "#212529"];
BG.def({
  id: "rk", e: "🧮", n: "숫자 타일", like: "루미큐브 같은 게임", time: "20분", min: 2, max: 4, col: ["#ff6b6b", "#4dabf7", "#ffa94d", "#adb5bd"], hidden: true,
  d: "같은 숫자 모으기·같은 색 연속 숫자로 타일을 내려놓아요! 먼저 다 내면 승리",
  rules: ["묶음은 두 가지: <b>같은 숫자·다른 색 3~4개</b> (예: 🔴7 🔵7 🟠7) 또는 <b>같은 색·이어지는 숫자 3개 이상</b> (예: 🔵4 🔵5 🔵6).", "타일을 눌러 고르고 <b>📦 묶음 만들기</b> → 다 만들었으면 <b>⬇️ 내려놓기</b>. 처음 내려놓을 때는 숫자 합이 <b>30 이상</b>이어야 해요.", "한 번 내려놓은 뒤에는 판 위 묶음에 내 타일을 <b>붙일 수</b> 있어요(타일 고르고 묶음 누르기).", "아무것도 못 내면 <b>🂠 한 장 가져오기</b>. 냈으면 <b>✅ 차례 끝</b>.", "타일을 먼저 <b>모두 내려놓으면</b> 이겨요!"],
  num: id => id % 13 + 1, colr: id => Math.floor(id % 52/13),
  setup(n, R){ const D = BG.shuffle(Array.from({length: 104}, (_, i) => i), R); const h = Array.from({length: n}, () => D.splice(0, 14)); return {n, h, d: D, tb: [], t: 0, melt: Array(n).fill(0), put: 0, pass: 0, win: -1}; },
  turn: S => S.win >= 0 ? -1 : S.t,
  valid(ids){ if (ids.length < 3) return false; const N = ids.map(this.num), C = ids.map(this.colr);
    if (N.every(x => x === N[0]) && ids.length <= 4 && new Set(C).size === C.length) return true;
    if (C.every(x => x === C[0])){ const s = N.slice().sort((a, b) => a - b); return s.every((v, i) => !i || v === s[i - 1] + 1); } return false; },
  sortSet(ids){ return ids.slice().sort((a, b) => this.num(a) - this.num(b) || this.colr(a) - this.colr(b)); },
  sum(ids){ return ids.reduce((a, x) => a + this.num(x), 0); },
  next(S){ S.t = (S.t + 1) % S.n; S.put = 0; },
  act(S, p, a){
    const H = S.h[p], has = ids => ids.every(x => H.includes(x)) && new Set(ids).size === ids.length;
    if (a.k === "meld"){ if (!Array.isArray(a.sets) || !a.sets.length) return false; const all = a.sets.flat(); if (!has(all) || !a.sets.every(s => this.valid(s))) return false;
      if (!S.melt[p] && this.sum(all) < 30) return false; S.h[p] = H.filter(x => !all.includes(x)); a.sets.forEach(s => S.tb.push(this.sortSet(s))); S.melt[p] = 1; S.put = 1; S.pass = 0;
      if (!S.h[p].length) S.win = p; bgFx(S, {k: "meld", say: `⬇️ ${all.length}개 내려놓기!`, snd: "gold"}); return true; }
    if (a.k === "add"){ if (!S.melt[p] || !has(a.ids || []) || !S.tb[a.s]) return false; const ns = S.tb[a.s].concat(a.ids); if (!this.valid(ns)) return false;
      S.tb[a.s] = this.sortSet(ns); S.h[p] = H.filter(x => !a.ids.includes(x)); S.put = 1; S.pass = 0; if (!S.h[p].length) S.win = p; bgFx(S, {k: "add", s: a.s, snd: "pt"}); return true; }
    if (a.k === "draw"){ if (S.put) return false; if (S.d.length) H.push(S.d.pop()); else S.pass++; if (S.pass >= S.n){ const sc = S.h.map(h => this.sum(h)); S.win = sc.indexOf(Math.min(...sc)); } this.next(S); bgFx(S, {k: "draw", snd: "pt"}); return true; }
    if (a.k === "end"){ if (!S.put) return false; this.next(S); bgFx(S, {k: "end"}); return true; }
    return false; },
  over(S){ if (S.win < 0) return null; const rank = Array.from({length: S.n}, (_, i) => i).sort((a, b) => this.sum(S.h[a]) - this.sum(S.h[b])); return {w: S.win, rank, txt: "타일을 모두 내려놓았어요!"}; },
  view(S, p){ const V = JSON.parse(JSON.stringify(S)); V.h = S.h.map((h, q) => q === p ? h : h.map(() => -1)); V.d = S.d.map(() => -1); return V; },
  pinfo(S, i){ return S ? `🧮 ${S.h[i].length}개${S.melt[i] ? "" : " · 첫 30점 전"}` : ""; },
  findSets(H){ const sets = [], used = new Set();
    for (let c = 0; c < 4; c++){ const byN = {}; H.filter(x => this.colr(x) === c).forEach(x => { if (!byN[this.num(x)]) byN[this.num(x)] = x; });
      let run = []; for (let v = 1; v <= 14; v++){ if (byN[v] != null && !used.has(byN[v])) run.push(byN[v]); else { if (run.length >= 3){ sets.push(run.slice()); run.forEach(x => used.add(x)); } run = []; } } }
    for (let v = 13; v >= 1; v--){ const byC = {}; H.filter(x => this.num(x) === v && !used.has(x)).forEach(x => { if (byC[this.colr(x)] == null) byC[this.colr(x)] = x; }); const L = Object.values(byC); if (L.length >= 3){ sets.push(L); L.forEach(x => used.add(x)); } }
    return sets; },
  ai(S, p, R, X){ const H = S.h[p];
    if (!S.put || S.melt[p]){ const sets = this.findSets(H); if (sets.length && !S.put || (sets.length && S.melt[p])){ const sum = this.sum(sets.flat()); if (S.melt[p] || sum >= 30) return {k: "meld", sets}; } }
    if (S.melt[p] && X.lv > 0) for (const x of H) for (let s = 0; s < S.tb.length; s++) if (this.valid(S.tb[s].concat([x]))) return {k: "add", s, ids: [x]};
    return S.put ? {k: "end"} : {k: "draw"}; },
  tileDraw(g, id, x, y, w, h, sel){ g.save(); if (sel) BGD.shadow(g, true, 16, 0, "#ffe066"); if (id < 0){ BGD.tile(g, x, y, w, h, "#fff3bf", "#e9ecef", 8); g.restore(); return; }
    BGD.tile(g, x, y, w, h, BGD.lg(g, x, y, x, y + h, ["#fffdf5", "#f1e9d2"]), sel ? "#ffd43b" : "#ced4da", 8); g.restore();
    BGD.txt(g, String(this.num(id)), x + w/2, y + h*.44, h*.45, RK_C[this.colr(id)], "center", "bold "); g.fillStyle = RK_C[this.colr(id)]; g.beginPath(); g.arc(x + w/2, y + h*.8, h*.07, 0, 7); g.fill(); },
  draw(g, S, me, A, ui, X){
    BGD.felt(g, A.x + 4, A.y + 4, A.w - 8, A.h*.62, 24, "#2b6e4f");
    ui.sets = ui.sets || []; ui.selH = (ui.selH || []).filter(x => (S.h[me] || []).includes(x));
    const staged = new Set(ui.sets.flat());
    const tw = Math.min(42, A.w/26), th = tw*1.35; let x = A.x + 20, y = A.y + 20; ui.tbHit = [];
    S.tb.forEach((s, si) => { const w = s.length*(tw + 2) + 10; if (x + w > A.x + A.w - 16){ x = A.x + 20; y += th + 14; }
      BGD.box(g, x - 5, y - 5, w, th + 10, 10, "rgba(0,0,0,.18)"); s.forEach((id, k) => this.tileDraw(g, id, x + k*(tw + 2), y, tw, th)); ui.tbHit.push({x: x - 5, y: y - 5, w, h: th + 10, s: si}); x += w + 12; });
    ui.sets.forEach((s, si) => { const w = s.length*(tw + 2) + 10; if (x + w > A.x + A.w - 16){ x = A.x + 20; y += th + 14; } BGD.box(g, x - 5, y - 5, w, th + 10, 10, "rgba(255,212,59,.25)", "#ffd43b", 2); s.forEach((id, k) => this.tileDraw(g, id, x + k*(tw + 2), y, tw, th)); x += w + 12; });
    if (!S.tb.length && !ui.sets.length) outlined(g, "판이 비어 있어요 · 묶음을 만들어 내려놓아요", A.x + A.w/2, A.y + A.h*.3, 22, "#c3fae8");
    outlined(g, `🂠 남은 타일 ${S.d.length}`, A.x + A.w - 110, A.y + A.h*.62 - 22, 17, "#c3fae8");
    const H = (S.h[me] || []).filter(x => !staged.has(x)).sort((a, b) => this.colr(a) - this.colr(b) || this.num(a) - this.num(b)), hw = Math.min(54, (A.w - 30)/Math.max(14, Math.ceil(H.length/2)) - 4), hh = hw*1.35, per = Math.floor((A.w - 30)/(hw + 4));
    const ry = A.y + A.h*.62 + 14; BGD.wood(g, A.x + 4, ry - 6, A.w - 8, Math.ceil(H.length/per)*(hh + 8) + 12, 14); ui.hand = [];
    H.forEach((id, i) => { const xx = A.x + 14 + (i % per)*(hw + 4), yy = ry + Math.floor(i/per)*(hh + 8), sl = ui.selH.includes(id); this.tileDraw(g, id, xx, yy - (sl ? 8 : 0), hw, hh, sl); ui.hand.push({x: xx, y: yy, w: hw, h: hh, id}); });
    const my = S.t === me && S.win < 0, by = A.y + A.h - 64, bw = (A.w - 50)/4; ui.bt = [];
    if (my){ const selOk = ui.selH.length >= 3 && this.valid(ui.selH), stSum = this.sum(ui.sets.flat());
      ui.bt.push({k: "mk", x: A.x + 10, y: by, w: bw, h: 58, t: "📦 묶음 만들기", p: selOk, off: !selOk},
        {k: "meld", x: A.x + 20 + bw, y: by, w: bw, h: 58, t: S.melt[me] ? "⬇️ 내려놓기" : `⬇️ 내려놓기 ${stSum}/30`, p: ui.sets.length && (S.melt[me] || stSum >= 30), off: !ui.sets.length, c: "#20c997"},
        {k: ui.sets.length ? "back" : S.put ? "end" : "draw", x: A.x + 30 + bw*2, y: by, w: bw, h: 58, t: ui.sets.length ? "↩️ 되돌리기" : S.put ? "✅ 차례 끝" : "🂠 한 장 가져오기", p: !ui.sets.length && !!S.put, c: "#7950f2"},
        {k: "clr", x: A.x + 40 + bw*3, y: by, w: bw, h: 58, t: "✋ 고르기 취소", off: !ui.selH.length});
      ui.bt.forEach(b => BGD.btn(g, b));
      if (ui.selH.length && S.melt[me]) outlined(g, "판 위 묶음을 누르면 붙여요", A.x + A.w/2, by - 14, 17, "#ffe066"); }
  },
  tap(S, me, px, py, A, ui){
    for (const b of ui.bt || []) if (BGD.hit(b, px, py)){ if (b.off) return null;
      if (b.k === "mk"){ ui.sets.push(ui.selH.slice()); ui.selH = []; return null; }
      if (b.k === "meld"){ const sets = ui.sets; ui.sets = []; return {k: "meld", sets}; }
      if (b.k === "back"){ ui.sets = []; return null; } if (b.k === "clr"){ ui.selH = []; return null; }
      return {k: b.k}; }
    for (const h of ui.hand || []) if (BGD.hit(h, px, py)){ ui.selH = ui.selH.includes(h.id) ? ui.selH.filter(x => x !== h.id) : ui.selH.concat([h.id]); return null; }
    if (ui.selH.length) for (const t of ui.tbHit || []) if (BGD.hit(t, px, py)){ const ids = ui.selH; ui.selH = []; return {k: "add", s: t.s, ids}; }
    return null; },
  bad: (S, p, a) => a.k === "meld" && !S.melt[p] ? "처음엔 숫자 합이 30 이상이어야 해요" : a.k === "add" ? (S.melt[p] ? "그 묶음에는 붙일 수 없어요" : "먼저 30점 이상 내려놓아야 붙일 수 있어요") : "지금은 할 수 없어요"
});
