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
  const C = (e, n, p, c, f) => ({k: "city", e, n, p, c, f}), K = () => ({k: "key", e: "🔑", n: "황금 열쇠", f: "무엇이 나올지 몰라요! 행운 또는 꽝"}), TR = (e, n, c, f) => ({k: "tour", e, n, p: 300, c, f});
  return [{k: "start", e: "🏁", n: "출발", f: "지나갈 때마다 월급 300"},
    C("🐘", "방콕", 100, "태국", "코끼리와 황금 사원의 도시"), C("🍜", "하노이", 120, "베트남", "쌀국수와 오토바이의 도시"), K(), C("🦁", "싱가포르", 140, "싱가포르", "사자 머리 물고기 멀라이언"), TR("🌴", "발리", "인도네시아", "바다와 계단식 논이 아름다운 섬"), C("🐫", "카이로", 160, "이집트", "피라미드가 가까운 나일강 도시"), C("🕌", "이스탄불", 180, "튀르키예", "유럽과 아시아에 걸친 도시"),
    {k: "island", e: "🏝️", n: "무인도", f: "더블이 나와야 탈출!"},
    C("🏺", "아테네", 200, "그리스", "올림픽이 처음 열린 나라의 수도"), K(), C("💃", "마드리드", 220, "스페인", "플라멩코 춤과 축구의 도시"), C("🏛️", "로마", 240, "이탈리아", "콜로세움이 있는 오래된 도시"), TR("🏔️", "알프스", "스위스", "눈 덮인 높은 산맥"), C("🥨", "베를린", 260, "독일", "브란덴부르크 문의 도시"), C("🎡", "런던", 280, "영국", "빅벤과 큰 대관람차"),
    {k: "fest", e: "🎊", n: "세계 축제", f: "내 도시 하나 통행료 2배"},
    C("🗼", "파리", 300, "프랑스", "에펠탑이 있는 예술의 도시"), K(), C("🍁", "토론토", 320, "캐나다", "단풍잎 나라의 큰 도시"), C("⚽", "리우", 340, "브라질", "거대한 예수상과 축제의 도시"), TR("🌺", "하와이", "미국", "화산과 서핑의 섬"), C("🎬", "LA", 360, "미국", "영화 도시 할리우드"), C("🗽", "뉴욕", 380, "미국", "자유의 여신상이 있는 도시"),
    {k: "fly", e: "✈️", n: "세계 여행", f: "가고 싶은 칸으로 날아가요"},
    C("🦘", "시드니", 400, "호주", "오페라 하우스와 캥거루"), K(), C("🗻", "도쿄", 420, "일본", "후지산이 보이는 큰 도시"), TR("🍊", "제주도", "대한민국", "한라산과 귤의 섬"), C("🐼", "베이징", 450, "중국", "만리장성과 판다"), {k: "tax", e: "🧾", n: "국세청", f: "재산의 10%를 세금으로"}, C("🏯", "서울", 500, "대한민국", "우리나라의 수도, 경복궁")];
})();
const MB_N = 32, MB_SIDE = i => Math.floor(((i + MB_N - 1) % MB_N)/8);   // 1~8 → 0줄, 9~16 → 1줄 … (모퉁이 0·8·16·24는 쓰지 않음)
const MB_LINE = [0, 1, 2, 3].map(s => MB_T.map((t, i) => (t.k === "city" || t.k === "tour") && MB_SIDE(i) === s ? i : -1).filter(i => i >= 0));
const MB_BLD = ["🚩", "🏠", "🏢", "🏨", "🗼"], MB_BLDN = ["땅", "별장", "빌딩", "호텔", "랜드마크"], MB_TOLL = [.3, .9, 2, 3.4, 5.5];
const MB_DICE = 54, MB_HOP = 14, MB_SC = ["#ff922b", "#f06595", "#4dabf7", "#51cf66"];   // 주사위 구르는 시간 · 한 칸 뛰는 시간(프레임) · 줄 색
const MB_KEY = [["💰 용돈 200을 받아요", "m", 200], ["🎂 생일! 모두에게 50씩 받아요", "bd"], ["🚑 병원비 150을 내요", "m", -150], ["🏁 출발점으로! 월급도 받아요", "go"],
  ["🔙 뒤로 3칸 가요", "bk"], ["📚 장학금 300을 받아요", "m", 300], ["😇 천사 카드! 다음 통행료 한 번 공짜", "angel"], ["🌪️ 태풍! 친구의 가장 비싼 건물이 한 층 내려가요", "storm"],
  ["✈️ 세계 여행 칸으로 날아가요", "fly"], ["🎊 세계 축제 칸으로 가요", "fest"], ["🎁 복권 당첨! 500", "m", 500], ["🚓 과속 딱지 100을 내요", "m", -100]];
BG.def({
  id: "mb", e: "🌏", n: "세계 여행", like: "부루마블 같은 게임", time: "30분", min: 2, max: 4, col: ["#ff6b6b", "#4dabf7", "#51cf66", "#cc5de8"],
  d: "주사위를 굴려 세계 도시를 사고 건물을 올려요. 한 줄을 다 가지면 라인 독점! 친구가 모두 파산하면 승리!",
  bg: ["#3b2a6b", "#160f33"], aiDelay: 1100,
  rules: ["<b>🎲 굴리기</b>로 주사위 2개를 굴려요. 같은 숫자(더블)면 한 번 더! 더블 세 번이면 🏝️ 무인도로.",
    "빈 도시에 서면 <b>땅</b>을 사고, 내 도시에 서면 <b>🏠 별장 → 🏢 빌딩 → 🏨 호텔 → 🗼 랜드마크</b>를 한 층씩 올려요. 높을수록 통행료가 훨씬 비싸져요.",
    "친구 도시에 서면 통행료를 내요. 그다음 <b>🤝 인수</b>(들인 돈의 두 배)로 빼앗을 수 있어요. 🗼 랜드마크는 인수할 수 없어요!",
    "<b>🎉 라인 독점</b>: 한 줄의 도시·관광지를 모두 가지면 그 줄 통행료가 2배! <b>🏝️ 관광지 4곳</b>(발리·알프스·하와이·제주도)을 다 가지면 바로 승리!",
    "🏝️ 무인도: 더블이 나와야 탈출(또는 200 내고 탈출) · 🎊 세계 축제: 내 도시 하나 통행료 2배 · ✈️ 세계 여행: 가고 싶은 칸을 눌러 날아가요 · 🧾 국세청: 재산의 10%",
    "출발점을 지나면 월급 300! 돈이 모자라면 건물을 반값에 팔아 내고, 그래도 모자라면 파산이에요.",
    "<b>끝나는 법</b>: 친구들이 모두 파산하거나 🏳️ 기권하면, 마지막까지 남은 친구가 이겨요! 12바퀴부터는 📈 물가가 올라 통행료가 조금씩 비싸져요.",
    "아무 칸이나 누르면 그 도시를 가까이서 자세히 볼 수 있어요. 왼쪽 위 <b>🏠 내 재산</b>에서 내 땅·건물·줄 독점 상황을 한눈에 봐요."],
  setup(n){ return {n, pos: Array(n).fill(0), m: Array(n).fill(3000), own: Array(MB_N).fill(-1), lv: Array(MB_N).fill(0), t: 0, ph: "roll", d: [1, 1], db: 0,
    isl: Array(n).fill(0), angel: Array(n).fill(0), out: [], round: 1, last: "", win: -1, fest: -1, mono: [-1, -1, -1, -1], tw: 0}; },
  turn: S => S.win >= 0 ? -1 : S.t,
  /* ---- 값 계산 ---- */
  price: i => MB_T[i].p || 0,
  bcost(i, L){ return Math.round(this.price(i)*[0, .5, 1, 1.5, 2][L]); },              // L층 짓는 값
  inv(S, i){ let v = this.price(i); for (let L = 1; L <= S.lv[i]; L++) v += this.bcost(i, L); return v; },   // 들인 돈
  toll(S, i){ const o = S.own[i]; if (o < 0) return 0; let v;
    if (MB_T[i].k === "tour"){ const c = MB_T.reduce((a, t, k) => a + (t.k === "tour" && S.own[k] === o ? 1 : 0), 0); v = 100*Math.pow(2, c - 1); }
    else v = this.price(i)*MB_TOLL[S.lv[i]];
    if (S.fest === i) v *= 2; if (S.mono[MB_SIDE(i)] === o) v *= 2; v *= this.infl(S); return Math.round(v/10)*10; },
  infl: S => 1 + Math.max(0, S.round - 12)*.08,   // 📈 12바퀴부터 한 바퀴마다 통행료 8%씩
  takeCost(S, i){ return this.inv(S, i)*2; },
  worth(S, p){ return S.m[p] + S.own.reduce((a, o, i) => a + (o === p ? this.inv(S, i) : 0), 0); },
  alive(S){ return Array.from({length: S.n}, (_, i) => i).filter(i => !S.out.includes(i)); },
  /* ---- 차례 넘기기 · 끝 ---- */
  next(S){ S.db = 0; S.ph = "roll"; let q = S.t; for (let k = 0; k < S.n; k++){ q = (q + 1) % S.n; if (!S.out.includes(q)) break; } if (q <= S.t) S.round++; S.t = q; },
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
    if (a.k === "resign"){ if (S.out.includes(p)) return false; S.out.push(p); S.own = S.own.map(o => o === p ? -1 : o); S.lv = S.lv.map((l, j) => S.own[j] < 0 ? 0 : l); if (S.fest >= 0 && S.own[S.fest] < 0) S.fest = -1; this.monoCheck(S);
      S.last = "🏳️ 기권했어요"; S.isl[p] = 0; S.db = 0; const al = this.alive(S); if (al.length <= 1){ S.win = al[0]; S.wr = "last"; } else if (S.t === p) this.next(S); bgFx(S, {k: "resign", p, say: S.last, snd: "bad"}); return true; }
    if (a.k === "pass"){ if (!["buy", "build", "take", "fest", "fly"].includes(S.ph)) return false; S.last = ""; this.after(S, p); bgFx(S, {k: "pass"}); return true; }
    return false; },
  after(S, p){ const al = this.alive(S); if (S.win >= 0) return; if (al.length <= 1){ S.win = al[0]; S.wr = "last"; return; }
    if (!S.out.includes(p) && S.db > 0 && S.db < 3 && !S.isl[p]){ S.ph = "roll"; S.last += " · 🎲 더블! 한 번 더"; return; } this.next(S); },
  over(S){ if (S.win < 0) return null; const rank = Array.from({length: S.n}, (_, i) => i).sort((a, b) => (S.out.includes(a) - S.out.includes(b)) || this.worth(S, b) - this.worth(S, a));
    return {w: S.win, rank, txt: S.wr === "tour" ? "🏝️ 관광지 독점 승리!" : `끝까지 살아남았어요! 💰 ${this.worth(S, S.win).toLocaleString()}`}; },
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
  start(S, ui){ ui.fx0 = 0; ui.info = -1; ui.assets = false; },
  live(S, ui){ if (ui.dirty3){ ui.dirty3 = 0; return true; } if (ui.fx && (ui.fxT || 0) < this.fxLen(ui.fx) + 60) return true;
    if (typeof MB3D !== "undefined" && MB3D.st === 2 && S.win < 0){ ui.idle = ((ui.idle || 0) + 1) % (MB3D.lite() ? 4 : 3); return ui.idle === 0 || MB3D.moving(); }   // 구름·비행기·깃발이 살랑살랑(초당 15~20장)
    return false; },
  fxLen(fx){ if (!fx) return 0; if (fx.k === "roll") return MB_DICE + Math.max(0, ((fx.mid - fx.from + MB_N) % MB_N))*MB_HOP + 44; if (fx.k === "fly") return 80; return fx.mono >= 0 ? 150 : 70; },
  /* 말 위치(애니메이션 중이면 가는 길 위) → {i, j, u, hop}: i에서 j로 u만큼 */
  where(S, q, ui){ const fx = ui.fx, T = ui.fxT || 0;
    if (!fx || fx.p !== q || (fx.k !== "roll" && fx.k !== "fly")) return {i: S.pos[q], j: S.pos[q], u: 0, hop: 0};
    if (fx.k === "fly"){ const u = Math.min(1, T/64); return u >= 1 ? {i: S.pos[q], j: S.pos[q], u: 0, hop: 0} : {i: fx.from, j: fx.mid, u, hop: 3.2, fly: 1}; }
    const steps = (fx.mid - fx.from + MB_N) % MB_N; if (T < MB_DICE) return {i: fx.from, j: fx.from, u: 0, hop: 0};
    const k = (T - MB_DICE)/MB_HOP, n = Math.floor(k); if (n >= steps){ const t2 = (T - MB_DICE - steps*MB_HOP)/28; return S.pos[q] !== fx.mid && t2 < 1 ? {i: fx.mid, j: S.pos[q], u: Math.max(0, t2), hop: 2.2, fly: 1} : {i: S.pos[q], j: S.pos[q], u: 0, hop: 0}; }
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
    const cx = C.x, cy = C.y, cw = Math.min(C.w, 520), fx = ui.fx, T = ui.fxT || 0, busy = fx && (fx.k === "roll" || fx.k === "fly") && T < this.fxLen(fx) - 30;
    ui.bt = [];
    /* 왼쪽 위: 바퀴 · 물가 · 내 재산 · 기권 */
    const inf = this.infl(S);
    BGD.box(g, A.x + 8, A.y + 8, 196, 38, 19, "rgba(20,12,50,.78)", "rgba(255,224,102,.45)", 2); outlined(g, `🌏 ${S.round}바퀴${inf > 1 ? `  📈+${Math.round((inf - 1)*100)}%` : ""}`, A.x + 106, A.y + 27, 19, "#ffe066");
    const meOk = me >= 0 && me < S.n && !S.out.includes(me);
    ui.bt.push({k: "_assets", x: A.x + 8, y: A.y + 52, w: 150, h: 44, t: ui.assets ? "✖ 닫기" : "🏠 내 재산", c: ui.assets ? "#495057" : "#7048e8", p: 1});
    if (meOk && S.win < 0 && S.t === me && !busy) ui.bt.push({k: "_resign", x: A.x + 8, y: A.y + A.h - 52, w: 110, h: 42, t: "🏳️ 기권"});
    /* 소식 */
    if (S.last && !busy && !ui.assets){ g.font = `bold 19px ${BGD.F}`; let t = S.last; while (g.measureText(t).width > cw - 40 && t.length > 4) t = t.slice(0, -2); if (t !== S.last) t += "…";
      const tw = Math.min(cw, g.measureText(t).width + 48), my = cy + 122; g.save(); BGD.shadow(g, true, 12, 4); BGD.box(g, cx - tw/2, my, tw, 46, 23, "rgba(255,255,255,.95)", "rgba(226,182,91,.9)", 2); g.restore(); BGD.txt(g, t, cx, my + 23, 19, "#2b2350", "center", "bold "); }
    /* 내 차례 고르기 */
    const myT = S.t === me && S.win < 0 && !busy, i = S.pos[me] ?? 0, t = MB_T[i];
    const bw = Math.min(196, cw/2 - 10), bh = 66, by = cy + 40;
    const bx2 = A.w >= 760 && ["buy", "build", "take"].includes(S.ph) ? Math.min(cx, A.x + A.w - Math.min(380, A.w - 40) - 14 - bw - 24) : cx;   // 오른쪽 카드와 안 겹치게
    const two = (k, txt, c) => ui.bt.push({k, x: bx2 - bw - 6, y: by, w: bw, h: bh, t: txt, p: 1, c}, {k: "pass", x: bx2 + 6, y: by, w: bw, h: bh, t: "그냥 가기"});
    let cardI = -1, cardMode = "";
    if (myT && ["buy", "build", "take"].includes(S.ph)){ cardI = i; cardMode = S.ph; }
    else if (ui.info >= 0 && !(myT && (S.ph === "fly" || S.ph === "fest"))){ cardI = ui.info; cardMode = "info"; }
    if (cardI >= 0 && !ui.assets){ const cwid = Math.min(380, A.w - 40), info = cardMode === "info";
      const narrow = A.w < 760, kx = narrow ? cx - cwid/2 : A.x + A.w - cwid - 14;   // 넓은 화면: 오른쪽 위 · 좁은 화면: 가운데 위
      this.card(g, S, me, cardI, kx, narrow && !info ? {bottom: by - 14, min: A.y + 56} : A.y + 58, cwid, cardMode);
      if (info) ui.bt.push({k: "_close", x: kx + cwid - 30, y: A.y + 40, w: 44, h: 44, t: "✖", c: "#495057", p: 1}); }
    if (myT && S.ph === "roll" && !ui.assets){ ui.bt.push({k: "roll", x: cx - 100, y: by - 26, w: 200, h: 90, t: S.isl[me] ? "🎲 더블 노리기" : "🎲 굴리기", p: 1, c: "#e64980"});
      if (S.isl[me] && S.m[me] >= 200) ui.bt.push({k: "escape", x: cx - 100, y: by + 72, w: 200, h: 48, t: "💸 200 내고 탈출"}); }
    if (myT && S.ph === "buy") two("buy", `🚩 사기 ${t.p.toLocaleString()}`, "#12b886");
    if (myT && S.ph === "build") two("build", `${MB_BLD[S.lv[i] + 1]} 짓기 ${this.bcost(i, S.lv[i] + 1).toLocaleString()}`, "#f76707");
    if (myT && S.ph === "take") two("take", `🤝 인수 ${this.takeCost(S, i).toLocaleString()}`, "#d6336c");
    if (myT && (S.ph === "fly" || S.ph === "fest")){ BGD.box(g, cx - 220, by - 10, 440, 50, 25, "rgba(20,12,50,.85)", "#ffe066", 2); outlined(g, S.ph === "fly" ? "✈️ 판에서 가고 싶은 칸을 눌러요" : "🎊 축제를 열 내 도시를 눌러요", cx, by + 15, 20, "#ffe066");
      ui.bt.push({k: "pass", x: cx - 80, y: by + 50, w: 160, h: 46, t: S.ph === "fly" ? "안 갈래요" : "그냥 가기"}); }
    if (ui.assets) this.assets(g, S, me, A, ui);
    ui.bt.forEach(q => BGD.btn(g, q));
    /* 🎉 라인 독점 · 🔑 황금 열쇠 큰 알림 */
    if (fx && fx.mono >= 0 && T > (fx.k === "roll" ? this.fxLen(fx) - 150 : 0) && T < this.fxLen(fx) + 60){ const k = Math.min(1, (T - (fx.k === "roll" ? this.fxLen(fx) - 150 : 0))/14);
      g.save(); g.globalAlpha = Math.min(1, k); g.translate(cx, cy - 10); g.scale(.6 + .4*k, .6 + .4*k);
      BGD.box(g, -230, -70, 460, 140, 30, BGD.lg(g, 0, -70, 0, 70, ["#ffe066", "#f59f00"]), "#fff", 5); outlined(g, "🎉 라인 독점!", 0, -18, 46, "#c92a2a", "#fff"); outlined(g, "이 줄 통행료 2배", 0, 38, 26, "#5f3dc4", "#fff"); g.restore();
      for (let k2 = 0; k2 < 26; k2++){ const a2 = k2*0.7 + T*.05, r = 60 + ((T*3 + k2*37) % 220); g.fillStyle = ["#ffd43b", "#ff6b6b", "#4dabf7", "#69db7c", "#f783ac"][k2 % 5]; g.globalAlpha = Math.max(0, 1 - r/280); g.fillRect(cx + Math.cos(a2)*r, cy + Math.sin(a2)*r*.7, 7, 7); } g.globalAlpha = 1; }
    if (fx && fx.key && fx.k === "roll" && T > this.fxLen(fx) - 44 && T < this.fxLen(fx) + 60){ g.save(); BGD.shadow(g, true, 18, 6); BGD.box(g, cx - 220, cy - 150, 440, 84, 22, BGD.lg(g, 0, cy - 150, 0, cy - 66, ["#fff9db", "#ffe8a3"]), "#e2b65b", 4); g.restore();
      outlined(g, "🔑 황금 열쇠", cx, cy - 128, 18, "#a0660b", "#fff"); outlined(g, fx.key.length > 24 ? fx.key.slice(0, 24) + "…" : fx.key, cx, cy - 96, 21, "#5f3dc4", "#fff"); }
  },
  /* 💳 도시 카드 (고급) — mode: buy·build·take·info */
  card(g, S, me, i, x, y, w, mode){
    const t = MB_T[i], o = S.own[i], L = S.lv[i], city = t.k === "city", tour = t.k === "tour", land = city || tour;
    const rows = city ? 5 : tour ? 4 : 0, h = 96 + (t.f ? 30 : 0) + (rows ? 30 + rows*30 : 0) + 58;
    if (typeof y === "object") y = Math.max(y.min, y.bottom - h);
    const hc = tour ? "#12b886" : land ? MB_SC[MB_SIDE(i)] : i % 8 === 0 ? "#7048e8" : "#e2b65b";
    g.save(); BGD.shadow(g, true, 26, 10); BGD.box(g, x, y, w, h, 22, BGD.lg(g, 0, y, 0, y + h, ["#fffdf7", "#f6efe1"]), "#e2b65b", 3); g.restore();
    /* 머리띠 */
    g.save(); rrect(g, x + 3, y + 3, w - 6, 84, 19); g.clip(); g.fillStyle = BGD.lg(g, x, y, x + w, y + 84, [hc, "#2b2350"]); g.fillRect(x, y, w, 90);
    g.globalAlpha = .14; for (let k = 0; k < 6; k++){ g.fillStyle = "#fff"; g.beginPath(); g.arc(x + w - 30 - k*44, y + 10 + (k % 2)*50, 26, 0, 7); g.fill(); } g.restore();
    BGD.disc(g, x + 50, y + 46, 34, "#fff"); outlined(g, t.e, x + 50, y + 47, 38);
    BGD.txt(g, t.n, x + 96, y + 36, 27, "#fff", "left", "900 "); BGD.txt(g, land ? `${t.c || ""}${tour ? " · 관광지" : ` · ${MB_SIDE(i) + 1}번째 줄`}` : "특별한 칸", x + 98, y + 66, 15, "rgba(255,255,255,.88)", "left", "bold ");
    if (o >= 0){ BGD.box(g, x + w - 112, y + 14, 98, 30, 15, "rgba(255,255,255,.92)"); BGD.disc(g, x + w - 96, y + 29, 9, this.col[o]); BGD.txt(g, o === me ? "내 땅" : `${o + 1}P 땅`, x + w - 58, y + 29, 15, "#2b2350", "center", "bold "); }
    let yy = y + 96;
    if (t.f){ BGD.txt(g, `“${t.f}”`, x + w/2, yy + 12, 16, "#7a6a55", "center", "italic bold "); yy += 30; }
    /* 통행료 사다리 */
    if (rows){ BGD.txt(g, city ? "건물   통행료" : "가진 관광지   통행료", x + w/2, yy + 12, 14, "#a0896b", "center", "bold "); yy += 26;
      const mul = (S.fest === i ? 2 : 1)*(o >= 0 && S.mono[MB_SIDE(i)] === o ? 2 : 1)*this.infl(S);
      for (let r = 0; r < rows; r++){ const ry = yy + r*30, cur = city ? o >= 0 && L === r : o >= 0 && S.own.filter((q, j) => q === o && MB_T[j].k === "tour").length === r + 1, nxt = city && mode === "build" && r === L + 1;
        if (cur || nxt){ BGD.box(g, x + 14, ry, w - 28, 27, 10, cur ? (o >= 0 ? this.col[o] + "33" : "#fff3bf") : "#fff4e6", cur ? this.col[o] : "#f76707", 2); }
        const lab = city ? `${MB_BLD[r]} ${MB_BLDN[r]}` : `🏝️ ${r + 1}곳`, val = city ? Math.round(this.price(i)*MB_TOLL[r]*mul/10)*10 : r === 3 ? "🏆 바로 승리" : Math.round(100*Math.pow(2, r)*mul/10)*10;
        BGD.txt(g, lab, x + 28, ry + 14, 17, "#2b2350", "left", "bold "); BGD.txt(g, typeof val === "number" ? val.toLocaleString() : val, x + w - 28, ry + 14, 17, cur ? "#c92a2a" : "#495057", "right", "900 ");
        if (nxt) BGD.txt(g, `짓는 값 ${this.bcost(i, r).toLocaleString()}`, x + w/2 + 10, ry + 14, 13, "#e8590c", "center", "bold "); }
      yy += rows*30 + 4; }
    /* 아래: 값 · 효과 · 내 돈 */
    const chips = []; if (S.fest === i) chips.push("🎊 축제 ×2"); if (o >= 0 && S.mono[MB_SIDE(i)] === o) chips.push("🎉 독점 ×2"); if (this.infl(S) > 1 && land) chips.push(`📈 +${Math.round((this.infl(S) - 1)*100)}%`);
    const foot = land ? (o < 0 ? `땅값 ${t.p.toLocaleString()}` : city && L < 4 && o !== me ? `인수 ${this.takeCost(S, i).toLocaleString()}` : city && L === 4 ? "🗼 랜드마크: 인수 불가" : `들인 돈 ${this.inv(S, i).toLocaleString()}`) : "";
    BGD.txt(g, [foot, ...chips].filter(Boolean).join("   "), x + w/2, yy + 14, 15, "#5f3dc4", "center", "bold ");
    if (me >= 0 && me < S.n) BGD.txt(g, `💰 내 돈 ${S.m[me].toLocaleString()}`, x + w/2, yy + 40, 17, "#2b8a3e", "center", "900 ");
    return h; },
  /* 🏠 내 재산 창 */
  assets(g, S, me, A, ui){
    const pw = Math.min(460, A.w - 30), ph = A.h - 120, x = A.x + 12, y = A.y + 104, p = ui.ap ?? (me >= 0 && me < S.n ? me : 0);
    g.save(); BGD.shadow(g, true, 26, 10); BGD.box(g, x, y, pw, ph, 22, "rgba(255,253,247,.97)", "#e2b65b", 3); g.restore();
    /* 친구 고르기 칩 */
    for (let q = 0; q < S.n; q++){ const bx = x + 14 + q*((pw - 28)/S.n), bw2 = (pw - 28)/S.n - 8; ui.bt.push({k: "_ap" + q, x: bx, y: y + 12, w: bw2, h: 38, t: `${["🐯", "🐰", "🐶", "🐱"][q]}${q === me ? " 나" : ` ${q + 1}P`}`, c: q === p ? this.col[q] : null, p: q === p ? 1 : 0}); }
    const out = S.out.includes(p), mine = S.own.map((o, i) => o === p ? i : -1).filter(i => i >= 0);
    BGD.txt(g, out ? "💥 파산 · 기권" : `💰 ${S.m[p].toLocaleString()}   🏦 재산 ${this.worth(S, p).toLocaleString()}`, x + pw/2, y + 72, 19, out ? "#c92a2a" : "#2b2350", "center", "900 ");
    /* 줄 독점 진행 */
    MB_LINE.forEach((Ln, s2) => { const c = Ln.filter(i => S.own[i] === p).length, yy = y + 100 + s2*30, bw = pw - 170;
      BGD.txt(g, `${s2 + 1}번째 줄`, x + 22, yy + 12, 15, MB_SC[s2], "left", "900 ");
      BGD.box(g, x + 110, yy + 3, bw, 18, 9, "#f1ebdd"); if (c) BGD.box(g, x + 110, yy + 3, bw*c/Ln.length, 18, 9, MB_SC[s2]);
      BGD.txt(g, S.mono[s2] === p ? "🎉 독점!" : `${c}/${Ln.length}`, x + pw - 24, yy + 12, 15, "#495057", "right", "bold "); });
    /* 도시 목록 */
    let yy = y + 228; BGD.txt(g, mine.length ? `🏙️ 가진 곳 ${mine.length}` : "아직 가진 도시가 없어요", x + 22, yy, 16, "#7a6a55", "left", "bold "); yy += 16;
    const rowH = Math.max(30, Math.min(40, (y + ph - 14 - yy)/Math.max(1, mine.length)));
    mine.forEach((i, k) => { const t = MB_T[i], ry = yy + k*rowH; if (ry + rowH > y + ph - 6) return;
      BGD.box(g, x + 14, ry + 2, pw - 28, rowH - 4, 10, k % 2 ? "#fbf6ea" : "#fff", S.fest === i ? "#f59f00" : null, 2);
      BGD.txt(g, `${t.e} ${t.n}`, x + 26, ry + rowH/2, 17, "#2b2350", "left", "bold ");
      BGD.txt(g, t.k === "tour" ? "🏝️ 관광지" : Array.from({length: S.lv[i] + 1}, (_, j) => MB_BLD[j]).join(""), x + pw*.48, ry + rowH/2, 16, "#2b2350", "left");
      BGD.txt(g, `통행료 ${this.toll(S, i).toLocaleString()}`, x + pw - 26, ry + rowH/2, 15, "#c92a2a", "right", "900 "); });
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
    const fx = ui.fx; if (fx && fx.k === "roll" && (ui.fxT || 0) < MB_DICE){ [0, 1].forEach(k => { BGD.tile(g, b.x + s/2 - 70 + k*80, b.y + s/2 - 140, 60, 60, "#fff", "#495057", 12); outlined(g, String(1 + Math.floor(Math.random()*6)), b.x + s/2 - 40 + k*80, b.y + s/2 - 110, 30, "#212529"); }); }
    else if (S.d){ [0, 1].forEach(k => { BGD.tile(g, b.x + s/2 - 70 + k*80, b.y + s/2 - 140, 60, 60, "#fff", "#495057", 12); outlined(g, String(S.d[k]), b.x + s/2 - 40 + k*80, b.y + s/2 - 110, 30, S.d[k] === 1 ? "#e03131" : "#212529"); }); }
    return {x: b.x + s/2, y: b.y + s/2 + 30, w: s*.7, h: s*.7}; },
  tap(S, me, px, py, A, ui){
    for (const q of ui.bt || []) if (BGD.hit(q, px, py)){
      if (q.k === "_assets"){ ui.assets = !ui.assets; ui.info = -1; ui.dirty3 = 1; return null; }
      if (q.k === "_close"){ ui.info = -1; ui.dirty3 = 1; return null; }
      if (q.k.startsWith("_ap")){ ui.ap = +q.k.slice(3); ui.dirty3 = 1; return null; }
      if (q.k === "_resign") return confirm("정말 기권할까요? 내 땅과 건물이 모두 사라져요.") ? {k: "resign"} : null;
      return {k: q.k}; }
    if (ui.assets){ ui.assets = false; ui.dirty3 = 1; return null; }
    const pk0 = this.pickable(S, me);
    if (!pk0){ let i = -1;   // 아무 칸이나 누르면 자세히 보기
      if (typeof MB3D !== "undefined" && MB3D.st === 2) i = MB3D.pick(px, py, A); else if (ui.b2){ for (let k = 0; k < MB_N; k++){ const r = this.sq2(ui.b2, k); if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h){ i = k; break; } } }
      ui.info = i >= 0 && ui.info !== i ? i : -1; ui.dirty3 = 1; return null; }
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
