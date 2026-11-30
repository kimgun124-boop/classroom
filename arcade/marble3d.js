/* =====================================================================
   🌏 3D 세계 여행 판 (2026.11.30) — three.js로 입체 보드판 · 건물 · 말 · 주사위
   - three.js는 세계 여행을 처음 열 때만 불러와요 (체스·야구와 같은 파일을 같이 써요)
   - WebGL이 안 되거나 불러오지 못하면 bgames3.js의 2D 판으로 저절로 돌아가요
   - 바뀐 게 있을 때(말이 움직일 때·건물이 올라갈 때)만 다시 그리고, 가만히 있으면 지난 그림을 붙여요 → 렉 없이
   - 칸 좌표: 0 출발(오른쪽 아래) → 아랫줄 왼쪽으로 → 왼쪽 줄 위로 → 윗줄 오른쪽으로 → 오른쪽 줄 아래로
   ===================================================================== */
const MB3D = {
  st: 0, T: null, R: null, scene: null, cam: null, onReady: [],
  C: 2.3, W: 1.55,                       // 모퉁이 칸 크기 · 보통 칸 너비
  get H(){ return this.C + 3.5*this.W; },  // 판 가운데에서 바깥 끝까지
  load(cb){
    if (this.st === 2){ cb && cb(); return; } if (cb) this.onReady.push(cb); if (this.st) return; this.st = 1;
    try { const c = document.createElement("canvas"); if (!(c.getContext("webgl2") || c.getContext("webgl"))) throw new Error("no webgl"); } catch(e){ this.st = -1; return; }
    Promise.all([import("./lib/three/three.module.min.js"), import("./lib/three/RoomEnvironment.js")]).then(([T, RE]) => {
      this.T = T; this.build(RE.RoomEnvironment); this.st = 2; const L = this.onReady; this.onReady = []; L.forEach(f => { try { f(); } catch(e){} });
    }).catch(e => { console.warn("[3D 세계 여행]", e); this.st = -1; const L = this.onReady; this.onReady = []; L.forEach(f => { try { f(); } catch(e){} }); });
  },
  lite(){ return (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency || 8) <= 4 || /Android|iPad|iPhone|CrOS/i.test(navigator.userAgent); },
  /* 칸 i의 가운데·크기·안쪽 방향 */
  rect(i){ const C = this.C, W = this.W, H = this.H;
    if (i % 8 === 0){ const k = i/8, x = k === 0 || k === 3 ? H - C/2 : -H + C/2, z = k <= 1 ? H - C/2 : -H + C/2; return {x, z, sx: C, sz: C, ix: -Math.sign(x), iz: -Math.sign(z)}; }
    if (i < 8) return {x: H - C - (i - .5)*W, z: H - C/2, sx: W, sz: C, ix: 0, iz: -1};
    if (i < 16) return {x: -H + C/2, z: H - C - (i - 8 - .5)*W, sx: C, sz: W, ix: 1, iz: 0};
    if (i < 24) return {x: -H + C + (i - 16 - .5)*W, z: -H + C/2, sx: W, sz: C, ix: 0, iz: 1};
    return {x: H - C/2, z: -H + C + (i - 24 - .5)*W, sx: C, sz: W, ix: -1, iz: 0}; },
  /* ---------- 장면 ---------- */
  build(RoomEnvironment){
    const T = this.T, lite = this.lite();
    const R = this.R = new T.WebGLRenderer({antialias: true, alpha: true, powerPreference: "high-performance"});
    R.setPixelRatio(1); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.08; R.setClearColor(0x000000, 0);
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const S = this.scene = new T.Scene();
    const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .5;
    const key = new T.DirectionalLight(0xfff0d8, 2.4); key.position.set(-8, 20, 12); key.castShadow = true;
    const sm = lite ? 1024 : 2048; key.shadow.mapSize.set(sm, sm); const sc = key.shadow.camera; sc.left = sc.bottom = -11; sc.right = sc.top = 11; sc.near = 4; sc.far = 50; key.shadow.bias = -.0005; key.shadow.normalBias = .02;
    S.add(key); const rim = new T.DirectionalLight(0xbcd0ff, .8); rim.position.set(10, 8, -12); S.add(rim); S.add(new T.HemisphereLight(0xfff6e6, 0x2b1d55, .45));
    this.cam = new T.PerspectiveCamera(32, 1, .5, 120);
    const H = this.H, BW = 2*H;
    /* 🪵 판 받침(나무 테두리) */
    const wood = new T.MeshPhysicalMaterial({color: 0x7a4a24, roughness: .45, clearcoat: .5, clearcoatRoughness: .3});
    const base = new T.Mesh(new T.BoxGeometry(BW + .9, .55, BW + .9), wood); base.position.y = -.4; base.receiveShadow = base.castShadow = true; S.add(base);
    const lip = new T.Mesh(new T.BoxGeometry(BW + .35, .2, BW + .35), new T.MeshStandardMaterial({color: 0x2a1f4a, roughness: .8})); lip.position.y = -.05; lip.receiveShadow = true; S.add(lip);
    /* ✨ 금빛 테두리(고급스럽게) */
    const goldTrim = new T.MeshPhysicalMaterial({color: 0xe9c46a, metalness: 1, roughness: .25, clearcoat: .7});
    [[0, BW/2 + .5, BW + 1.06, .12], [0, -BW/2 - .5, BW + 1.06, .12], [BW/2 + .5, 0, .12, BW + 1.06], [-BW/2 - .5, 0, .12, BW + 1.06]].forEach(([x, z, sx, sz]) => { const b = new T.Mesh(new T.BoxGeometry(sx, .1, sz), goldTrim); b.position.set(x, -.08, z); S.add(b); });
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { const k = new T.Mesh(new T.SphereGeometry(.2, 16, 12), goldTrim); k.position.set(a*(BW/2 + .5), -.02, b*(BW/2 + .5)); k.castShadow = true; S.add(k); });
    /* ☁️ 구름 · ✈️ 비행기(살아 있는 느낌) */
    const cloudM = new T.SpriteMaterial({map: this.cloudTex(), transparent: true, opacity: .85, depthWrite: false});
    this.clouds = [[-6, 5.2, -3, 4.2], [5, 6, 2, 3.4], [-1, 5.6, 7, 3.8], [8, 4.8, -7, 3]].map(([x, y, z, sc], k) => { const c = new T.Sprite(cloudM); c.position.set(x, y, z); c.scale.set(sc, sc*.55, 1); c.userData = {x, z, sp: .25 + k*.07}; S.add(c); return c; });
    this.plane = new T.Sprite(new T.SpriteMaterial({map: this.emojiTex("✈️", 128), depthWrite: false})); this.plane.scale.set(1.1, 1.1, 1); S.add(this.plane);
    this.flags = []; this.spins = [];
    const floor = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshStandardMaterial({map: this.floorTex(), roughness: .9})); floor.rotation.x = -Math.PI/2; floor.position.y = -.69; floor.receiveShadow = true; S.add(floor);
    /* 🗺️ 판 그림(칸 32개 + 가운데 지도)을 한 장에 그려 두고, 칸마다 그 자리를 붙여요 */
    const atlas = this.atlas(), topM = new T.MeshStandardMaterial({map: atlas, roughness: .55});
    const uvMap = (geo) => { const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv;
      for (let k = 0; k < P.count; k++) if (N.getY(k) > .5) U.setXY(k, (P.getX(k) + H)/BW, 1 - (P.getZ(k) + H)/BW); U.needsUpdate = true; return geo; };
    const C = this.C;
    const mid = new T.Mesh(uvMap(new T.BoxGeometry(BW - 2*C - .1, .1, BW - 2*C - .1).translate(0, .05, 0)), [this.sideM(0x1c5f9e), this.sideM(0x1c5f9e), topM, this.sideM(0x1c5f9e), this.sideM(0x1c5f9e), this.sideM(0x1c5f9e)]);
    mid.receiveShadow = true; S.add(mid);
    this.tiles = []; this.tint = [];
    const tintG = new T.PlaneGeometry(1, 1);
    for (let i = 0; i < 32; i++){ const r = this.rect(i), side = this.sideM(0xf5efe3);
      const geo = uvMap(new T.BoxGeometry(r.sx - .07, .22, r.sz - .07).translate(r.x, .11, r.z));
      const m = new T.Mesh(geo, [side, side, topM, side, side, side]); m.receiveShadow = true; m.castShadow = true; m.userData.i = i; m.userData.side = side; S.add(m); this.tiles.push(m);
      const t = new T.Mesh(tintG, new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0, depthWrite: false})); t.rotation.x = -Math.PI/2; t.scale.set(r.sx - .12, r.sz - .12, 1); t.position.set(r.x, .225, r.z); S.add(t); this.tint.push(t); }
    /* 🏠 건물 재료 */
    this.geo = {house: new T.BoxGeometry(.5, .36, .46).translate(0, .18, 0), roof: new T.ConeGeometry(.42, .32, 4).rotateY(Math.PI/4).translate(0, .52, 0),
      bld: new T.BoxGeometry(.4, 1, .4).translate(0, .5, 0), cap: new T.BoxGeometry(.46, .08, .46).translate(0, 1.04, 0),
      hotel: new T.BoxGeometry(.66, 1.35, .44).translate(0, .675, 0), hcap: new T.BoxGeometry(.72, .1, .5).translate(0, 1.4, 0),
      pole: new T.CylinderGeometry(.025, .025, .8, 6).translate(0, .4, 0), flag: new T.BoxGeometry(.36, .22, .02).translate(.18, .68, 0),
      tbase: new T.CylinderGeometry(.5, .58, .22, 24).translate(0, .11, 0), tower: new T.CylinderGeometry(.12, .3, 1.9, 16).translate(0, 1.17, 0),
      tring: new T.TorusGeometry(.28, .05, 8, 24).rotateX(Math.PI/2).translate(0, 1.0, 0), tball: new T.SphereGeometry(.15, 16, 12).translate(0, 2.2, 0), tspike: new T.ConeGeometry(.06, .5, 8).translate(0, 2.55, 0)};
    const win = this.windowTex();
    this.mat = {wall: new T.MeshStandardMaterial({color: 0xfff6e8, roughness: .7}), glass: new T.MeshStandardMaterial({map: win, color: 0xdfe9ff, roughness: .3, metalness: .2}),
      gold: new T.MeshPhysicalMaterial({color: 0xf2c14e, metalness: 1, roughness: .22, clearcoat: .6, emissive: 0x4a3200, emissiveIntensity: .35}), pole: new T.MeshStandardMaterial({color: 0xdddddd, metalness: .6, roughness: .3})};
    this.pcol = [0xff6b6b, 0x4dabf7, 0x51cf66, 0xcc5de8];
    this.pm = this.pcol.map(c => new T.MeshPhysicalMaterial({color: c, roughness: .35, clearcoat: .8, clearcoatRoughness: .15}));
    this.bgrp = Array(32).fill(null); this.bsig = Array(32).fill("");
    /* ♟️ 말: 반짝이는 말 + 동물 얼굴 */
    const prof = [[0, 0], [.34, 0], [.34, .08], [.26, .14], [.17, .3], [.13, .55], [.2, .66], [.2, .72], [.12, .76], [0, .78]].map(([x, y]) => new T.Vector2(x, y));
    const pawnG = new T.LatheGeometry(prof, 28), head = new T.SphereGeometry(.2, 20, 16).translate(0, .92, 0);
    this.pawns = this.pm.map((m, q) => { const g = new T.Group(); const b = new T.Mesh(pawnG, m), h = new T.Mesh(head, m); b.castShadow = h.castShadow = true; g.add(b, h);
      const sp = new T.Sprite(new T.SpriteMaterial({map: this.emojiTex(["🐯", "🐰", "🐶", "🐱"][q], 128), depthWrite: false})); sp.scale.set(.75, .75, 1); sp.position.y = 1.55; g.add(sp);
      g.scale.setScalar(1.05); g.visible = false; S.add(g); return g; });
    this.ring = new T.Mesh(new T.RingGeometry(.42, .58, 40), new T.MeshBasicMaterial({color: 0xffe066, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide})); this.ring.rotation.x = -Math.PI/2; this.ring.visible = false; S.add(this.ring);
    /* 🎲 주사위 */
    const dG = new T.BoxGeometry(.9, .9, .9, 1, 1, 1), faces = [3, 4, 1, 6, 2, 5].map(v => new T.MeshPhysicalMaterial({map: this.pipTex(v), roughness: .25, clearcoat: 1, clearcoatRoughness: .1}));
    this.dice = [0, 1].map(() => { const d = new T.Mesh(dG, faces); d.castShadow = true; S.add(d); return d; });
    /* ✨ 고를 수 있는 칸 · 축제 · 동전 */
    this.pickM = new T.MeshBasicMaterial({color: 0xffd43b, transparent: true, opacity: .3, depthWrite: false, blending: T.AdditiveBlending});
    this.pickP = Array.from({length: 32}, () => { const p = new T.Mesh(tintG, this.pickM); p.rotation.x = -Math.PI/2; p.visible = false; S.add(p); return p; });
    this.festS = new T.Sprite(new T.SpriteMaterial({map: this.emojiTex("🎊", 128), depthWrite: false})); this.festS.scale.set(.9, .9, 1); this.festS.visible = false; S.add(this.festS);
    const coinM = new T.SpriteMaterial({map: this.emojiTex("🪙", 96), depthWrite: false, transparent: true});
    this.coins = Array.from({length: 10}, () => { const c = new T.Sprite(coinM.clone()); c.scale.set(.55, .55, 1); c.visible = false; S.add(c); return c; });
    this.ray = new T.Raycaster(); this.v3 = new T.Vector3();
  },
  floorTex(){ const n = 1024, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d");
    const g = x.createRadialGradient(n/2, n/2, n*.08, n/2, n/2, n*.5); g.addColorStop(0, "#6a4bc4"); g.addColorStop(.55, "#3a2a86"); g.addColorStop(1, "#140f33"); x.fillStyle = g; x.fillRect(0, 0, n, n);
    let s = 7; const rnd = () => (s = (s*16807) % 2147483647)/2147483647;
    for (let k = 0; k < 90; k++){ const r = 2 + rnd()*7, px = rnd()*n, py = rnd()*n; x.fillStyle = `rgba(255,${200 + rnd()*55 | 0},${150 + rnd()*100 | 0},${.08 + rnd()*.25})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
    x.strokeStyle = "rgba(255,255,255,.05)"; x.lineWidth = 3; for (let r = 1; r < 9; r++){ x.beginPath(); x.arc(n/2, n/2, r*60, 0, 7); x.stroke(); }
    return this.canvasTex(c); },
  cloudTex(){ const c = document.createElement("canvas"); c.width = 256; c.height = 140; const x = c.getContext("2d");
    [[70, 85, 44], [120, 62, 56], [176, 82, 46], [128, 96, 50], [92, 100, 36], [160, 104, 34]].forEach(([a, b, r]) => { const g = x.createRadialGradient(a, b - r*.3, r*.2, a, b, r); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.7, "rgba(248,246,255,.95)"); g.addColorStop(1, "rgba(235,230,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); });
    return this.canvasTex(c); },
  sideM(c){ return new this.T.MeshStandardMaterial({color: c, roughness: .6}); },
  canvasTex(c){ const t = new this.T.CanvasTexture(c); t.colorSpace = this.T.SRGBColorSpace; t.anisotropy = 8; return t; },
  emojiTex(e, n){ const c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"); x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `${Math.round(n*.8)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.fillText(e, n/2, n*.55); return this.canvasTex(c); },
  pipTex(v){ const n = 128, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d");
    const g = x.createRadialGradient(n*.4, n*.35, 4, n/2, n/2, n*.75); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#e9e4f5"); x.fillStyle = g; x.fillRect(0, 0, n, n);
    const P = {1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]}[v];
    P.forEach(([u, w]) => { x.fillStyle = v === 1 ? "#e03131" : "#1f1b2e"; x.beginPath(); x.arc(n/2 + u*30, n/2 + w*30, v === 1 ? 17 : 12, 0, 7); x.fill(); }); return this.canvasTex(c); },
  windowTex(){ const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#f3efe6"; x.fillRect(0, 0, 64, 128);
    for (let r = 0; r < 8; r++) for (let k = 0; k < 3; k++){ x.fillStyle = (r + k) % 3 ? "#5c7cfa" : "#ffd43b"; x.fillRect(6 + k*20, 6 + r*15, 12, 9); }
    const t = this.canvasTex(c); t.wrapS = t.wrapT = this.T.RepeatWrapping; return t; },
  /* 판 그림: 칸 32개 + 가운데 바다 지도 */
  atlas(){
    const N = this.lite() ? 1536 : 2048, H = this.H, k = N/(2*H), c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d");
    const F = `"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif`, E = `"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    const P = (x, z) => [(x + H)*k, (z + H)*k];
    /* 가운데 바다 + 대륙 */
    const sea = g.createRadialGradient(N/2, N/2, N*.05, N/2, N/2, N*.5); sea.addColorStop(0, "#6fd3f7"); sea.addColorStop(1, "#1c6fb8"); g.fillStyle = sea; g.fillRect(0, 0, N, N);
    g.globalAlpha = .9; const land = [[.3, .36, .1, .07], [.42, .32, .06, .05], [.62, .38, .12, .08], [.7, .55, .07, .1], [.36, .6, .06, .1], [.55, .66, .05, .04], [.78, .68, .06, .04]];
    land.forEach(([u, v, a, b], j) => { g.fillStyle = j % 2 ? "#8ce99a" : "#69db7c"; g.beginPath(); for (let t = 0; t < 6.3; t += .3){ const r = 1 + Math.sin(t*3 + j)*.18 + Math.cos(t*5 + j*2)*.1; g.lineTo(N*u + Math.cos(t)*N*a*r, N*v + Math.sin(t)*N*b*r); } g.fill(); });
    g.globalAlpha = .25; g.strokeStyle = "#fff"; g.lineWidth = 2; for (let r = 1; r < 6; r++){ g.beginPath(); g.ellipse(N/2, N/2, N*.08*r, N*.05*r, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.save(); g.translate(N*.36, N*.36); g.rotate(-Math.PI/4);
    g.font = `900 ${N*.07}px ${F}`; g.lineWidth = N*.012; g.strokeStyle = "rgba(20,30,80,.55)"; g.strokeText("세계 여행", 0, 0); g.fillStyle = "#fff"; g.fillText("세계 여행", 0, 0);
    g.font = `${N*.06}px ${E}`; g.fillText("🌏", 0, -N*.085); g.restore();
    /* 칸 */
    const SC = ["#ff922b", "#f06595", "#4dabf7", "#51cf66"];
    for (let i = 0; i < 32; i++){ const r = this.rect(i), t = MB_T[i], [x0, y0] = P(r.x - r.sx/2, r.z - r.sz/2), w = r.sx*k, h = r.sz*k, cx = x0 + w/2, cy = y0 + h/2, m = Math.min(w, h);
      const bg = i % 8 === 0 ? ({start: ["#8ce99a", "#2f9e44"], island: ["#99e9f2", "#1098ad"], fest: ["#e5dbff", "#7048e8"], fly: ["#d0ebff", "#1c7ed6"]})[t.k] : t.k === "key" ? ["#fff3bf", "#fab005"] : t.k === "tax" ? ["#f1f3f5", "#868e96"] : ["#fffdf7", "#f1e8d6"];
      const gr = g.createLinearGradient(x0, y0, x0 + w, y0 + h); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(x0, y0, w, h);
      g.strokeStyle = "rgba(60,40,20,.35)"; g.lineWidth = 3; g.strokeRect(x0 + 1.5, y0 + 1.5, w - 3, h - 3);
      const up = (f) => { g.save(); g.translate(cx, cy); g.rotate(-Math.PI/4); f(); g.restore(); };   // 💎 마름모 시점에서 글자가 똑바로 서게
      if (t.k === "city" || t.k === "tour"){   // 안쪽 띠: 줄 색 + 값
        const bh = m*.3, band = r.iz < 0 ? [x0, y0, w, bh] : r.iz > 0 ? [x0, y0 + h - bh, w, bh] : r.ix > 0 ? [x0 + w - bh, y0, bh, h] : [x0, y0, bh, h];
        g.fillStyle = t.k === "tour" ? "#12b886" : SC[MB_SIDE(i)]; g.fillRect(...band);
        const bx = band[0] + band[2]/2, byy = band[1] + band[3]/2; g.save(); g.translate(bx, byy); g.rotate(-Math.PI/4); g.fillStyle = "#fff"; g.font = `800 ${m*.15}px ${F}`; g.fillText(t.k === "tour" ? "관광지" : t.p.toLocaleString(), 0, 1); g.restore();
        const off = r.iz ? -r.iz*bh*.5 : 0, offx = r.ix ? -r.ix*bh*.5 : 0;
        g.save(); g.translate(cx + offx, cy + off); g.rotate(-Math.PI/4);
        g.font = `${m*.4}px ${E}`; g.fillText(t.e, 0, -m*.1);
        g.fillStyle = "#2b2350"; g.font = `800 ${m*.18}px ${F}`; g.fillText(t.n, 0, m*.27); g.restore();
      } else {
        up(() => { g.font = `${m*(i % 8 === 0 ? .42 : .42)}px ${E}`; g.fillText(t.e, 0, -m*.1);
          g.fillStyle = i % 8 === 0 || t.k === "tax" ? "#fff" : "#7a4b00"; g.font = `900 ${m*(i % 8 === 0 ? .15 : .16)}px ${F}`; g.lineWidth = m*.03; g.strokeStyle = "rgba(0,0,0,.35)";
          if (i % 8 === 0 || t.k === "tax") g.strokeText(t.n, 0, m*.27); g.fillText(t.n, 0, m*.27);
          if (t.k === "start"){ g.fillStyle = "#fff"; g.font = `700 ${m*.1}px ${F}`; g.fillText("월급 300", 0, m*.4); } }); }
    }
    const tx = this.canvasTex(c); return tx; },
  /* 건물 다시 만들기(바뀐 칸만) */
  bld(i, o, lv, tour){ const T = this.T, sig = `${o}|${lv}|${tour}`; if (this.bsig[i] === sig) return; this.bsig[i] = sig;
    if (this.bgrp[i]){ this.scene.remove(this.bgrp[i]); this.flags = this.flags.filter(f => f.parent !== this.bgrp[i]); this.spins = this.spins.filter(f => f.parent !== this.bgrp[i]); this.bgrp[i] = null; } if (o < 0) return;
    const r = this.rect(i), g = new T.Group(), G = this.geo, M = this.mat, pm = this.pm[o], add = (geo, m, x = 0, z = 0) => { const mm = new T.Mesh(geo, m); mm.position.set(x, 0, z); mm.castShadow = true; g.add(mm); return mm; };
    const along = r.ix ? [0, 1] : [1, 0];   // 칸이 긴 방향(가로로 늘어선 방향)
    if (tour || lv === 0){ add(G.pole, M.pole); const f = add(G.flag, pm); f.userData.ph = i; this.flags.push(f); }
    else if (lv === 4){ add(G.tbase, pm); add(G.tower, M.gold); const r2 = add(G.tring, pm); this.spins.push(r2); add(G.tball, M.gold); add(G.tspike, M.gold); }
    else { const sp = .5; [[1, G.house, G.roof], [2, G.bld, G.cap], [3, G.hotel, G.hcap]].forEach(([L, a, b], j) => { if (lv < L) return; const d = (j - 1)*sp, x = along[0]*d, z = along[1]*d;
        add(a, L === 1 ? M.wall : M.glass, x, z); add(b, pm, x, z); }); }
    const depth = (r.ix ? r.sx : r.sz)*.16; g.position.set(r.x + r.ix*depth, .22, r.z + r.iz*depth); g.scale.setScalar(lv === 4 ? .95 : .9);
    this.scene.add(g); this.bgrp[i] = g; },
  /* 말이 칸 i→j로 u만큼 갔을 때 자리 */
  spot(i, j, u, hop, q, fly){ const a = this.rect(i), b = this.rect(j), ox = (q % 2 - .5)*.5, oz = (Math.floor(q/2) - .5)*.5, e = u < .5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2, uu = fly ? e : u;
    return [a.x + (b.x - a.x)*uu + ox, .24 + Math.sin(Math.PI*u)*hop, a.z + (b.z - a.z)*uu + oz]; },
  /* 주사위 v가 위로 오게 하는 회전 */
  face(v){ return {1: [0, 0], 6: [Math.PI, 0], 2: [-Math.PI/2, 0], 5: [Math.PI/2, 0], 3: [0, Math.PI/2], 4: [0, -Math.PI/2]}[v]; },
  /* ---------- 그리기: 판 가운데 화면 자리(HUD 놓을 곳)를 돌려줘요 ---------- */
  draw(g, A, S, me, ui, G, kk){
    const T = this.T, R = this.R, w = Math.max(64, Math.round(A.w*kk)), h = Math.max(64, Math.round(A.h*kk)), fx = ui.fx, Tt = ui.fxT || 0, anim = G.live(S, Object.assign({}, ui, {dirty3: 0}));
    const pk = G.pickable(S, me) || [];
    const sig = [S.pos.join(","), S.own.join(","), S.lv.join(","), S.fest, S.t, S.ph, S.d.join(""), S.out.join(","), pk.join(","), w, h, anim ? "a" + Tt : ""].join("|");
    const tnow = performance.now()/1000, alive = S.win < 0;
    if (!anim && !alive && !this.moving() && sig === this.sig && this.cache){ g.drawImage(this.cache, A.x, A.y, A.w, A.h); return this.center; }
    this.sig = sig;
    if (R.domElement.width !== w || R.domElement.height !== h){ R.setSize(w, h, false); this.cam.aspect = w/h;
      /* 💎 마름모 시점: 판 대각선이 화면 가로·세로에 맞게 (모서리까지 보이게) */
      const D = (this.H + .45)*Math.SQRT2, t2 = Math.tan(T.MathUtils.degToRad(this.cam.fov/2)), d = Math.max(D*.84/t2, D*1.06/(t2*this.cam.aspect));
      const hz = d*.62/Math.SQRT2; this.home = {p: new T.Vector3(hz, d*.78, hz), l: new T.Vector3(.5, -.6, .5)}; this.cam.updateProjectionMatrix(); this.camK = this.camK ?? 0; this.camP = this.camP || this.home.p.clone(); this.camL = this.camL || this.home.l.clone(); }
    /* 🔍 칸을 누르면 카메라가 그 칸으로 부드럽게 다가가요 */
    { const fi = ui.info >= 0 ? ui.info : -1, H0 = this.home; let tp = H0.p, tl = H0.l;
      if (fi >= 0){ const r = this.rect(fi); tl = new T.Vector3(r.x, .4, r.z); tp = tl.clone().add(H0.p.clone().sub(H0.l).multiplyScalar(.5)); }
      this.camP.lerp(tp, .14); this.camL.lerp(tl, .14); this.camGoal = tp; this.cam.position.copy(this.camP); this.cam.lookAt(this.camL); }
    /* 땅 주인 색 · 건물 · 축제 */
    for (let i = 0; i < 32; i++){ const o = S.own[i], t = this.tint[i]; t.material.opacity = o >= 0 ? .22 : 0; if (o >= 0) t.material.color.setHex(this.pcol[o]);
      this.tiles[i].userData.side.color.setHex(o >= 0 ? this.pcol[o] : 0xf5efe3); this.bld(i, o, S.lv[i], MB_T[i].k === "tour"); this.pickP[i].visible = false; }
    pk.forEach(i => { const r = this.rect(i), p = this.pickP[i]; p.scale.set(r.sx - .1, r.sz - .1, 1); p.position.set(r.x, .24, r.z); p.visible = true; });
    if (S.fest >= 0){ const r = this.rect(S.fest); this.festS.position.set(r.x, 2.3, r.z); this.festS.visible = true; } else this.festS.visible = false;
    /* 말 */
    this.ring.visible = false;
    for (let q = 0; q < 4; q++){ const P = this.pawns[q]; if (q >= S.n || S.out.includes(q)){ P.visible = false; continue; }
      const W2 = G.where(S, q, ui), [x, y, z] = this.spot(W2.i, W2.j, W2.u, W2.hop, q, W2.fly); P.position.set(x, y, z); P.visible = true;
      if (q === S.t && S.win < 0 && W2.u === 0){ this.ring.position.set(x, .235, z); this.ring.material.color.setHex(this.pcol[q]); this.ring.visible = true; } }
    /* 주사위: 굴리는 동안 빙글빙글 → 나온 눈이 위로 */
    const rolling = fx && fx.k === "roll" && Tt < MB_DICE, dv = fx && fx.k === "roll" ? fx.d : S.d;
    this.dice.forEach((d, k) => { const [rx, rz] = this.face(dv[k]), yaw = k ? -.35 : .3;
      if (rolling){ const u = Tt/MB_DICE, sp = (1 - u)*(1 - u); d.position.set(1.4 + (k - .5)*1.15 + Math.sin(u*9 + k)*.6*(1 - u), .7 + Math.abs(Math.sin(u*Math.PI*3))*2.2*(1 - u), -2.1 - (k - .5)*1.15 + (1 - u)*2.2);
        d.rotation.set(rx + sp*(14 + k*5), yaw + sp*9, rz + sp*(11 - k*3)); }
      else { d.position.set(1.4 + (k - .5)*1.15, .7, -2.1 - (k - .5)*1.15); d.rotation.set(rx, yaw, rz); } });
    /* 🪙 동전 */
    const cfx = fx && ["buy", "build", "take", "fest"].includes(fx.k) && fx.i >= 0 && Tt < 60 ? fx : null;
    this.coins.forEach((c, k) => { if (!cfx){ c.visible = false; return; } const r = this.rect(cfx.i), u = Tt/60, a = k*0.63; c.visible = true; c.position.set(r.x + Math.cos(a)*.6*u, .5 + u*2.6 + Math.sin(k)*.2, r.z + Math.sin(a)*.6*u); c.material.opacity = 1 - u; });
    /* 🌤️ 살아 있는 판 */
    this.clouds.forEach((c, k) => { const u = c.userData; c.position.x = ((u.x + tnow*u.sp + 12) % 24) - 12; c.position.z = u.z + Math.sin(tnow*.2 + k)*.8; });
    { const a = tnow*.35, R2 = this.H + 2.2; this.plane.position.set(Math.cos(a)*R2, 3.6 + Math.sin(tnow*1.3)*.25, Math.sin(a)*R2); this.plane.material.rotation = -a + Math.PI*.75; }
    this.flags.forEach(f => { f.rotation.y = Math.sin(tnow*4 + f.userData.ph)*.35; });
    this.spins.forEach(r2 => { r2.rotation.y = tnow*1.5; r2.position.y = Math.sin(tnow*2)*.06; });
    if (this.festS.visible) this.festS.position.y = 2.3 + Math.sin(tnow*3)*.15;
    if (this.ring.visible){ const k = 1 + Math.sin(tnow*4)*.12; this.ring.scale.set(k, k, 1); this.ring.material.opacity = .6 + Math.sin(tnow*4)*.3;
      const q = S.t, P = this.pawns[q]; if (P && P.visible && !anim) P.position.y += Math.abs(Math.sin(tnow*3))*.12; }
    this.pickM.opacity = .22 + Math.sin(tnow*5)*.1;
    R.render(this.scene, this.cam);
    const cc = this.cache || (this.cache = document.createElement("canvas")); if (cc.width !== w || cc.height !== h){ cc.width = w; cc.height = h; }
    const x2 = cc.getContext("2d"); x2.clearRect(0, 0, w, h); x2.drawImage(R.domElement, 0, 0); g.drawImage(cc, A.x, A.y, A.w, A.h);
    /* HUD 자리: 판 안쪽 네모를 화면으로 */
    const hc = this.hcam || (this.hcam = this.cam.clone()); hc.aspect = this.cam.aspect; hc.fov = this.cam.fov; hc.position.copy(this.home.p); hc.lookAt(this.home.l); hc.updateProjectionMatrix(); hc.updateMatrixWorld();   // HUD는 늘 기본 시점 기준(가까이 볼 때 단추가 움직이지 않게)
    const pj = (x, z) => { this.v3.set(x, .2, z).project(hc); return [A.x + (this.v3.x + 1)/2*A.w, A.y + (1 - this.v3.y)/2*A.h]; };
    const I = this.H - this.C, [lx] = pj(-I, I), [rx] = pj(I, -I), [, ty] = pj(-I, -I), [, by] = pj(I, I), [mx, my] = pj(.3, .3);
    this.center = {x: mx, y: my, w: rx - lx, h: by - ty}; return this.center;
  },
  moving(){ return !!(this.camGoal && this.camP && this.camP.distanceTo(this.camGoal) > .02); },
  /* 눌린 곳 → 칸 번호 */
  pick(px, py, A){ if (this.st !== 2) return -1; const T = this.T, nd = new T.Vector2((px - A.x)/A.w*2 - 1, -((py - A.y)/A.h*2 - 1));
    this.ray.setFromCamera(nd, this.cam); const hit = this.ray.intersectObjects(this.tiles, false)[0]; return hit ? hit.object.userData.i : -1; }
};
