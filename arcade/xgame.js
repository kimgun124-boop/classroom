/* =====================================================================
   🎄 윷놀이 · 동물 랜덤 디펜스 크리스마스 옷 (2026.12.24 효석쌤 요청)
   - 12월 동안만 켜져요(XMAS.on) — 1월이 되면 저절로 원래 모습 · 확인: 주소 뒤 #xmas=1 / #xmas=0
   - 겉모습만 바꿔요: 규칙·자리·몬스터 힘·온라인 약속은 그대로예요
   - ⚡ 배경·섬·판은 바뀔 때 한 번만 그리고, 날리는 눈은 원래 있던 날림 자리(22개)를 그대로 써요
   ===================================================================== */
const XG = {
  BC: ["#ff6b6b", "#ffd43b", "#69db7c", "#74c0fc", "#ff9ee5"],
  mix: (a, b, k) => RDW.mix(a, b, k),
  /* 🎅 산타 모자 — (x, y) 모자 테두리 가운데, w 모자 폭 */
  santa(t, x, y, w, ol = 0, gold){
    const e = () => { if (ol){ t.lineJoin = "round"; t.lineWidth = ol; t.strokeStyle = "#1b1233"; t.stroke(); } };
    t.beginPath(); t.moveTo(x - w*.42, y); t.quadraticCurveTo(x - w*.3, y - w*.72, x + w*.16, y - w*.66); t.quadraticCurveTo(x + w*.56, y - w*.58, x + w*.6, y - w*.16);
    t.quadraticCurveTo(x + w*.46, y - w*.36, x + w*.34, y - w*.3); t.quadraticCurveTo(x + w*.42, y - w*.14, x + w*.42, y); t.closePath(); t.fillStyle = "#e03131"; t.fill(); e();
    t.beginPath(); t.ellipse(x, y, w*.5, w*.13, 0, 0, 7); t.fillStyle = gold ? "#ffd43b" : "#fff"; t.fill(); e();
    if (gold) [-.3, 0, .3].forEach((d, i) => { t.beginPath(); t.arc(x + d*w, y + (i === 1 ? w*.03 : 0), w*.06, 0, 7); t.fillStyle = ["#69db7c", "#ff6b6b", "#69db7c"][i]; t.fill(); });
    t.beginPath(); t.arc(x + w*.6, y - w*.12, w*.12, 0, 7); t.fillStyle = "#fff"; t.fill(); e(); },
  star(t, x, y, r, c = "#ffd43b"){ t.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, q = i % 2 ? r*.45 : r; t.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } t.closePath(); t.fillStyle = c; t.fill(); },
  /* 🎄 트리 (밑동 y, 키 h) */
  tree(t, x, y, h, c = "#1f6b45", lit = 1, ol = 0){
    t.fillStyle = "#6b4226"; t.fillRect(x - h*.05, y - h*.12, h*.1, h*.12);
    for (let i = 2; i >= 0; i--){ const yb = y - h*(.1 + (2 - i)*.24), w = h*(.17 + i*.085), yt = yb - h*.42;
      t.beginPath(); t.moveTo(x, yt); t.quadraticCurveTo(x + w*.35, yb - h*.12, x + w, yb); t.quadraticCurveTo(x, yb + h*.05, x - w, yb); t.quadraticCurveTo(x - w*.35, yb - h*.12, x, yt); t.closePath(); t.fillStyle = i % 2 ? c : this.mix(c, "#000000", .1); t.fill();
      if (ol){ t.lineJoin = "round"; t.lineWidth = ol; t.strokeStyle = "#1b1233"; t.stroke(); }
      t.beginPath(); t.moveTo(x, yt); t.lineTo(x + w*.32, yb - h*.2); t.quadraticCurveTo(x + w*.1, yb - h*.15, x, yb - h*.21); t.quadraticCurveTo(x - w*.1, yb - h*.15, x - w*.32, yb - h*.2); t.closePath(); t.fillStyle = "#f6faff"; t.fill();
      if (lit) for (let k = 0; k < 4; k++){ const q = (k + .5)/4*2 - 1, bx = x + q*w*.72, by = yb - h*.025 - Math.abs(q)*h*.005 + (k % 2)*-h*.05, bc = this.BC[(k + i*2) % 5];
        t.globalAlpha = .35; t.fillStyle = bc; t.beginPath(); t.arc(bx, by, h*.04, 0, 7); t.fill(); t.globalAlpha = 1; t.beginPath(); t.arc(bx, by, h*.02, 0, 7); t.fill(); } }
    if (lit) this.star(t, x, y - h*1.0, h*.075); },
  gift(t, x, y, s, a, b, ol = 0){ const e = () => { if (ol){ t.lineWidth = ol; t.strokeStyle = "#1b1233"; t.lineJoin = "round"; t.stroke(); } };
    t.beginPath(); t.rect(x - s/2, y - s*.8, s, s*.8); t.fillStyle = a; t.fill(); e(); t.fillStyle = b; t.fillRect(x - s*.09, y - s*.8, s*.18, s*.8);
    t.beginPath(); t.rect(x - s*.56, y - s*.92, s*1.12, s*.24); t.fillStyle = this.mix(a, "#ffffff", .15); t.fill(); e(); t.fillStyle = b; t.fillRect(x - s*.09, y - s*.92, s*.18, s*.24);
    [-1, 1].forEach(d => { t.beginPath(); t.ellipse(x + d*s*.19, y - s*1.02, s*.19, s*.11, d*-.5, 0, 7); t.fillStyle = b; t.fill(); e(); }); },
  snowman(t, x, y, s, ol = 0){ const c = (cx, cy, r) => { t.beginPath(); t.arc(cx, cy, r, 0, 7); t.fillStyle = BSA.rg(t, cx - r*.3, cy - r*.4, 1, r*1.2, [[0, "#ffffff"], [1, "#cfe0f5"]]); t.fill(); if (ol){ t.lineWidth = ol; t.strokeStyle = "#1b1233"; t.stroke(); } };
    c(x, y - s*.24, s*.27); c(x, y - s*.62, s*.2); t.fillStyle = "#1b1233"; [-1, 1].forEach(d => { t.beginPath(); t.arc(x + d*s*.07, y - s*.65, s*.026, 0, 7); t.fill(); }); [.3, .2].forEach(k => { t.beginPath(); t.arc(x, y - s*k, s*.024, 0, 7); t.fill(); });
    t.beginPath(); t.moveTo(x, y - s*.62); t.lineTo(x + s*.17, y - s*.575); t.lineTo(x, y - s*.55); t.closePath(); t.fillStyle = "#ff922b"; t.fill();
    t.fillStyle = "#e03131"; rrect(t, x - s*.18, y - s*.49, s*.36, s*.08, s*.04); t.fill(); t.fillRect(x + s*.05, y - s*.47, s*.08, s*.2); this.santa(t, x, y - s*.77, s*.34, ol*.7); },
  cane(t, x, y, h, ol = 0){ const p = () => { t.beginPath(); t.moveTo(x - h*.14, y); t.lineTo(x - h*.14, y - h*.72); t.arc(x + h*.04, y - h*.72, h*.18, Math.PI, 0); t.lineTo(x + h*.22, y - h*.62); }; t.lineCap = "round"; t.lineJoin = "round";
    if (ol){ p(); t.lineWidth = h*.14 + ol*2; t.strokeStyle = "#1b1233"; t.stroke(); } p(); t.lineWidth = h*.14; t.strokeStyle = "#fff"; t.stroke(); t.lineCap = "butt"; t.setLineDash([h*.09, h*.1]); p(); t.strokeStyle = "#e03131"; t.stroke(); t.setLineDash([]); },
  /* 🎇 전구 줄 (한 번만 그려요) */
  lights(t, x0, y, w, n, r, sag){ t.strokeStyle = "#1f5a3c"; t.lineWidth = Math.max(1.5, r*.4); t.beginPath(); t.moveTo(x0, y); const st = w/n; for (let i = 0; i < n; i++) t.quadraticCurveTo(x0 + (i + .5)*st, y + sag*2, x0 + (i + 1)*st, y); t.stroke();
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++){ const q = (k + .5)/3, X = x0 + (i + q)*st, Y = y + 4*sag*q*(1 - q) + r, c = this.BC[(i*3 + k) % 5]; t.globalAlpha = .3; t.fillStyle = c; t.beginPath(); t.arc(X, Y, r*2.3, 0, 7); t.fill(); t.globalAlpha = 1; t.beginPath(); t.ellipse(X, Y, r*.8, r*1.1, 0, 0, 7); t.fill(); } },
  /* 🛷 달 앞을 지나는 썰매 그림자 */
  sleigh(t, x, y, s, c = "#1a1f45"){ t.save(); t.translate(x, y); t.scale(s, s); t.fillStyle = t.strokeStyle = c; t.lineWidth = 1.6; t.lineCap = "round";
    [0, 1, 2].forEach(i => { const X = -20 - i*17, Y = -i*2.5; t.beginPath(); t.ellipse(X, Y, 6, 2.6, -.1, 0, 7); t.fill(); t.beginPath(); t.ellipse(X - 7.5, Y - 5, 2.8, 1.8, .4, 0, 7); t.fill();
      t.beginPath(); t.moveTo(X - 5, Y); t.lineTo(X - 7, Y - 4); t.moveTo(X - 4, Y + 1); t.lineTo(X - 9, Y + 5); t.moveTo(X + 4, Y + 1); t.lineTo(X + 8, Y + 6); t.moveTo(X - 6.5, Y - 6); t.lineTo(X - 5, Y - 11); t.moveTo(X - 5.7, Y - 8.5); t.lineTo(X - 2.5, Y - 10); t.stroke(); });
    t.lineWidth = .8; t.beginPath(); t.moveTo(-60, -5); t.lineTo(4, 0); t.stroke(); t.beginPath(); t.moveTo(0, -4); t.quadraticCurveTo(2, 7, 9, 7); t.lineTo(24, 7); t.quadraticCurveTo(30, 5, 29, -9); t.quadraticCurveTo(25, -9, 23, -2); t.lineTo(9, -2); t.closePath(); t.fill();
    t.beginPath(); t.arc(11, -7, 4.5, 0, 7); t.arc(11.5, -13.5, 3, 0, 7); t.fill(); t.beginPath(); t.arc(20, -6, 6, 0, 7); t.fill(); t.lineWidth = 1.4; t.beginPath(); t.moveTo(-1, 10); t.lineTo(28, 10); t.stroke(); t.restore(); },
  moon(t, x, y, r){ const g = t.createRadialGradient(x, y, r*.6, x, y, r*3.4); g.addColorStop(0, "rgba(255,243,200,.5)"); g.addColorStop(1, "rgba(255,243,200,0)"); t.fillStyle = g; t.fillRect(x - r*3.4, y - r*3.4, r*6.8, r*6.8); t.fillStyle = "#fff6d6"; t.beginPath(); t.arc(x, y, r, 0, 7); t.fill(); },
  hill(t, w, h, y, a, ph, c0, c1){ t.beginPath(); t.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) t.lineTo(x, y + Math.sin(x/w*6 + ph)*a + Math.sin(x/w*14 + ph*2)*a*.35); t.lineTo(w, h); t.closePath(); const g = t.createLinearGradient(0, y - a, 0, h); g.addColorStop(0, c0); g.addColorStop(1, c1); t.fillStyle = g; t.fill(); },

  /* ---------- 🎋 윷놀이 배경: 눈 내리는 밤 (한 장만 그려 두고 붙여요) ---------- */
  bg(g, W, H){ const k = NG.k || 1, key = `${W}|${H}|${k.toFixed(3)}`;
    if (this.bk !== key){ this.bk = key; const c = this.bc = document.createElement("canvas"); c.width = Math.max(1, Math.round(W*k)); c.height = Math.max(1, Math.round(H*k)); const t = c.getContext("2d"), R = RDW.rng(24); t.setTransform(k, 0, 0, k, 0, 0); const m = Math.min(W, H);
      const s = t.createLinearGradient(0, 0, 0, H); [[0, "#0a1438"], [.55, "#1d2f6b"], [1, "#48589c"]].forEach(([o, q]) => s.addColorStop(o, q)); t.fillStyle = s; t.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++){ t.globalAlpha = .3 + R()*.6; t.fillStyle = "#fff"; t.beginPath(); t.arc(R()*W, R()*H*.7, .5 + R()*1.3, 0, 7); t.fill(); } t.globalAlpha = 1;
      this.moon(t, W*.07, H*.13, m*.05); if (NG.gid === "yt") this.sleigh(t, W*.09, H*.13, m/620);
      this.hill(t, W, H, H*.8, m*.03, 1, "#6d82c0", "#5368a8"); for (let i = 0; i < 13; i++) this.tree(t, (i + R()*.7)/13*W, H*.86, m*(.09 + R()*.06), "#25477a", 0);
      this.hill(t, W, H, H*.9, m*.02, 3, "#b4c6ea", "#7288c0"); [[.03, .24], [NG.gid === "yt" && W > H ? .69 : .965, .28]].forEach(([x, q]) => this.tree(t, W*x, H*.97, m*q, "#1f6b45", 1));
      if (H > W){ const v = t.createLinearGradient(0, H*.7, 0, H*.82); v.addColorStop(0, "rgba(12,20,62,0)"); v.addColorStop(1, "rgba(12,20,62,.62)"); t.fillStyle = v; t.fillRect(0, H*.7, W, H*.3); }   // 세로 화면: 아래 단추·글씨가 잘 보이게
      this.lights(t, 0, -2, W, Math.max(4, Math.round(W/170)), Math.max(3, m*.006), m*.018); }
    g.drawImage(this.bc, 0, 0, W, H); },

  /* ---------- 🗺️ 랜덤 디펜스: 곳마다 눈이 덮여요 (하늘색·풍경은 그곳 그대로 남겨요) ---------- */
  thc: {},
  th(w){ const wd = RD_WD(w), T = RD_WORLD[wd]; if (!XMAS.on()) return T; if (this.thc[wd]) return this.thc[wd]; const M = this.mix, P = T.tp;
    return (this.thc[wd] = Object.assign({}, T, {hat: RDA.HATS.indexOf("santa"), amb: "snow", pa: [M(T.pa[0], "#f1e4dc", .45), M(T.pa[1], "#b98f86", .35)],
      tp: Object.assign({}, P, {top: [M(P.top[0], "#ffffff", .78), M(P.top[1], "#dbe8fa", .68)], tuft: "rgba(90,130,185,.28)", dot: ["#e03131", "#e03131", "#f03e3e", "#ff8787"]})})); },
  SNOWY: {hill: 1, dune: 1, cloudbank: 0},
  bdOf(B){ const M = this.mix, L = B.L.map((l, i) => { const o = Object.assign({}, l), k = .5 + .28*i/B.L.length; if (o.t === "hill" || o.t === "dune"){ o.c = M(o.c, i === B.L.length - 1 ? "#f3f8ff" : "#c9d8f0", k); delete o.flw; if (o.drip) o.drip = "#ffffff"; }
        else if (o.t === "mt"){ o.snow = 1; o.c = M(o.c, "#5a6ea8", .4); } else if (o.t === "pines") o.snow = 1;
        else if (["trees", "blossom", "maple", "jungle"].includes(o.t)){ o.c = M(o.c, "#e8f1ff", .5); if (o.c2) o.c2 = "#ff8787"; } else o.c = M(o.c, "#dfe9fb", .2); return o; });
    const n = Object.assign({}, B, {sky: B.sky.map(([o, c], i) => [o, M(c, ["#0b1745", "#2a3d80", "#7f93cc"][Math.min(2, i)], .62)]), stars: Math.max(70, B.stars || 0), L}); delete n.sun; delete n.moon; delete n.rays; if (B.clouds) n.clouds = {n: 3, c: "#aebde6", a: .4}; return n; },
  over(t, wd, w, h){ const m = Math.min(w, h), R = RDW.rng(77 + wd*31), port = h > w;
    const mx = w*.9, my = h*(port ? .14 : .27), mr = m*.05; if (!RD_WORLD[wd].bd.planet){ this.moon(t, mx, my, mr); this.sleigh(t, mx + mr*.3, my + mr*.1, m/620); } else this.sleigh(t, w*.9, h*.42, m/520, "#ffe8a3");
    /* 앞쪽 눈밭 · 큰 트리 · 선물 · 눈사람 (섬 양옆) */
    const gy = h*(port ? .8 : .8); this.hill(t, w, h, gy, m*.02, wd, "#ffffff", "#c3d4f0");
    [[.045, .3], [.13, .2], [.955, .32], [.87, .21]].forEach(([x, q], i) => this.tree(t, w*x, gy + m*(.02 + (i % 2 ? 0 : .035)), m*q*(port ? .7 : 1), i % 2 ? "#2a7d52" : "#1f6b45", 1));
    const s = m*.045; [[.085, "#e03131", "#ffe066"], [.108, "#2f9e5b", "#fff"], [.915, "#4263eb", "#ffe066"]].forEach(([x, a, b], i) => this.gift(t, w*x, gy + m*.045, s*(1 - i*.12), a, b)); this.snowman(t, w*.18, gy + m*.045, m*.1);
    for (let i = 0; i < 70; i++){ t.globalAlpha = .35 + R()*.5; t.fillStyle = "#fff"; t.beginPath(); t.arc(R()*w, R()*h*.8, .8 + R()*1.8, 0, 7); t.fill(); } t.globalAlpha = 1; },
  /* 섬 가장자리 꼬마전구 (섬을 그릴 때 한 번) */
  edge(t, x, y, w, h, C){ if (!XMAS.on()) return; const r = C*.055, p = C*.13, L = [], st = C*.62; let n = 0; for (let q = x + C*.5; q < x + w - C*.4; q += st, n++) L.push([q, y + p, n], [q, y + h - p, n + 2]); n = 0; for (let q = y + C*.6; q < y + h - C*.4; q += st, n++) L.push([x + p, q, n + 1], [x + w - p, q, n + 3]);
    t.save(); t.strokeStyle = "#2b7a4b"; t.lineWidth = Math.max(1.5, C*.035); rrect(t, x + p, y + p, w - p*2, h - p*2, C*.32); t.stroke();
    L.forEach(([X, Y, i]) => { const c = this.BC[i % 5]; t.globalAlpha = .3; t.fillStyle = c; t.beginPath(); t.arc(X, Y, r*2.1, 0, 7); t.fill(); t.globalAlpha = 1; t.beginPath(); t.arc(X, Y, r, 0, 7); t.fill(); t.fillStyle = "rgba(255,255,255,.7)"; t.beginPath(); t.arc(X - r*.3, Y - r*.3, r*.35, 0, 7); t.fill(); }); t.restore(); },

  /* ---------- 원래 그리기에 덧입히기 ---------- */
  hook(){
    const wrap = (o, k, f) => { const b = o[k]; o[k] = function(...a){ return f.call(this, (...x) => b.apply(this, x), ...a); }; };
    RDA.HATS.push("santa");
    wrap(RDA, "hat2", function(b, t, h, hx, hy, hs, lw){ if (h === "santa") XG.santa(t, hx, hy + hs*.12, hs*1.9, lw*.7); else b(t, h, hx, hy, hs, lw); });
    wrap(RDA, "slime", function(b, t, s, kind, ...r){ if (kind !== 2 || !XMAS.on()) return b(t, s, kind, ...r); const c = this.crown; this.crown = (t2, x, y, w) => XG.santa(t2, x - w*.04, y + s*.02, w*.95, Math.max(1.5, s*.03), 1); try { b(t, s, kind, ...r); } finally { this.crown = c; } });
    /* 🎄 소품: 셋 중 둘은 크리스마스, 하나는 그곳 소품에 눈 */
    wrap(RDA, "prop", function(b, t, ti, x, y, s, v){ if (!XMAS.on()) return b(t, ti, x, y, s, v); const k = v % 6, ol = Math.max(1.5, s*.03);
      if (k === 2 || k === 5) return b(t, ti, x, y, s, v); this.ell(t, x, y + s*.38, s*.36, s*.1); t.fillStyle = "rgba(40,60,110,.28)"; t.fill();
      if (k === 0 || k === 3) XG.tree(t, x, y + s*.42, s*.95, k ? "#2a7d52" : "#1f6b45", 1, ol); else if (k === 1) XG.snowman(t, x, y + s*.42, s*.95, ol);
      else { XG.gift(t, x - s*.12, y + s*.4, s*.4, "#e03131", "#ffe066", ol); XG.gift(t, x + s*.2, y + s*.42, s*.28, "#2f9e5b", "#fff", ol); XG.cane(t, x + s*.24, y + s*.12, s*.5, ol*.7); } });
    wrap(RDA, "house", function(b, t, x, y, s, ti){ b(t, x, y, s, ti); if (!XMAS.on()) return; const lw = Math.max(1.2, s*.022);
      t.beginPath(); t.moveTo(x - s*.42, y - s*.03); t.lineTo(x, y - s*.42); t.lineTo(x + s*.42, y - s*.03); t.quadraticCurveTo(x + s*.36, y + s*.03, x + s*.3, y - s*.05); t.quadraticCurveTo(x + s*.2, y - s*.08, x + s*.16, y - s*.17); t.quadraticCurveTo(x + s*.05, y - s*.16, x, y - s*.26); t.quadraticCurveTo(x - s*.07, y - s*.16, x - s*.17, y - s*.16); t.quadraticCurveTo(x - s*.2, y - s*.06, x - s*.3, y - s*.05); t.quadraticCurveTo(x - s*.36, y + s*.03, x - s*.42, y - s*.03); t.closePath(); t.fillStyle = "#fff"; t.fill(); this.ol(t, lw);
      [-1, 1].forEach(d => { t.fillStyle = "#ffe08a"; rrect(t, x + d*s*.19 - s*.05, y + s*.03, s*.1, s*.08, s*.02); t.fill(); });
      t.strokeStyle = "#2f9e44"; t.lineWidth = s*.03; t.beginPath(); t.arc(x, y + s*.18, s*.045, 0, 7); t.stroke(); t.fillStyle = "#e03131"; t.beginPath(); t.arc(x, y + s*.225, s*.018, 0, 7); t.fill(); });
    wrap(RDA, "portal", function(b, t, x, y, s){ b(t, x, y, s); if (!XMAS.on()) return; t.strokeStyle = "#1f6b45"; t.lineWidth = s*.12; t.beginPath(); t.arc(x, y, s*.42, 0, 7); t.stroke(); t.strokeStyle = "#37b24d"; t.lineWidth = s*.05; t.setLineDash([s*.05, s*.05]); t.stroke(); t.setLineDash([]);
      for (let i = 0; i < 8; i++){ const a = i*Math.PI/4 + .4; t.fillStyle = i % 2 ? "#ffd43b" : "#e03131"; t.beginPath(); t.arc(x + Math.cos(a)*s*.42, y + Math.sin(a)*s*.42, s*.045, 0, 7); t.fill(); } });
    wrap(RDW, "paint", function(b, wd, w, h){ if (!XMAS.on()) return b(wd, w, h); const T = RD_WORLD[wd], keep = T.bd; let cv; T.bd = XG.bdOf(keep); try { cv = b(wd, w, h); } finally { T.bd = keep; } XG.over(cv.getContext("2d"), wd, w, h); return cv; });

    /* 🎋 윷판 */
    wrap(YUT3D, "emojiTex", function(b, e, col){ if (!col || !XMAS.on()) return b(e, col); const k = "x" + e + col; if (this.etex[k]) return this.etex[k];
      const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.beginPath(); x.arc(60, 78, 44, 0, 7); x.fillStyle = "#fffaf0"; x.fill(); x.lineWidth = 8; x.strokeStyle = col; x.stroke();
      x.font = `58px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e, 60, 82); x.save(); x.translate(56, 44); x.rotate(-.12); XG.santa(x, 0, 0, 72, 3); x.restore(); return (this.etex[k] = this.tex(c)); });
    wrap(YUT3D, "boardTex", function(b){ return XMAS.on() ? XG.boardTex(this) : b(); });
    wrap(YUT3D, "build", function(b, RE){ b(RE); if (XMAS.on()) try { XG.scene(this); } catch(e){ console.warn("[윷판 크리스마스]", e); } });
    wrap(NG, "play", function(b, gid, ...a){ const on = (gid === "yt" || gid === "yt4") && XMAS.on(), n = $("#ng"); n.classList.toggle("ng-xy", on); let i = $("#ngSnow"); if (on && !i){ i = document.createElement("div"); i.id = "ngSnow"; i.setAttribute("aria-hidden", "true"); i.innerHTML = `<i class="xm-sn a"></i>`; $("#ngStage").appendChild(i); } else if (!on && i) i.remove(); return b(gid, ...a); });
  },
  /* 🎁 눈 덮인 판면 + 선물 포장지 테두리 + 지팡이 사탕 길 */
  boardTex(Y){ const N = 1024, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), px = w => (w/Y.BW + .5)*N, R = XMAS.rng(24);
    x.fillStyle = "#dfe9f8"; x.fillRect(0, 0, N, N); for (let k = 0; k < 900; k++){ x.fillStyle = `rgba(${R() < .5 ? "255,255,255" : "150,180,225"},${.08 + R()*.16})`; x.beginPath(); x.arc(R()*N, R()*N, 1 + R()*4, 0, 7); x.fill(); }
    const flake = (X, Y0, r, w, col) => { x.save(); x.translate(X, Y0); x.strokeStyle = col; x.lineWidth = w; x.lineCap = "round"; for (let i = 0; i < 6; i++){ x.rotate(Math.PI/3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r); [.45, .72].forEach(q => { x.moveTo(0, -r*q); x.lineTo(r*.2, -r*(q + .18)); x.moveTo(0, -r*q); x.lineTo(-r*.2, -r*(q + .18)); }); x.stroke(); } x.restore(); };
    flake(N/2, N/2, 215, 12, "rgba(90,140,215,.3)"); [[.5, .24], [.5, .76], [.24, .5], [.76, .5]].forEach(([a, b]) => flake(a*N, b*N, 58, 6, "rgba(90,140,215,.32)"));
    const b0 = 22, bw = 46, n = 20, L = (N - 2*b0)/n, cols = ["#c92a2a", "#1f7a46"]; x.fillStyle = "#7a1416"; [[b0 - 6, b0 - 6, N - 2*b0 + 12, bw + 12], [b0 - 6, N - b0 - bw - 6, N - 2*b0 + 12, bw + 12], [b0 - 6, b0 - 6, bw + 12, N - 2*b0 + 12], [N - b0 - bw - 6, b0 - 6, bw + 12, N - 2*b0 + 12]].forEach(r => x.fillRect(...r));
    const tile = (X, Y0, w, h, k) => { x.fillStyle = cols[k % 2]; x.fillRect(X, Y0, w, h); const cx = X + w/2, cy = Y0 + h/2; if (k % 2) XG.star(x, cx, cy, 15, "#ffd43b"); else flake(cx, cy, 14, 2.6, "#fff"); };
    for (let k = 0; k < n; k++){ tile(b0 + k*L + 2, b0 + 2, L - 4, bw - 4, k); tile(b0 + k*L + 2, N - b0 - bw + 2, L - 4, bw - 4, k + 1); if (k && k < n - 1){ tile(b0 + 2, b0 + k*L + 2, bw - 4, L - 4, k); tile(N - b0 - bw + 2, b0 + k*L + 2, bw - 4, L - 4, k + 1); } }
    x.strokeStyle = "#d9a93a"; x.lineWidth = 6; x.strokeRect(b0 + bw + 10, b0 + bw + 10, N - 2*(b0 + bw + 10), N - 2*(b0 + bw + 10));
    const S = Y.spots(), xy = p => [px((S[p][0] - .5)*8), px((S[p][1] - .5)*8)], line = (a, z, w, col, cap, dash) => { const [x1, y1] = xy(a), [x2, y2] = xy(z); x.strokeStyle = col; x.lineWidth = w; x.lineCap = cap || "round"; x.setLineDash(dash || []); x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); x.setLineDash([]); };
    const P = [[0, 5], [5, 10], [10, 15], [15, 0], [5, 15], [10, 0]]; P.forEach(([a, z]) => line(a, z, 24, "rgba(60,80,130,.25)")); P.forEach(([a, z]) => line(a, z, 17, "#b02525")); P.forEach(([a, z]) => line(a, z, 13, "#ffffff")); P.forEach(([a, z]) => line(a, z, 13, "#d62f2f", "butt", [15, 15]));
    x.textAlign = "center"; x.textBaseline = "middle"; const lab = (p, t, k = 1) => { const [X, Y0] = xy(p), dx = N/2 - X, dy = N/2 - Y0, d = Math.hypot(dx, dy) || 1, o = p === 22 ? [0, 68] : [dx/d*95*k, dy/d*95*k]; x.font = `bold ${p === 0 ? 32 : 36}px "Jua",sans-serif`; x.lineWidth = 8; x.lineJoin = "round"; x.strokeStyle = "#f4f8ff"; x.strokeText(t, X + o[0], Y0 + o[1]); x.fillStyle = "#8a1a1a"; x.fillText(t, X + o[0], Y0 + o[1]); };
    lab(0, "출발·도착", 1.25); lab(5, "모"); lab(10, "뒷모"); lab(15, "찌모"); lab(22, "방"); return Y.tex(c); },
  /* 🎄 판 둘레 입체 꾸미기 (트리·눈사람·선물·전구·쌓인 눈) + 지팡이 사탕 윷가락 */
  scene(Y){ const T = Y.T, S = Y.scene, st = (c, o) => new T.MeshStandardMaterial(Object.assign({color: c, roughness: .6}, o)), add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    S.traverse(o => { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m && m.color && m.color.getHex() === 0x5b1712) m.color.set(0x14552f); }); });
    const snow = st(0xf4f8ff, {roughness: .9}), green = st(0x1f7a4a), wood = st(0x6b4226), hb = Y.BW/2, sp = new T.SphereGeometry(1, 14, 10), R = XMAS.rng(5), M4 = new T.Matrix4(), Q = new T.Quaternion();
    /* 판 가장자리에 소복이 쌓인 눈 */
    const lump = []; for (let i = 0; i < 30; i++){ const u = -hb + (i + .5)/30*Y.BW; [[u, -hb], [u, hb], [-hb, u], [hb, u]].forEach(([x, z]) => lump.push([x, z, .2 + R()*.1])); }
    const im = new T.InstancedMesh(sp, snow, lump.length); lump.forEach(([x, z, r], i) => im.setMatrixAt(i, M4.compose(new T.Vector3(x, -.02, z), Q, new T.Vector3(r, r*.42, r)))); im.receiveShadow = true; S.add(im);
    /* 🎇 앞·옆면 꼬마전구 */
    const bl = []; for (let i = 0; i < 17; i++){ const u = -hb + (i + .5)/17*Y.BW; [[u, hb + .1], [-hb - .1, u], [hb + .1, u]].forEach(([x, z], k) => bl.push([x, z, i + k])); }
    const bm = new T.InstancedMesh(sp, new T.MeshBasicMaterial({color: 0xffffff}), bl.length), col = new T.Color(); bl.forEach(([x, z, k], i) => { bm.setMatrixAt(i, M4.compose(new T.Vector3(x, -.24, z), Q, new T.Vector3(.085, .1, .085))); bm.setColorAt(i, col.set(this.BC[k % 5])); }); S.add(bm);
    /* 뒤쪽: 트리 둘 · 선물 · 눈사람 (판 바깥이라 자리를 가리지 않아요) */
    const tree = (x, z, h) => { const g = new T.Group(); g.position.set(x, -.6, z); g.scale.setScalar(h); S.add(g); add(new T.CylinderGeometry(.09, .11, .3, 10), wood, 0, .15, 0, g); [[.52, .7, .5], [.42, .6, .86], [.3, .5, 1.2]].forEach(([r, hh, y]) => { add(new T.ConeGeometry(r, hh, 18), green, 0, y, 0, g); add(new T.ConeGeometry(r*.5, hh*.46, 18), snow, 0, y + hh*.29, 0, g); });
      const oc = this.BC.map(c => new T.MeshBasicMaterial({color: c})); for (let i = 0; i < 16; i++){ const a = i*2.4, y = .34 + (i % 3)*.35, r = [.47, .37, .26][i % 3]; const o = new T.Mesh(sp, oc[i % 5]); o.scale.setScalar(.05); o.position.set(Math.cos(a)*r, y, Math.sin(a)*r); g.add(o); }
      const s = new T.Sprite(new T.SpriteMaterial({map: Y.star[3]})); s.scale.setScalar(.36); s.position.y = 1.56; g.add(s); };
    tree(-4.4, -6.15, .92); tree(4.4, -6.15, .92); tree(-3.2, -6.2, .72); tree(3.2, -6.2, .72);
    const gift = (x, z, s, c, r) => { const g = new T.Group(); g.position.set(x, -.6, z); g.rotation.y = r; g.scale.setScalar(s); S.add(g); add(new T.BoxGeometry(1, .8, 1), st(c, {roughness: .35}), 0, .4, 0, g); add(new T.BoxGeometry(.18, .84, 1.03), Y.gold, 0, .4, 0, g); add(new T.BoxGeometry(1.03, .84, .18), Y.gold, 0, .4, 0, g); [-1, 1].forEach(d => { const o = add(new T.TorusGeometry(.15, .05, 8, 18), Y.gold, d*.15, .93, 0, g); o.rotation.z = d*.5; }); };
    gift(-1.7, -6.2, .6, 0xd62f2f, .3); gift(-1.05, -6.4, .45, 0x2f6fd6, -.3); gift(1.55, -6.2, .58, 0x2f9e5b, -.2);
    { const g = new T.Group(); g.position.set(.3, -.6, -6.4); S.add(g); [[.42, .36], [.28, .92]].forEach(([r, y]) => add(sp, snow, 0, y, 0, g).scale.setScalar(r)); const k = st(0x26304f); [[-.09, .98], [.09, .98]].forEach(([x, y]) => add(sp, k, x, y, .25, g).scale.setScalar(.035)); const n = add(new T.ConeGeometry(.05, .25, 8), st(0xff922b), 0, .9, .36, g); n.rotation.x = Math.PI/2;
      const f = add(new T.TorusGeometry(.24, .07, 8, 20), st(0xd62f2f), 0, .7, 0, g); f.rotation.x = Math.PI/2; add(new T.ConeGeometry(.22, .4, 16), st(0xd62f2f), 0, 1.33, 0, g); add(sp, snow, 0, 1.53, 0, g).scale.setScalar(.07); const br = add(new T.TorusGeometry(.2, .06, 8, 20), snow, 0, 1.15, 0, g); br.rotation.x = Math.PI/2; }
    Y.star = ["⭐", "❄️", "🎁", "🌟"].map(e => Y.emojiTex(e, 0));
    /* 🍬 윷가락 등: 지팡이 사탕 줄무늬 (배는 그대로 밝은 나무라 헷갈리지 않아요) */
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 64, 64); x.fillStyle = "#d62f2f"; [-64, 0, 64].forEach(o => { x.beginPath(); x.moveTo(o, 0); x.lineTo(o + 32, 0); x.lineTo(o + 96, 64); x.lineTo(o + 64, 64); x.closePath(); x.fill(); });
    const tx = Y.tex(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(2, 2); const bk = Y.stk[0].children[0].children[0].material; bk.map = tx; bk.roughness = .25; bk.needsUpdate = true; }
};
XG.hook();
