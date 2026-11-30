/* =====================================================================
   🎋 3D 윷판 (2026.11.30) — three.js로 진짜 입체 윷놀이
   - 옻칠한 나무 판 + 한지 판면 + 단청 테두리 · 붉은 옻칠 큰 자리(모서리·방) · 상아빛 작은 자리
   - 말: 팀 색 윤나는 말 + 금띠 + 동물 얼굴(🐯🐧🐸🦄🐥🦊) · 업으면 진짜로 위에 쌓여요
   - 윷가락 4개가 화면 앞으로 휙 날아올라 빙글빙글 돌다가 배(평평한 면)/등(둥근 면)을 보여 줘요
   - 잡기: 잡힌 말이 빙글빙글 날아가고 별이 터지고 화면이 쿵! 흔들려요
   - 🎯 잡을 수 있는 자리는 빨간 과녁, 고를 수 있는 내 말은 노란 빛, 도착할 자리는 초록 빛
   - three.js를 못 쓰는 기기는 예전 2D 윷판으로 저절로 돌아가요 (yt · yt4 둘 다 이 모듈을 써요)
   - 판 좌표: (u, v) 0~1 (윷판 안쪽 네모) → 세상 좌표 x = (u-.5)*8, z = (v-.5)*8
   ===================================================================== */
const YUT3D = {
  st: 0, T: null, R: null, scene: null, cam: null, onReady: [], pool: {}, used: {}, fx: [], shake: 0, frameN: 0,
  ANI: ["🐯", "🐧", "🐸", "🦄", "🐥", "🦊"],
  on(){ return this.st === 2 && !(window.NG && NG.no3d); },
  load(cb){
    if (this.st === 2){ cb && cb(); return; } if (cb) this.onReady.push(cb); if (this.st) return; this.st = 1;
    try { const c = document.createElement("canvas"); if (!(c.getContext("webgl2") || c.getContext("webgl"))) throw new Error("no webgl"); } catch(e){ this.st = -1; return; }
    Promise.all([import("./lib/three/three.module.min.js"), import("./lib/three/RoomEnvironment.js")]).then(([T, RE]) => {
      this.T = T; this.build(RE.RoomEnvironment); this.st = 2; const L = this.onReady; this.onReady = []; L.forEach(f => { try { f(); } catch(e){} });
    }).catch(e => { console.warn("[3D 윷판]", e); this.st = -1; const L = this.onReady; this.onReady = []; L.forEach(f => { try { f(); } catch(e){} }); });
  },
  wx: (u, v) => [(u - .5)*8, (v - .5)*8],

  /* ---------- 장면 ---------- */
  build(RoomEnvironment){
    const T = this.T;
    const R = this.R = new T.WebGLRenderer({antialias: true, alpha: true, powerPreference: "high-performance"});
    R.setPixelRatio(1); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setClearColor(0x000000, 0);
    const S = this.scene = new T.Scene();
    const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .5;
    const key = new T.DirectionalLight(0xfff0d0, 2.5); key.position.set(-5, 13, 7); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = sc.bottom = -7.5; sc.right = sc.top = 7.5; sc.near = 2; sc.far = 34; key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 4;
    S.add(key); const rim = new T.DirectionalLight(0xb9c8ff, .8); rim.position.set(6, 7, -8); S.add(rim);
    S.add(new T.HemisphereLight(0xfff1dc, 0x2a1838, .38));
    const cam = this.cam = new T.PerspectiveCamera(34, 1, .1, 100); cam.position.set(0, 16.2, 10.6); cam.lookAt(0, -.7, .5); this.camBase = cam.position.clone();
    this.ray = new T.Raycaster();
    /* 🪵 판: 한지 판면 + 붉은 옻칠 옆면 + 금 띠 */
    const BW = this.BW = 10.4;
    const top = new T.MeshPhysicalMaterial({map: this.boardTex(), roughness: .62, clearcoat: .25, clearcoatRoughness: .5});
    const side = new T.MeshPhysicalMaterial({color: 0x5b1712, roughness: .28, clearcoat: 1, clearcoatRoughness: .1});
    const board = new T.Mesh(new T.BoxGeometry(BW, .5, BW), [side, side, top, side, side, side]); board.position.y = -.25; board.receiveShadow = board.castShadow = true; S.add(board);
    this.gold = new T.MeshStandardMaterial({color: 0xe0b04a, metalness: 1, roughness: .28});
    const band = new T.Mesh(new T.BoxGeometry(BW + .1, .07, BW + .1), this.gold); band.position.y = -.42; S.add(band);
    const foot = new T.Mesh(new T.BoxGeometry(BW + .5, .2, BW + .5), side); foot.position.y = -.56; foot.receiveShadow = true; S.add(foot);
    const sh = new T.Mesh(new T.PlaneGeometry(50, 50), new T.ShadowMaterial({opacity: .38})); sh.rotation.x = -Math.PI/2; sh.position.y = -.67; sh.receiveShadow = true; S.add(sh);
    /* ⭕ 29 자리 */
    const red = new T.MeshPhysicalMaterial({color: 0xb3261e, roughness: .22, clearcoat: 1, clearcoatRoughness: .06});
    const ivory = new T.MeshPhysicalMaterial({color: 0xf7efdc, roughness: .32, clearcoat: .8, clearcoatRoughness: .1});
    const ink = new T.MeshStandardMaterial({color: 0x5a3a1c, roughness: .6});
    const bigG = new T.CylinderGeometry(.46, .5, .09, 48), smG = new T.CylinderGeometry(.3, .33, .07, 40), bigR = new T.TorusGeometry(.47, .035, 12, 48).rotateX(Math.PI/2), smR = new T.TorusGeometry(.31, .022, 10, 40).rotateX(Math.PI/2);
    this.SPOT = this.spots();
    this.SPOT.forEach(([u, v], p) => { const big = (p % 5 === 0 && p <= 15) || p === 22, [x, z] = this.wx(u, v);
      const d = new T.Mesh(big ? bigG : smG, big ? red : ivory); d.position.set(x, big ? .045 : .035, z); d.castShadow = false; d.receiveShadow = true; S.add(d);
      const r = new T.Mesh(big ? bigR : smR, big ? this.gold : ink); r.position.set(x, big ? .09 : .07, z); S.add(r);
      if (big){ const c = new T.Mesh(new T.CylinderGeometry(.16, .16, .02, 24), this.gold); c.position.set(x, .1, z); S.add(c); } });
    /* 말 모양 */
    const V = (a, b) => new T.Vector2(a, b);
    this.pawnG = new T.LatheGeometry([V(0, 0), V(.36, 0), V(.37, .04), V(.33, .09), V(.34, .12), V(.25, .16), V(.19, .28), V(.17, .44), V(.24, .5), V(.245, .54), V(.16, .57),
      ...[...Array(11).keys()].map(k => { const a = -Math.PI/2 + .5 + k/10*(Math.PI - .5); return V(Math.max(0, Math.cos(a)*.2), .74 + Math.sin(a)*.2); })], 48);
    this.ringG = new T.TorusGeometry(.245, .03, 10, 40).rotateX(Math.PI/2).translate(0, .52, 0);
    this.pmat = {}; this.etex = {};
    /* 빛 고리 */
    this.glow = this.glowTex();
    this.hlG = {ring: new T.RingGeometry(.52, .7, 48), disc: new T.CircleGeometry(.95, 40), aim: new T.RingGeometry(.62, .74, 48), cross: new T.PlaneGeometry(.14, .5)};
    this.hl = [];
    /* 🎋 윷가락 */
    this.sticks = this.makeSticks();
    this.star = ["⭐", "✨", "💥", "🌟"].map(e => this.emojiTex(e, 0));
  },
  spots(){ const P = []; for (let i = 0; i <= 28; i++){ let p;
      if (i === 0) p = [1, 1]; else if (i < 5) p = [1, 1 - i/5]; else if (i === 5) p = [1, 0]; else if (i < 10) p = [1 - (i - 5)/5, 0]; else if (i === 10) p = [0, 0];
      else if (i < 15) p = [0, (i - 10)/5]; else if (i === 15) p = [0, 1]; else if (i < 20) p = [(i - 15)/5, 1];
      else { const L = {20: [1, 0, 1], 21: [1, 0, 2], 22: [1, 0, 3], 23: [0, 1, 2], 24: [0, 1, 1], 25: [0, 0, 1], 26: [0, 0, 2], 27: [1, 1, 2], 28: [1, 1, 1]}[i]; p = [L[0] + (.5 - L[0])*L[2]/3, L[1] + (.5 - L[1])*L[2]/3]; }
      P.push(p); } return P; },
  tex(c){ const T = this.T, t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; },
  /* 한지 판면 + 단청 테두리 + 먹선 길 */
  boardTex(){
    const N = 1024, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), BW = this.BW, px = w => (w/BW + .5)*N;
    let s = 11; const rnd = () => (s = (s*16807) % 2147483647)/2147483647;
    x.fillStyle = "#f2e4c4"; x.fillRect(0, 0, N, N);
    for (let k = 0; k < 2600; k++){ x.strokeStyle = `rgba(${rnd() < .5 ? "150,110,60" : "255,255,255"},${.05 + rnd()*.09})`; x.lineWidth = .6 + rnd(); const X = rnd()*N, Y = rnd()*N, a = rnd()*6.3, L = 4 + rnd()*16;
      x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a)*L*.5 + (rnd() - .5)*6, Y + Math.sin(a)*L*.5 + (rnd() - .5)*6, X + Math.cos(a)*L, Y + Math.sin(a)*L); x.stroke(); }
    const vg = x.createRadialGradient(N/2, N/2, N*.25, N/2, N/2, N*.75); vg.addColorStop(0, "rgba(255,250,235,0)"); vg.addColorStop(1, "rgba(120,70,20,.22)"); x.fillStyle = vg; x.fillRect(0, 0, N, N);
    /* 단청 띠 */
    const b0 = 22, bw = 46, cols = ["#1f6f54", "#c0392b", "#2f5aa8", "#e2a72e", "#1f6f54", "#f6efe0"];
    x.fillStyle = "#3d1410"; x.fillRect(b0 - 6, b0 - 6, N - 2*b0 + 12, bw + 12); x.fillRect(b0 - 6, N - b0 - bw - 6, N - 2*b0 + 12, bw + 12); x.fillRect(b0 - 6, b0 - 6, bw + 12, N - 2*b0 + 12); x.fillRect(N - b0 - bw - 6, b0 - 6, bw + 12, N - 2*b0 + 12);
    const tile = (X, Y, w, h, k) => { x.fillStyle = cols[k % 4]; x.fillRect(X, Y, w, h); x.fillStyle = "#f6efe0"; x.beginPath(); x.arc(X + w/2, Y + h/2, Math.min(w, h)*.26, 0, 7); x.fill(); x.fillStyle = cols[(k + 2) % 4]; x.beginPath(); x.arc(X + w/2, Y + h/2, Math.min(w, h)*.13, 0, 7); x.fill(); };
    const n = 20, L = (N - 2*b0)/n; for (let k = 0; k < n; k++){ tile(b0 + k*L + 2, b0 + 2, L - 4, bw - 4, k); tile(b0 + k*L + 2, N - b0 - bw + 2, L - 4, bw - 4, k + 1); tile(b0 + 2, b0 + k*L + 2, bw - 4, L - 4, k + 2); tile(N - b0 - bw + 2, b0 + k*L + 2, bw - 4, L - 4, k + 3); }
    x.strokeStyle = "#c99a3b"; x.lineWidth = 5; x.strokeRect(b0 + bw + 10, b0 + bw + 10, N - 2*(b0 + bw + 10), N - 2*(b0 + bw + 10));
    /* 가운데 태극 (아주 옅게) */
    const cx = N/2, cy = N/2, R = 150; x.globalAlpha = .1; x.fillStyle = "#c0392b"; x.beginPath(); x.arc(cx, cy, R, Math.PI, 0); x.arc(cx + R/2, cy, R/2, 0, Math.PI, true); x.arc(cx - R/2, cy, R/2, 0, Math.PI); x.fill();
    x.fillStyle = "#2f5aa8"; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI); x.arc(cx - R/2, cy, R/2, Math.PI, 0, true); x.arc(cx + R/2, cy, R/2, Math.PI, 0); x.fill(); x.globalAlpha = 1;
    /* 먹선 길 */
    const S = this.spots(), xy = p => [px((S[p][0] - .5)*8), px((S[p][1] - .5)*8)];
    const line = (a, z, w, col) => { const [x1, y1] = xy(a), [x2, y2] = xy(z); x.strokeStyle = col; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
    const P = [[0, 5], [5, 10], [10, 15], [15, 0], [5, 15], [10, 0]];
    P.forEach(([a, z]) => line(a, z, 22, "rgba(90,50,20,.18)")); P.forEach(([a, z]) => line(a, z, 12, "#5b3415")); P.forEach(([a, z]) => line(a, z, 3, "rgba(232,196,120,.7)"));
    /* 글자 */
    x.textAlign = "center"; x.textBaseline = "middle"; x.font = `bold 34px "Jua",sans-serif`;
    const lab = (p, t, k = 1) => { const [X, Y] = xy(p), dx = N/2 - X, dy = N/2 - Y, d = Math.hypot(dx, dy) || 1, o = p === 22 ? [0, 68] : [dx/d*95*k, dy/d*95*k];
      x.font = `bold ${p === 0 ? 32 : 36}px "Jua",sans-serif`; x.fillStyle = "rgba(91,23,18,.85)"; x.fillText(t, X + o[0], Y + o[1]); };
    lab(0, "출발·도착", 1.25); lab(5, "모"); lab(10, "뒷모"); lab(15, "찌모"); lab(22, "방");
    return this.tex(c);
  },
  glowTex(){ const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.45, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return this.tex(c); },
  /* 동물 얼굴 배지 (흰 동그라미 + 팀 색 테두리) */
  emojiTex(e, col){ const k = e + col; if (this.etex[k]) return this.etex[k];
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    if (col){ x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fillStyle = "#fffaf0"; x.fill(); x.lineWidth = 9; x.strokeStyle = col; x.stroke(); }
    x.font = `${col ? 70 : 100}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e, 64, col ? 70 : 68);
    return (this.etex[k] = this.tex(c)); },
  numTex(n){ const k = "#" + n; if (this.etex[k]) return this.etex[k];
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fillStyle = "#c92a2a"; x.fill(); x.lineWidth = 8; x.strokeStyle = "#ffe066"; x.stroke();
    x.fillStyle = "#fff"; x.font = `bold 70px "Jua",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("×" + n, 62, 68); return (this.etex[k] = this.tex(c)); },
  pmatOf(col){ return this.pmat[col] || (this.pmat[col] = new this.T.MeshPhysicalMaterial({color: new this.T.Color(col), roughness: .24, clearcoat: 1, clearcoatRoughness: .07, sheen: .25})); },
  get(kind, make){ const P = this.pool[kind] || (this.pool[kind] = []), n = this.used[kind] || 0; this.used[kind] = n + 1;
    if (!P[n]){ const o = make(); this.scene.add(o); P.push(o); } const o = P[n]; o.visible = true; return o; },
  pawn(col){ const T = this.T, g = this.get("pawn", () => { const g = new T.Group(), m = new T.Mesh(this.pawnG, this.pmatOf("#fff")); m.castShadow = m.receiveShadow = true; g.add(m); g.add(new T.Mesh(this.ringG, this.gold)); return g; });
    g.children[0].material = this.pmatOf(col); g.rotation.set(0, 0, 0); g.scale.setScalar(1); return g; },
  sprite(tex, sz){ const T = this.T, s = this.get("spr", () => new T.Sprite(new T.SpriteMaterial({depthWrite: false})));
    if (s.material.map !== tex){ s.material.map = tex; s.material.needsUpdate = true; } s.material.opacity = 1; s.material.color.set(0xffffff); s.scale.set(sz, sz, 1); s.renderOrder = 5; return s; },
  hlAdd(kind, x, z, col, op){ const T = this.T, key = "hl" + kind;
    const m = this.get(key, () => { const geo = kind === "disc" ? this.hlG.disc : kind === "aim" ? this.hlG.aim : this.hlG.ring;
      const mm = new T.Mesh(geo, new T.MeshBasicMaterial({color: 0xffffff, transparent: true, depthWrite: false, map: kind === "disc" ? this.glow : null, blending: kind === "disc" ? T.AdditiveBlending : T.NormalBlending}));
      mm.rotation.x = -Math.PI/2; mm.renderOrder = 3; return mm; });
    m.position.set(x, .13, z); m.material.color.set(col); m.material.opacity = op; m.scale.setScalar(1); return m; },

  /* ---------- 🎋 윷가락: 둥근 등 + 평평한 배 ---------- */
  makeSticks(){
    const T = this.T, grp = new T.Group(); grp.visible = false; this.scene.add(grp);
    const sh = new T.Shape(), w = .19, h = .13; sh.moveTo(-w, 0); sh.lineTo(w, 0); sh.quadraticCurveTo(w, h, 0, h); sh.quadraticCurveTo(-w, h, -w, 0);
    const geo = new T.ExtrudeGeometry(sh, {depth: 2.5, bevelEnabled: true, bevelThickness: .05, bevelSize: .03, bevelSegments: 3, curveSegments: 16}); geo.translate(0, 0, -1.25);
    const wood = (base, dark, marks) => { const c = document.createElement("canvas"); c.width = 128; c.height = 512; const x = c.getContext("2d"); x.fillStyle = base; x.fillRect(0, 0, 128, 512);
      let s = 3 + marks; const rnd = () => (s = (s*16807) % 2147483647)/2147483647;
      for (let k = 0; k < 40; k++){ x.strokeStyle = `rgba(${dark},${.08 + rnd()*.15})`; x.lineWidth = 1 + rnd()*2; const X = rnd()*128; x.beginPath(); x.moveTo(X, 0); x.bezierCurveTo(X + (rnd() - .5)*20, 170, X + (rnd() - .5)*20, 340, X + (rnd() - .5)*14, 512); x.stroke(); }
      if (marks){ x.strokeStyle = "#8c1d18"; x.lineWidth = 12; x.lineCap = "round"; [150, 256, 362].slice(0, marks).forEach(y => { x.beginPath(); x.moveTo(38, y - 26); x.lineTo(90, y + 26); x.moveTo(90, y - 26); x.lineTo(38, y + 26); x.stroke(); }); }
      return this.tex(c); };
    const backM = new T.MeshPhysicalMaterial({map: wood("#9a5a2a", "40,15,5", 0), roughness: .4, clearcoat: .7}), faceM = new T.MeshPhysicalMaterial({map: wood("#f3e0b5", "150,100,50", 0), roughness: .45, clearcoat: .5}),
          markM = new T.MeshPhysicalMaterial({map: wood("#f3e0b5", "150,100,50", 1), roughness: .45, clearcoat: .5}), faceG = new T.PlaneGeometry(w*2 - .02, 2.5);
    this.stk = [0, 1, 2, 3].map(i => { const spin = new T.Group(), st = new T.Group(); st.rotation.x = Math.PI/2;
      const back = new T.Mesh(geo, backM); st.add(back);
      const face = new T.Mesh(faceG, i === 0 ? markM : faceM); face.rotation.x = Math.PI/2; face.position.y = -.006; st.add(face);   // 배: 아래(-y)를 봐요
      spin.add(st); grp.add(spin); return spin; });
    return grp;
  },
  /* 윷 결과 → 가락마다 배(평평한 면)가 보이나? (0번 가락에 빽도 표시) */
  faces(r, seed){ let s = (seed*9301 + 49297) % 233280; const rnd = () => (s = (s*9301 + 49297) % 233280)/233280;
    if (r === 5) return [0, 0, 0, 0]; if (r === 4) return [1, 1, 1, 1]; if (r === -1) return [1, 0, 0, 0];
    const f = [0, 0, 0, 0], L = r === 1 ? [1, 2, 3] : [0, 1, 2, 3]; while (f.reduce((a, b) => a + b) < r){ const k = L[Math.floor(rnd()*L.length)]; f[k] = 1; } return f; },
  sticksAt(k, dur, r, seed){
    const G = this.sticks, C = this.cam, T = this.T; G.visible = true;
    const dir = new T.Vector3(0, -.7, .5).sub(this.camBase).normalize(); G.position.copy(this.camBase).addScaledVector(dir, 10.5); G.lookAt(this.camBase); G.scale.setScalar(1);
    const F = this.faces(r, seed);
    this.stk.forEach((sp, i) => { const u = Math.max(0, Math.min(1, (k - i*2)/(dur*.68))), e = 1 - Math.pow(1 - u, 3), b = u >= 1 ? Math.max(0, Math.sin((k - i*2 - dur*.68)*.35))*Math.exp(-(k - dur*.68)*.12)*.25 : 0;
      const turns = 3 + ((i*7 + seed) % 3);
      sp.position.set((i - 1.5)*.66, -5.5*(1 - e)*(1 - e) + Math.sin(e*Math.PI)*1.1 + b, 0);
      sp.rotation.set(Math.sin(i + seed)*.6*(1 - e), (F[i] ? Math.PI : 0) + turns*Math.PI*2*(1 - e), (i - 1.5)*.08*(1 - e) + Math.sin(k*.3 + i)*.25*(1 - e)); });
  },

  /* ---------- 💥 잡기 연출 ---------- */
  boom(u, v, victims, cols){ if (!this.on()) return; const [x, z] = this.wx(u, v), now = performance.now();
    victims.forEach((s, j) => { const a = Math.random()*Math.PI*2; this.fx.push({k: "fly", col: cols[s], e: this.ANI[s], x, z, vx: Math.cos(a)*(3 + Math.random()*2), vz: Math.sin(a)*(3 + Math.random()*2) + 1.5, vy: 7 + j*1.2, rx: 8 + Math.random()*6, t0: now + j*60, life: 1.5}); });
    for (let i = 0; i < 18; i++){ const a = i/18*Math.PI*2 + Math.random()*.3, sp = 3 + Math.random()*3; this.fx.push({k: "star", tex: this.star[i % 4], x, z, vx: Math.cos(a)*sp, vz: Math.sin(a)*sp, vy: 3 + Math.random()*4, t0: now, life: .9 + Math.random()*.4, sz: .45 + Math.random()*.35}); }
    this.fx.push({k: "wave", x, z, t0: now, life: .55}); this.shake = 1; },
  land(u, v){ if (!this.on()) return; const [x, z] = this.wx(u, v); this.fx.push({k: "wave", x, z, t0: performance.now(), life: .35, small: 1}); },
  runFx(){ const now = performance.now(), T = this.T;
    this.fx = this.fx.filter(f => (now - f.t0)/1000 < f.life);
    this.fx.forEach(f => { const t = Math.max(0, (now - f.t0)/1000), q = t/f.life;
      if (f.k === "fly"){ const o = this.pawn(f.col); o.position.set(f.x + f.vx*t, Math.max(.0, .2 + f.vy*t - 9.8*t*t), f.z + f.vz*t); o.rotation.set(f.rx*t, t*5, f.rx*.6*t); o.scale.setScalar(Math.max(.05, 1 - Math.max(0, q - .6)*2.2));
        const sp = this.sprite(this.emojiTex(f.e, f.col), .8*o.scale.x); sp.position.copy(o.position).add(new T.Vector3(0, 1.1*o.scale.x, 0)); }
      else if (f.k === "star"){ const sp = this.sprite(f.tex, f.sz*(1 - q*.5)); sp.position.set(f.x + f.vx*t, .4 + f.vy*t - 6*t*t, f.z + f.vz*t); sp.material.opacity = 1 - q*q; }
      else if (f.k === "wave"){ const m = this.hlAdd("ring", f.x, f.z, f.small ? "#fff3bf" : "#ff8787", (1 - q)*(f.small ? .6 : .9)); m.scale.setScalar(f.small ? .8 + q*1.4 : 1 + q*5); } });
    if (this.shake > 0){ this.shake = Math.max(0, this.shake - .055); const a = this.shake*.22; this.cam.position.set(this.camBase.x + (Math.random() - .5)*a, this.camBase.y + (Math.random() - .5)*a, this.camBase.z + (Math.random() - .5)*a); }
    else this.cam.position.copy(this.camBase);
    return this.fx.length > 0 || this.shake > 0; },

  /* ---------- 그리기 ----------
     D = {cols:[색], pcs:[{s, u, v, n, y}], rings:[{u, v, k:"go"|"sel"|"aim"}], stk:{k, dur, r, seed} | null, anim} */
  frame(g, B, D, k){
    const T = this.T, R = this.R, w = Math.max(64, Math.round(B.w*k)), h = Math.max(64, Math.round(B.h*k));
    const live = this.fx.length > 0 || this.shake > 0, pulse = D.rings && D.rings.length > 0, sig = JSON.stringify(D) + w + "x" + h;
    this.frameN++;
    if (!live && !D.stk && !D.anim && (sig === this.sig) && !(pulse && this.frameN % 3 === 0) && this.cache){ g.drawImage(this.cache, B.x, B.y, B.w, B.h); return false; }
    this.sig = sig;
    if (R.domElement.width !== w || R.domElement.height !== h){ R.setSize(w, h, false); this.cam.aspect = w/h; this.cam.updateProjectionMatrix(); }
    Object.values(this.pool).forEach(P => P.forEach(o => o.visible = false)); this.used = {};
    const now = performance.now();
    /* 빛 고리 */
    (D.rings || []).forEach(r => { const [x, z] = this.wx(r.u, r.v), p = .5 + Math.sin(now/170)*.5;
      if (r.k === "go"){ this.hlAdd("disc", x, z, "#69db7c", .9); this.hlAdd("ring", x, z, "#2f9e44", .95).scale.setScalar(1.05 + p*.12); }
      else if (r.k === "sel"){ this.hlAdd("disc", x, z, "#ffd43b", .45 + p*.35); }
      else if (r.k === "aim"){ this.hlAdd("disc", x, z, "#ff6b6b", .55 + p*.35); const m = this.hlAdd("aim", x, z, "#ff3b3b", .95); m.scale.setScalar(1.1 + p*.25); m.rotation.z = now/600; } });
    /* 말 */
    (D.pcs || []).forEach(o => { const [x, z] = this.wx(o.u, o.v), col = D.cols[o.s], n = o.n || 1, y0 = o.y || 0;
      for (let i = 0; i < n; i++){ const m = this.pawn(col); m.position.set(x, y0 + i*.5, z); if (o.tilt) m.rotation.z = o.tilt; }
      const top = y0 + (n - 1)*.5; this.sprite(this.emojiTex(this.ANI[o.s], col), .78).position.set(x, top + 1.28, z);
      if (n > 1) this.sprite(this.numTex(n), .5).position.set(x + .48, top + 1.6, z); });
    if (D.stk) this.sticksAt(D.stk.k, D.stk.dur, D.stk.r, D.stk.seed); else this.sticks.visible = false;
    const more = this.runFx();
    R.render(this.scene, this.cam);
    const cc = this.cache || (this.cache = document.createElement("canvas")); if (cc.width !== w || cc.height !== h){ cc.width = w; cc.height = h; }
    const c2 = cc.getContext("2d"); c2.clearRect(0, 0, w, h); c2.drawImage(R.domElement, 0, 0);
    g.drawImage(cc, B.x, B.y, B.w, B.h);
    return more || !!D.stk || !!D.anim;
  },
  /* 판 위 (u, v) → 화면 자리 (흔들림 없는 기본 카메라로) */
  xy(B, u, v, y = .3){ const T = this.T, [x, z] = this.wx(u, v), p = new T.Vector3(x, y, z), C = this.cam, keep = C.position.clone();
    C.position.copy(this.camBase); C.updateMatrixWorld(); p.project(C); C.position.copy(keep); C.updateMatrixWorld();
    return [B.x + (p.x + 1)/2*B.w, B.y + (1 - p.y)/2*B.h]; }
};
