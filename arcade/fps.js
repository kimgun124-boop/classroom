/* =====================================================================
   🎯 블록 페인트 대작전 (2026.12.09) — 블록 세상 1인칭 페인트 슈팅 · 4 대 4 팀전
   - 마인크래프트·로블록스처럼 네모 블록으로 지은 맵 · 네모 동물 친구들(우리반 보드게임 트레이드마크 동물!)
   - 진짜 총 대신 🎨 페인트 블래스터: 맞으면 물감이 튀고, 물감을 많이 맞으면 '탈락' → 3초 뒤 우리 기지에서 다시 출동
   - 🔴 우리 팀(나 + 🤖 3명) vs 🔵 상대 팀(🤖 4명) · 먼저 목표 탈락 수를 채우거나 시간이 끝났을 때 많은 팀이 승리
   - 무기 두 가지: 🖌️ 페인트 라이플(연사) · 🔭 페인트 저격총(조준경 · 한 방) · 머리를 맞히면 🎯 헤드샷
   - 화면: 가운데 조준점 · 왼쪽 위 미니맵 · 위쪽 점수판·시간 · 오른쪽 위 탈락 소식 · 왼쪽 아래 체력 · 오른쪽 아래 물감(탄약)
   - 조작: 💻 WASD 이동 · 마우스 시점(화면 클릭하면 마우스가 잠겨요) · 클릭 발사 · 오른쪽 클릭/E 조준 · R 재장전 · Space 점프 · 1·2 무기 · Shift 달리기
           📱 왼쪽 엄지 = 움직이기 · 오른쪽 화면 끌기 = 둘러보기 · 큰 🎨 단추 = 발사 · 🎯 조준 · ⤴ 점프 · 🔄 재장전 · 🔁 무기
   - three.js는 이 게임을 열 때만 lib/three/에서 불러와요 · 블록 맵은 '보이는 면'만 한 덩어리로 만들어서 크롬북에서도 가볍게
   ===================================================================== */
const FPS3 = {
  st: 0, T: null, onReady: [],
  load(cb){
    if (this.st === 2){ cb && cb(); return; } if (cb) this.onReady.push(cb); if (this.st) return; this.st = 1;
    try { const c = document.createElement("canvas"); if (!(c.getContext("webgl2") || c.getContext("webgl"))) throw new Error("no webgl"); } catch(e){ this.st = -1; this.flush(); return; }
    import("./lib/three/three.module.min.js").then(T => { this.T = T; this.st = 2; this.flush(); }).catch(e => { console.warn("[페인트 대작전]", e); this.st = -1; this.flush(); });
  },
  flush(){ const L = this.onReady; this.onReady = []; L.forEach(f => { try { f(); } catch(e){ console.warn(e); } }); }
};

NG.defs.fp = () => {
  /* ---------- 맵 (블록) ---------- */
  const SX = 56, SY = 9, SZ = 40;
  const B = {AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, PLANK: 4, BRICK: 5, CRATE: 6, RED: 7, BLUE: 8, LEAF: 9, LOG: 10, SAND: 11, GOLD: 12};
  const V = new Uint8Array(SX*SY*SZ);
  const idx = (x, y, z) => (y*SZ + z)*SX + x;
  const get = (x, y, z) => (x < 0 || z < 0 || x >= SX || z >= SZ || y < 0) ? B.STONE : y >= SY ? B.AIR : V[idx(x, y, z)];
  const solid = (x, y, z) => get(x, y, z) !== B.AIR;
  function put(x, y, z, t){ if (x >= 0 && z >= 0 && x < SX && z < SZ && y >= 0 && y < SY) V[idx(x, y, z)] = t; }
  function fill(x0, x1, y0, y1, z0, z1, t){ for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, t); }
  /* 왼쪽(빨강) 절반만 그리고 오른쪽은 거울로 → 두 팀이 공평해요 */
  const mx = x => SX - 1 - x;
  function both(x0, x1, y0, y1, z0, z1, t){ fill(x0, x1, y0, y1, z0, z1, t); fill(mx(x1), mx(x0), y0, y1, z0, z1, t === B.RED ? B.BLUE : t); }
  function buildMap(){
    V.fill(0);
    fill(0, SX - 1, 0, 0, 0, SZ - 1, B.GRASS);
    fill(0, SX - 1, 1, 5, 0, 0, B.STONE); fill(0, SX - 1, 1, 5, SZ - 1, SZ - 1, B.STONE); fill(0, 0, 1, 5, 0, SZ - 1, B.STONE); fill(SX - 1, SX - 1, 1, 5, 0, SZ - 1, B.STONE);
    /* 가운데 광장은 모래 바닥 · 기지는 나무 바닥 */
    fill(17, 38, 0, 0, 15, 24, B.SAND); both(1, 9, 0, 0, 1, SZ - 2, B.PLANK);
    /* 🏠 기지 벽 (문 세 개: 북쪽 길 · 가운데 · 남쪽 길) */
    both(11, 11, 1, 3, 1, SZ - 2, B.PLANK); both(11, 11, 3, 3, 1, SZ - 2, B.RED);
    both(11, 11, 1, 3, 4, 8, B.AIR); both(11, 11, 1, 3, 17, 22, B.AIR); both(11, 11, 1, 3, 31, 35, B.AIR);
    both(11, 11, 3, 3, 3, 3, B.RED); both(11, 11, 3, 3, 9, 9, B.RED); both(11, 11, 3, 3, 16, 16, B.RED); both(11, 11, 3, 3, 23, 23, B.RED); both(11, 11, 3, 3, 30, 30, B.RED); both(11, 11, 3, 3, 36, 36, B.RED);
    /* 🏢 북쪽·남쪽 건물 (길 세 개를 나눠요) · 문과 창문 */
    [[11, 14], [25, 28]].forEach(([z0, z1]) => { fill(15, 40, 1, 4, z0, z1, B.BRICK); fill(16, 39, 1, 3, z0 + 1, z1 - 1, B.AIR); fill(15, 40, 4, 4, z0, z1, B.STONE);
      [[19, 20], [35, 36]].forEach(([x0, x1]) => fill(x0, x1, 1, 2, z0, z1, B.AIR));   // 문 (건물을 가로질러 지나가요)
      [24, 31].forEach(x => { fill(x, x + 1, 2, 2, z0, z0, B.AIR); fill(x, x + 1, 2, 2, z1, z1, B.AIR); }); });   // 창문
    /* 📦 가운데 광장: 상자 엄폐물 */
    both(21, 22, 1, 2, 18, 19, B.CRATE); both(24, 24, 1, 1, 21, 22, B.CRATE); both(25, 25, 1, 1, 16, 16, B.CRATE);
    fill(27, 28, 1, 1, 19, 20, B.GOLD); fill(27, 28, 2, 2, 19, 20, B.CRATE);   // 가운데 황금 받침 상자 (올라가면 넓게 보여요)
    /* 🅰️ 북쪽 길 · 🅱️ 남쪽 길: 상자 무더기 */
    both(17, 18, 1, 2, 4, 5, B.CRATE); both(23, 23, 1, 1, 7, 8, B.CRATE); both(26, 26, 1, 2, 3, 3, B.CRATE);
    both(17, 18, 1, 2, 34, 35, B.CRATE); both(23, 23, 1, 1, 31, 32, B.CRATE); both(26, 26, 1, 2, 36, 36, B.CRATE);
    /* 계단 (상자 위로 올라가요) */
    both(19, 19, 1, 1, 5, 5, B.CRATE); both(19, 19, 1, 1, 34, 34, B.CRATE); both(23, 23, 1, 1, 18, 18, B.CRATE);
    /* 🌳 나무 (기지 모서리) */
    [[3, 3], [3, 36], [7, 12], [7, 27]].forEach(([x, z]) => { both(x, x, 1, 3, z, z, B.LOG); both(x - 1, x + 1, 4, 5, z - 1, z + 1, B.LEAF); both(x, x, 6, 6, z, z, B.LEAF); });
    /* 기지 안 상자 (부활하자마자 숨을 곳) */
    both(9, 9, 1, 1, 12, 13, B.CRATE); both(9, 9, 1, 1, 26, 27, B.CRATE);
  }
  /* 🧭 걸을 수 있는 칸 (컴퓨터 친구 길찾기) */
  let WALK = null;
  function buildWalk(){ WALK = new Uint8Array(SX*SZ); for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) WALK[z*SX + x] = !solid(x, 1, z) && !solid(x, 2, z) && solid(x, 0, z) ? 1 : 0; }
  const walk = (x, z) => x >= 0 && z >= 0 && x < SX && z < SZ && WALK[z*SX + x] === 1;
  function path(sx, sz, tx, tz){ sx = Math.floor(sx); sz = Math.floor(sz); tx = Math.floor(tx); tz = Math.floor(tz);
    if (!walk(tx, tz)){ let best = null; for (let r = 1; r < 5 && !best; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (!best && walk(tx + dx, tz + dz)) best = [tx + dx, tz + dz]; if (!best) return null; [tx, tz] = best; }
    const prev = new Int16Array(SX*SZ).fill(-1), q = [sz*SX + sx]; prev[q[0]] = q[0]; let h = 0; const goal = tz*SX + tx;
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    while (h < q.length){ const c = q[h++]; if (c === goal) break; const cx = c % SX, cz = (c - cx)/SX;
      for (const [dx, dz] of D){ const nx = cx + dx, nz = cz + dz; if (!walk(nx, nz)) continue; if (dx && dz && (!walk(cx + dx, cz) || !walk(cx, cz + dz))) continue; const n = nz*SX + nx; if (prev[n] >= 0) continue; prev[n] = c; q.push(n); } }
    if (prev[goal] < 0) return null; const out = []; let c = goal; while (c !== prev[c]){ out.push([c % SX + .5, Math.floor(c/SX) + .5]); c = prev[c]; } return out.reverse(); }
  /* 🔦 블록 광선 (어디 벽에 맞나) */
  function ray(ox, oy, oz, dx, dy, dz, max){
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz), tdx = Math.abs(1/(dx || 1e-9)), tdy = Math.abs(1/(dy || 1e-9)), tdz = Math.abs(1/(dz || 1e-9));
    let tx = (sx > 0 ? x + 1 - ox : ox - x)*tdx, ty = (sy > 0 ? y + 1 - oy : oy - y)*tdy, tz = (sz > 0 ? z + 1 - oz : oz - z)*tdz, t = 0, n = [0, 0, 0];
    for (let i = 0; i < 400; i++){
      if (x < 0 || z < 0 || x >= SX || z >= SZ) return null;   // 맵 밖(담장 위 하늘)으로 나가면 아무 데도 안 맞아요
      if (solid(x, y, z) && !(y >= SY)) return {d: t, x, y, z, n};
      if (tx < ty && tx < tz){ x += sx; t = tx; tx += tdx; n = [-sx, 0, 0]; } else if (ty < tz){ y += sy; t = ty; ty += tdy; n = [0, -sy, 0]; } else { z += sz; t = tz; tz += tdz; n = [0, 0, -sz]; }
      if (t > max || y > SY + 2) return null; }
    return null; }
  const see = (a, b) => { const ax = a.x, ay = a.y + 1.6, az = a.z, bx = b.x - ax, by = b.y + 1.2 - ay, bz = b.z - az, d = Math.hypot(bx, by, bz); const h = ray(ax, ay, az, bx/d, by/d, bz/d, d); return !h; };

  /* ---------- 사람 · 컴퓨터 ---------- */
  const R = .3, HT = 1.8, EYE = 1.6, GRAV = 24, JUMP = 8.3, WALKV = 4.6, RUNV = 6.6;
  const WEP = {
    rf: {e: "🖌️", n: "페인트 라이플", mag: 30, cd: 7, dmg: 24, hd: 2, sp: .012, rl: 90, zoom: 55, kick: .0035},
    sn: {e: "🔭", n: "페인트 저격총", mag: 5, cd: 48, dmg: 100, hd: 1, sp: .002, rl: 120, zoom: 22, kick: .03, scope: 1}
  };
  const TEAM = [{n: "빨강 팀", e: "🔴", c: "#ff4d4f", c3: 0xff4d4f, paint: 0x4dabf7, ani: ["🐯", "🦊", "🐷", "🐔"]}, {n: "파랑 팀", e: "🔵", c: "#339af0", c3: 0x339af0, paint: 0xff6b6b, ani: ["🐧", "🐸", "🐼", "🐰"]}];
  const BOTN = {"🐯": "호랑이", "🦊": "여우", "🐷": "돼지", "🐔": "닭", "🐧": "펭귄", "🐸": "개구리", "🐼": "판다", "🐰": "토끼"};
  const LV = [{n: "쉬움", acc: .075, react: 45, turn: .07, me: .55, rng: 28}, {n: "보통", acc: .05, react: 30, turn: .1, me: .75, rng: 34}, {n: "어려움", acc: .03, react: 18, turn: .14, me: 1, rng: 42}];   /* me: 컴퓨터가 나를 맞힐 때 물감 양 · rng: 컴퓨터가 알아채는 거리 */
  const GOALS = [10, 20, 30], TIME = 4*60*60;
  /* 🌐 온라인 (2026.12.09): 방장 기기가 심판(체력·탈락·점수·🤖 컴퓨터) · 친구 기기는 '내 움직임·내가 맞힌 것'을 바로 보내요 (총싸움은 반응이 빨라야 해서) */
  const O = NG.opt || {}, party = O.party || null, myIdx = party === "guest" ? (O.idx | 0) : 0;
  let outbox = [], oseq = 0, lastQ = {}, EVQ = [], TRQ = [], sendT = 0, myLife = -1, inN = {};
  let A = [], me = null, lv = 1, goal = 20, tLeft = TIME, sc = [0, 0], state = "menu", feed = [], msgs = [], streak = 0, lastKillT = -999, frame = 0, kills = 0, deaths = 0, heads = 0, hitT = 0, dmgT = 0, dmgDir = 0, endT = 0, fx = [];
  const SPAWN = [[3, 15], [3, 24], [5, 18], [5, 21], [6, 16], [6, 23], [2, 19], [8, 20]];
  function spawnAt(a){ const L = SPAWN.map(([x, z]) => a.team ? [mx(x) + .5, z + .5] : [x + .5, z + .5]); const p = L[Math.floor(Math.random()*L.length)];
    a.life = (a.life || 0) + 1; a.x = p[0]; a.z = p[1]; a.y = 1; a.vx = a.vy = a.vz = 0; a.hp = 100; a.alive = true; a.inv = 120; a.yaw = a.team ? -Math.PI/2 : Math.PI/2; a.pitch = 0; a.ammo = WEP[a.w].mag; a.rl = 0; a.path = null; a.tg = null; }
  function mkActor(team, i, ix, sid){ const ani = TEAM[team].ani[i % 4], hum = sid != null;
    const a = {team, i, ix, hum, bot: !hum, me: ix === myIdx && hum, sid, life: 0, ani, name: hum ? who(noOf_(sid)) : `🤖 ${BOTN[ani]}`, w: "rf", k: 0, d: 0, fcd: 0, onG: false, mv: 0, step: 0, lane: i % 3, think: 0, seenT: 0, strafe: 1, strT: 0, stuck: 0, lx: 0, lz: 0};
    spawnAt(a); return a; }
  function collide(x, y, z){ for (let ix = Math.floor(x - R); ix <= Math.floor(x + R); ix++) for (let iy = Math.floor(y); iy <= Math.floor(y + HT - .01); iy++) for (let iz = Math.floor(z - R); iz <= Math.floor(z + R); iz++) if (solid(ix, iy, iz)) return true; return false; }
  function physics(a, wx, wz, jump){
    a.vx = wx; a.vz = wz; if (jump && a.onG){ a.vy = JUMP; a.onG = false; }
    a.vy -= GRAV/60; if (a.vy < -30) a.vy = -30;
    let nx = a.x + a.vx/60; if (!collide(nx, a.y, a.z)) a.x = nx; else { a.hitWall = 1; }
    let nz = a.z + a.vz/60; if (!collide(a.x, a.y, nz)) a.z = nz; else { a.hitWall = 1; }
    let ny = a.y + a.vy/60; if (!collide(a.x, ny, a.z)){ a.y = ny; a.onG = false; } else { if (a.vy < 0){ a.y = Math.floor(ny) + 1; a.onG = true; } a.vy = 0; }
    if (a.y < -5) spawnAt(a); }

  /* ---------- 쏘기 ---------- */
  function hitActor(ox, oy, oz, dx, dy, dz, maxD, shooter){
    let best = null;
    for (const b of A){ if (!b.alive || b === shooter || b.team === shooter.team) continue;
      const boxes = [[b.x - .34, b.y, b.z - .34, b.x + .34, b.y + 1.45, b.z + .34, 0], [b.x - .28, b.y + 1.45, b.z - .28, b.x + .28, b.y + 1.98, b.z + .28, 1]];
      for (const [x0, y0, z0, x1, y1, z1, hd] of boxes){ let tmin = 0, tmax = maxD; const O = [ox, oy, oz], D = [dx, dy, dz], L = [x0, y0, z0], H = [x1, y1, z1]; let ok = true;
        for (let k = 0; k < 3 && ok; k++){ if (Math.abs(D[k]) < 1e-9){ if (O[k] < L[k] || O[k] > H[k]) ok = false; continue; } let t1 = (L[k] - O[k])/D[k], t2 = (H[k] - O[k])/D[k]; if (t1 > t2) [t1, t2] = [t2, t1]; tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) ok = false; }
        if (ok && (!best || tmin < best.d - (hd ? .05 : 0))) best = {d: tmin, b, hd}; } }
    return best; }
  function fire(a){
    const W = WEP[a.w]; if (a.rl > 0 || a.fcd > 0 || !a.alive) return false;
    if (a.ammo <= 0){ reload(a); return false; }
    a.ammo--; a.fcd = W.cd; a.shotT = frame;
    const sp = (a.me ? (W.sp*(scoped && a.w === "sn" ? .2 : scoped ? .6 : 1)*(a.mv > .5 ? 2.2 : 1)*(a.onG ? 1 : 2.5)) : LV[lv].acc*(a.w === "sn" ? .6 : 1)) + (a.me ? 0 : 0);
    const yaw = a.yaw + (Math.random() - .5)*2*sp, pit = a.pitch + (Math.random() - .5)*2*sp;
    const dx = Math.sin(yaw)*Math.cos(pit), dy = Math.sin(pit), dz = Math.cos(yaw)*Math.cos(pit), ox = a.x, oy = a.y + EYE, oz = a.z;
    const wall = ray(ox, oy, oz, dx, dy, dz, 80), wd = wall ? wall.d : 80, h = hitActor(ox, oy, oz, dx, dy, dz, wd, a);
    const end = h ? h.d : wd, ex = ox + dx*end, ey = oy + dy*end, ez = oz + dz*end;
    G3.tracer(a, ex, ey, ez); if (party === "host") TRQ.push([a.ix, r2(ex), r2(ey), r2(ez)]);
    if (party === "guest" && a.me){ q(["f", r2(ex), r2(ey), r2(ez)]); if (h && h.b.alive && !(h.b.inv > 0)){ q(["h", h.b.ix, W.dmg*(h.hd ? W.hd : 1), h.hd ? 1 : 0, r2(dx), r2(dz)]); hitT = h.hd ? 14 : 9; tone(h.hd ? 1500 : 1100, h.hd ? 1900 : 1300, .05, "sine", .08); G3.splat(null, ex, ey, ez, TEAM[a.team].c3, 10); } }
    else if (h){ damage(h.b, W.dmg*(h.hd ? W.hd : 1), a, h.hd, [dx, dz]); G3.splat(null, ex, ey, ez, TEAM[a.team].c3, 10); }
    else if (wall) G3.decal(ex, ey, ez, wall.n, TEAM[a.team].c3);
    if (a.me){ recoil += W.kick; flash = 4; sfxShot(a.w); if (a.ammo === 0) setTimeout(() => reload(a), 120); }
    else if (Math.hypot(a.x - me.x, a.z - me.z) < 26) tone(260, 120, .05, "square", .02);
    return true; }
  const r2 = v => Math.round(v*100)/100;
  function q(e){ outbox.push([++oseq, ...e]); if (outbox.length > 60) outbox.shift(); }
  function reload(a){ if (a.rl > 0 || a.ammo === WEP[a.w].mag) return; a.rl = WEP[a.w].rl; if (a.me){ tone(500, 700, .06, "triangle", .05); tone(700, 500, .06, "triangle", .05, .5); } }
  function damage(b, d, a, hd, dir){
    if (!b.alive || b.inv > 0) return; if (b.hum && a.bot) d *= LV[lv].me; b.hp -= d; b.hitT = 8;
    if (party === "host" && b.hum && !b.me) EVQ.push(["d", b.ix, a.ix]);
    if (a.me){ hitT = hd ? 14 : 9; tone(hd ? 1500 : 1100, hd ? 1900 : 1300, .05, "sine", .08); }
    if (b.me){ dmgT = 26; dmgDir = Math.atan2(-dir[0], -dir[1]); try { tone(200, 120, .1, "sawtooth", .06); } catch(e) {} }
    if (!b.me && !b.tg) b.tg = a;   // 맞으면 쏜 쪽을 돌아봐요
    if (b.hp <= 0){ b.alive = false; b.hp = 0; b.respT = 180; b.d++; a.k++; sc[a.team]++; if (party === "host") EVQ.push(["k", a.ix, b.ix, hd ? 1 : 0]); killed(a, b, hd); } }
  /* 탈락 소식 · 내 기록 (방장 기기는 바로, 친구 기기는 방장이 보낸 소식으로) */
  function killed(a, b, hd){
    { G3.pop(b); feed.unshift({a, b, hd, t: 300}); feed.length = Math.min(feed.length, 5);
      if (a.me){ kills++; if (hd) heads++; streak = frame - lastKillT < 260 ? streak + 1 : 1; lastKillT = frame;
        const SN = ["", "", "🔥 더블 탈락!", "🔥🔥 트리플 탈락!", "⚡ 쿼드라 탈락!!", "🌈 페인트 대폭발!!!"];
        say(hd ? "🎯 헤드샷!" : "🎨 탈락시켰어요!", "#ffe066"); if (streak >= 2) say(SN[Math.min(5, streak)], "#ff922b", 1);
        try { SFX.gold(); } catch(e) {} }
      if (b.me){ deaths++; streak = 0; scoped = false; say(`😵 ${a.ani} ${a.name}에게 탈락! 3초 뒤 다시 출동`, "#ffa8a8"); } } }
  function hurt(a){ dmgT = 26; dmgDir = Math.atan2(a.x - me.x, a.z - me.z); try { tone(200, 120, .1, "sawtooth", .06); } catch(e) {} }
  function snap(){ const ak = {}; for (const k in lastQ) ak[k] = lastQ[k];
    return {st: state, t: tLeft, sc, g: goal, ak, tr: TRQ.splice(0, 40), A: A.map(a => [r2(a.x), r2(a.y), r2(a.z), Math.round(a.yaw*1000)/1000, Math.round(a.pitch*1000)/1000, Math.ceil(a.hp), a.alive ? 1 : 0, a.w === "sn" ? 1 : 0, Math.round(a.mv*10)/10, a.inv > 0 ? 1 : 0, a.life, a.k, a.d])}; }
  function applySnap(s){ if (!A.length) return;
    sc = s.sc; tLeft = s.t; goal = s.g || goal; if (s.st === "end" && state === "play") endGame();
    const ak = s.ak && s.ak[myIdx]; if (ak != null) outbox = outbox.filter(o => o[0] > ak);
    s.A.forEach((v, j) => { const a = A[j]; if (!a) return; const [x, y, z, yw, pt, hp, al, w, mv, inv, life, k, d] = v; a.hp = hp; a.inv = inv ? 30 : 0; a.k = k; a.d = d;
      if (a.me){ if (life !== myLife){ myLife = life; a.x = x; a.y = y; a.z = z; a.yaw = yw; a.pitch = pt; a.vx = a.vy = a.vz = 0; if (al && !a.alive && frame > 30) say("💪 다시 출동!", "#69db7c"); a.ammo = WEP[a.w].mag; a.rl = 0; }
        a.alive = !!al; if (!al) a.respT = Math.max(1, a.respT || 180); return; }
      if (!a.alive && al){ a.x = x; a.y = y; a.z = z; a.yaw = yw; }
      a.nx = x; a.ny = y; a.nz = z; a.nyaw = yw; a.pitch = pt; a.alive = !!al; a.w = w ? "sn" : "rf"; a.mv = mv; });
    (s.tr || []).forEach(([i, ex, ey, ez]) => { const a = A[i]; if (!a || a.me) return; a.shotT = frame; G3.tracer(a, ex, ey, ez); wallMark(a, ex, ey, ez);
      if (Math.hypot(a.x - me.x, a.z - me.z) < 26) tone(260, 120, .05, "square", .02); }); }
  function wallMark(a, ex, ey, ez){ const ox = a.x, oy = a.y + EYE, oz = a.z, dx = ex - ox, dy = ey - oy, dz = ez - oz, d = Math.hypot(dx, dy, dz); if (d < .1) return;
    const h = ray(ox, oy, oz, dx/d, dy/d, dz/d, d + .3); if (h && Math.abs(h.d - d) < .4) G3.decal(ex, ey, ez, h.n, TEAM[a.team].c3); }
  function applyEv(L){ L.forEach(e => { const a = A[e[1]], b = A[e[2]]; if (!a || !b) return;
    if (e[0] === "k"){ b.alive = false; b.respT = 180; killed(a, b, !!e[3]); }
    else if (e[0] === "d" && b.me) hurt(a); }); }
  /* 방장: 친구 기기가 보낸 움직임·명중 */
  function readRemote(){
    for (const a of A){ if (!a.hum || a.me) continue; const r = O.remote && O.remote[a.ix] != null ? PARTY.remoteIn(a.ix) : null, m = r && r.m;
      if (m && m.n !== inN[a.ix]){ inN[a.ix] = m.n; a.inT = frame; }
      a.bot = !r || !r.open || frame - (a.inT || 0) > 300;   // 5초 넘게 소식이 없으면 🤖 컴퓨터가 대신 움직여요
      if (!m || a.bot) continue;
      if (m.p && a.alive && m.p[7] === a.life){ const [x, y, z, yw, pt, mv, w] = m.p; a.x = x; a.y = y; a.z = z; a.yaw = yw; a.pitch = pt; a.mv = mv; a.w = w ? "sn" : "rf"; }
      (m.q || []).forEach(e => { if (e[0] <= (lastQ[a.ix] || 0)) return; lastQ[a.ix] = e[0];
        if (e[1] === "f"){ TRQ.push([a.ix, e[2], e[3], e[4]]); G3.tracer(a, e[2], e[3], e[4]); wallMark(a, e[2], e[3], e[4]); a.shotT = frame; }
        else if (e[1] === "h"){ const b = A[e[2]]; if (b && b.alive && b.team !== a.team && a.alive) damage(b, Math.min(100, +e[3] || 0), a, !!e[4], [e[5], e[6]]); } }); } }
  function say(t, c = "#fff", big = 0){ msgs.push({t, c, big, k: 110}); if (msgs.length > 3) msgs.shift(); }
  function sfxShot(w){ try { if (w === "sn"){ tone(180, 60, .22, "sawtooth", .07); tone(900, 300, .08, "square", .04); } else { tone(420, 160, .05, "square", .045); tone(1600, 600, .02, "sine", .03); } } catch(e) {} }

  /* ---------- 🤖 컴퓨터 친구 ---------- */
  const LANES = [[[20, 6], [36, 6], [44, 6]], [[18, 20], [28, 20], [38, 19]], [[20, 33], [36, 33], [44, 33]]];
  function botStep(a){
    const L = LV[lv]; a.think--;
    /* 보이는 적 찾기 (잠깐씩) */
    if (a.think <= 0){ a.think = 8 + Math.floor(Math.random()*6); let best = null, bd = 1e9;
      for (const b of A){ if (!b.alive || b.team === a.team) continue; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < LV[lv].rng && d < bd && see(a, b)){ best = b; bd = d; } }
      if (best){ if (a.tg !== best){ a.tg = best; a.seenT = 0; } } else if (a.tg && (!a.tg.alive || !see(a, a.tg))){ a.last = a.tg.alive ? [a.tg.x, a.tg.z] : null; a.tg = null; }
      if (a.tg && !a.tg.alive) a.tg = null; }
    let wx = 0, wz = 0;
    if (a.tg){ const b = a.tg, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), ty = Math.atan2(dx, dz), tp = Math.atan2(b.y + 1.15 - (a.y + EYE), d);
      let dy = ty - a.yaw; while (dy > Math.PI) dy -= Math.PI*2; while (dy < -Math.PI) dy += Math.PI*2;
      a.yaw += Math.max(-L.turn, Math.min(L.turn, dy)); a.pitch += (tp - a.pitch)*.2; a.seenT++;
      if (a.seenT > L.react && Math.abs(dy) < .12 && (frame + a.i*13 + a.team*7) % 56 < 22) fire(a);   // 🤖 끊어 쏘기 (쉴 틈이 있어요)
      if (--a.strT <= 0){ a.strT = 30 + Math.floor(Math.random()*50); a.strafe = Math.random() < .5 ? -1 : 1; }
      const want = d > 16 ? 1 : d < 7 ? -.6 : 0, sx = Math.cos(ty), sz = -Math.sin(ty);
      wx = (Math.sin(ty)*want + sx*a.strafe*.8)*WALKV*.8; wz = (Math.cos(ty)*want + sz*a.strafe*.8)*WALKV*.8;
      if (!walk(Math.floor(a.x + wx*.25), Math.floor(a.z + wz*.25))){ a.strafe = -a.strafe; wx *= .2; wz *= .2; } }
    else {
      if (!a.path || !a.path.length){ const ln = LANES[a.lane], tgt = a.last || (() => { const p = ln[Math.min(ln.length - 1, Math.floor(Math.random()*ln.length))]; return a.team ? [mx(p[0]), p[1]] : p; })();
        if (a.last && Math.hypot(a.last[0] - a.x, a.last[1] - a.z) < 2) { a.last = null; } a.path = path(a.x, a.z, tgt[0], tgt[1]); a.last = null; if (Math.random() < .25) a.lane = Math.floor(Math.random()*3); }
      if (a.path && a.path.length){ const [px, pz] = a.path[0], dx = px - a.x, dz = pz - a.z, d = Math.hypot(dx, dz);
        if (d < .35) a.path.shift(); else { wx = dx/d*WALKV; wz = dz/d*WALKV; const ty = Math.atan2(dx, dz); let dy = ty - a.yaw; while (dy > Math.PI) dy -= Math.PI*2; while (dy < -Math.PI) dy += Math.PI*2; a.yaw += dy*.15; a.pitch *= .9; } } }
    /* 끼면 다시 길 찾기 */
    if (++a.stT >= 60){ a.stT = 0; if (Math.hypot(a.x - a.lx, a.z - a.lz) < .4 && !a.tg){ a.path = null; a.lane = Math.floor(Math.random()*3); } a.lx = a.x; a.lz = a.z; }
    if (a.ammo <= 0 || (!a.tg && a.ammo < 10)) reload(a);
    a.mv = Math.hypot(wx, wz)/WALKV; physics(a, wx, wz, a.hitWall && a.onG && Math.random() < .2); a.hitWall = 0; }

  /* ---------- 내 조작 ---------- */
  const keys = {}; let look = {dx: 0, dy: 0}, joy = null, lookP = null, fireHold = false, scoped = false, recoil = 0, flash = 0, sens = (() => { try { return +localStorage.getItem("fp.sens") || 1; } catch(e){ return 1; } })(), locked = false, touchUI = false;
  function meStep(){
    const a = me; if (!a.alive) return;
    a.yaw -= look.dx; a.pitch = Math.max(-1.45, Math.min(1.45, a.pitch - look.dy + recoil)); look.dx = look.dy = 0; recoil *= .7; if (recoil < 1e-4) recoil = 0;
    let fx_ = 0, fz_ = 0; if (keys.KeyW || keys.ArrowUp) fz_ += 1; if (keys.KeyS || keys.ArrowDown) fz_ -= 1; if (keys.KeyA || keys.ArrowLeft) fx_ -= 1; if (keys.KeyD || keys.ArrowRight) fx_ += 1;
    if (joy){ fx_ += joy.x; fz_ += -joy.y; }
    const m = Math.min(1, Math.hypot(fx_, fz_)), run = (keys.ShiftLeft || keys.ShiftRight || (joy && Math.hypot(joy.x, joy.y) > .95)) && !scoped, v = (run ? RUNV : WALKV)*(scoped ? .55 : 1);
    let wx = 0, wz = 0; if (m > .05){ const n = Math.hypot(fx_, fz_), ux = fx_/n*m, uz = fz_/n*m, s = Math.sin(a.yaw), c = Math.cos(a.yaw); wx = (s*uz - c*ux)*v; wz = (c*uz + s*ux)*v; }
    a.mv = m; physics(a, wx, wz, keys.Space || keys.__jump); keys.__jump = false; a.hitWall = 0;
    if (fireHold && (a.w === "rf" || a.fcd <= 0)) { if (fire(a) && a.w === "sn"){ fireHold = false; } } }
  function setW(w){ if (!me || me.w === w) return; me.w = w; me.ammo = Math.min(me.ammo, WEP[w].mag); me.ammo = me.wa && me.wa[w] != null ? me.wa[w] : WEP[w].mag; me.rl = 0; me.fcd = 20; scoped = false; tone(600, 900, .05, "triangle", .05); G3.gun(); }

  /* ---------- 🧊 3D 그리기 ---------- */
  const G3 = {
    ok: false, R: null, S: null, cam: null, world: null, chars: new Map(), decals: [], di: 0, parts: [], tracers: [], view: null,
    init(){ const T = FPS3.T, root = $("#fpRoot"); if (!T || !root) return;
      const R = this.R = new T.WebGLRenderer({antialias: false, powerPreference: "high-performance"}); R.setPixelRatio(Math.min(1.25, window.devicePixelRatio || 1)); R.outputColorSpace = T.SRGBColorSpace;
      R.domElement.className = "fp-cv"; root.prepend(R.domElement);
      const S = this.S = new T.Scene(); S.background = new T.Color(0x8fd3ff); S.fog = new T.Fog(0x8fd3ff, 30, 75);
      S.add(new T.HemisphereLight(0xdff3ff, 0x6a8f4e, 1.15)); const sun = new T.DirectionalLight(0xfff4d6, 1.5); sun.position.set(20, 40, 12); S.add(sun);
      this.cam = new T.PerspectiveCamera(72, 1, .05, 140); S.add(this.cam);
      this.atlas = this.mkAtlas(T); this.buildWorld(T); this.clouds(T);
      this.dmat = TEAM.map(t => new T.MeshBasicMaterial({map: this.splatTex(T), color: t.c3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}));
      const dg = new T.PlaneGeometry(.55, .55); for (let i = 0; i < 160; i++){ const m = new T.Mesh(dg, this.dmat[0]); m.visible = false; S.add(m); this.decals.push(m); }
      this.cube = new T.BoxGeometry(.14, .14, .14); this.pmat = {}; this.trGeo = new T.CylinderGeometry(.012, .012, 1, 4); this.trGeo.translate(0, .5, 0); this.trGeo.rotateX(Math.PI/2);
      this.gun(); this.ok = true; this.fit(); },
    fit(){ if (!this.R) return; const st = $("#fpRoot"); if (!st) return; const w = st.clientWidth || 800, h = st.clientHeight || 500; this.R.setSize(w, h, false); this.cam.aspect = w/h; this.cam.updateProjectionMatrix(); },
    /* 블록 그림판 (16×16 점 그림 · 마인크래프트 느낌) */
    mkAtlas(T){ const c = document.createElement("canvas"); c.width = 64; c.height = 64; const x = c.getContext("2d"); let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
      const tile = (i, f) => { const ox = (i % 4)*16, oy = Math.floor(i/4)*16; for (let px = 0; px < 16; px++) for (let py = 0; py < 16; py++){ x.fillStyle = f(px, py, rnd()); x.fillRect(ox + px, oy + py, 1, 1); } };
      const sh = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v*k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
      tile(0, (px, py, r) => sh("#6abe30", .85 + r*.3));                                                  // 0 잔디 위
      tile(1, (px, py, r) => py < 3 + (px*7 % 3) ? sh("#6abe30", .85 + r*.3) : sh("#8b5a2b", .8 + r*.35));  // 1 잔디 옆
      tile(2, (px, py, r) => sh("#8b5a2b", .8 + r*.35));                                                   // 2 흙
      tile(3, (px, py, r) => sh("#8e9aa6", .78 + r*.32 - ((px*3 + py*5) % 11 === 0 ? .2 : 0)));            // 3 돌
      tile(4, (px, py, r) => sh("#c8955a", (py % 4 === 3 ? .72 : .92) + r*.16 - ((px + (Math.floor(py/4) % 2)*8) % 16 === 0 ? .18 : 0)));   // 4 나무판
      tile(5, (px, py, r) => (py % 4 === 3 || (px + (Math.floor(py/4) % 2)*4) % 8 === 7) ? sh("#d8c9a0", .75) : sh("#e3b778", .9 + r*.15));  // 5 벽돌
      tile(6, (px, py, r) => (px < 2 || py < 2 || px > 13 || py > 13 || px === py || px === 15 - py) ? sh("#7a4a1c", .9 + r*.1) : sh("#b97a3a", .9 + r*.2));  // 6 상자
      tile(7, (px, py, r) => (px < 1 || py < 1 || px > 14 || py > 14) ? "#ffd8d8" : sh("#ff4d4f", .85 + r*.2));   // 7 빨강
      tile(8, (px, py, r) => (px < 1 || py < 1 || px > 14 || py > 14) ? "#d6ecff" : sh("#339af0", .85 + r*.2));   // 8 파랑
      tile(9, (px, py, r) => r < .18 ? sh("#2f6b1f", .7) : sh("#4caf35", .75 + r*.35));                    // 9 나뭇잎
      tile(10, (px, py, r) => sh("#6b4423", (px % 4 === 0 ? .7 : .95) + r*.15));                           // 10 나무 기둥
      tile(11, (px, py, r) => sh("#e8d39a", .9 + r*.15));                                                   // 11 모래
      tile(12, (px, py, r) => (px < 1 || py < 1 || px > 14 || py > 14) ? "#fff3bf" : sh("#fcc419", .85 + r*.25));   // 12 황금
      tile(13, (px, py, r) => { const d = Math.hypot(px - 7.5, py - 7.5); return sh("#a0703c", d % 3 < 1 ? .7 : .95); });   // 13 나무 기둥 위
      const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t; },
    tileOf(b, f){ /* f: 0 위 · 1 아래 · 2 옆 */ if (b === B.GRASS) return f === 0 ? 0 : f === 1 ? 2 : 1; if (b === B.LOG) return f === 2 ? 10 : 13; return {2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 11: 11, 12: 12}[b] ?? 3; },
    buildWorld(T){ const P = [], N = [], U = [], C = [], I = []; let v = 0;
      const F = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], .8], [[-1, 0, 0], [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], .8], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], .5], [[0, 0, 1], [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], .68], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], .68]];
      for (let y = 0; y < SY; y++) for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++){ const b = V[idx(x, y, z)]; if (!b) continue;
        F.forEach(([n, q, br], fi) => { const ax = x + n[0], ay = y + n[1], az = z + n[2]; if (ay < 0) return; if (ax >= 0 && az >= 0 && ax < SX && az < SZ && ay < SY && V[idx(ax, ay, az)] && V[idx(ax, ay, az)] !== B.LEAF) return; if (ax < 0 || az < 0 || ax >= SX || az >= SZ) return;
          const ti = this.tileOf(b, fi === 2 ? 0 : fi === 3 ? 1 : 2), u0 = (ti % 4)/4, v0 = 1 - Math.floor(ti/4)/4, e = 1/4 - .002;
          q.forEach(c => { P.push(x + c[0], y + c[1], z + c[2]); N.push(...n); C.push(br, br, br); });
          if (fi === 2 || fi === 3) U.push(u0, v0 - e, u0 + e, v0 - e, u0 + e, v0, u0, v0); else U.push(u0 + e, v0 - e, u0 + e, v0, u0, v0, u0, v0 - e);
          I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setAttribute("color", new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
      this.world = new T.Mesh(g, new T.MeshLambertMaterial({map: this.atlas, vertexColors: true})); this.S.add(this.world); },
    clouds(T){ const m = new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .85, fog: false}); this.cl = [];
      for (let i = 0; i < 9; i++){ const c = new T.Mesh(new T.BoxGeometry(6 + Math.random()*8, 1, 3 + Math.random()*5), m); c.position.set(Math.random()*90 - 15, 22 + Math.random()*4, Math.random()*80 - 20); this.S.add(c); this.cl.push(c); } },
    splatTex(T){ const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#fff";
      x.beginPath(); x.arc(32, 32, 17, 0, 7); x.fill(); for (let i = 0; i < 9; i++){ const a = i/9*7 + Math.random()*.4, r = 18 + Math.random()*10; x.beginPath(); x.arc(32 + Math.cos(a)*r, 32 + Math.sin(a)*r, 3 + Math.random()*5, 0, 7); x.fill(); }
      return new T.CanvasTexture(c); },
    faceTex(T, ani, col){ const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = col; x.fillRect(0, 0, 64, 64);
      x.font = `50px ${EMOJI}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ani, 32, 36); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; },
    /* 네모 동물 친구 (로블록스 느낌) */
    char(a){ const T = FPS3.T; let o = this.chars.get(a); if (o) return o;
      const tc = TEAM[a.team], shirt = new T.MeshLambertMaterial({color: tc.c3}), pants = new T.MeshLambertMaterial({color: 0x343a40}), skin = new T.MeshLambertMaterial({color: a.team ? 0xd0ebff : 0xffe3e3});
      const g = new T.Group(), box = (w, h, d, m, x, y, z, par = g) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); par.add(b); return b; };
      const legL = new T.Group(), legR = new T.Group(); legL.position.set(-.13, .8, 0); legR.position.set(.13, .8, 0); g.add(legL, legR); box(.24, .8, .26, pants, 0, -.4, 0, legL); box(.24, .8, .26, pants, 0, -.4, 0, legR);
      box(.55, .65, .3, shirt, 0, 1.13, 0);
      const armL = new T.Group(), armR = new T.Group(); armL.position.set(-.38, 1.42, 0); armR.position.set(.38, 1.42, 0); g.add(armL, armR); box(.2, .6, .22, skin, 0, -.28, 0, armL); box(.2, .6, .22, skin, 0, -.28, 0, armR);
      armR.rotation.x = -1.3; armL.rotation.x = -1.1; armL.rotation.z = -.35; box(.12, .14, .6, new T.MeshLambertMaterial({color: 0xffd43b}), 0, -.55, .12, armR); box(.16, .2, .2, new T.MeshLambertMaterial({color: tc.c3}), 0, -.5, -.08, armR);
      const fm = new T.MeshLambertMaterial({map: this.faceTex(T, a.ani, a.team ? "#d0ebff" : "#ffe3e3")}), hm = [skin, skin, skin, skin, fm, skin];
      const head = new T.Mesh(new T.BoxGeometry(.5, .5, .5), hm); head.position.set(0, 1.71, 0); g.add(head);
      const ring = box(.62, .08, .62, new T.MeshBasicMaterial({color: tc.c3}), 0, 2.08, 0); ring.visible = false;   // 팀 표시 (머리 위 띠)
      o = {g, legL, legR, armL, armR, head, ring, shirt}; this.S.add(g); this.chars.set(a, o); return o; },
    /* 내 블래스터 (화면 오른쪽 아래) */
    gun(){ const T = FPS3.T; if (!T || !this.cam) return; if (this.view) this.cam.remove(this.view); const g = new T.Group(), W = me ? me.w : "rf";
      const m = c => new T.MeshLambertMaterial({color: c}), bx = (w, h, d, c, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m(c)); b.position.set(x, y, z); g.add(b); return b; };
      if (W === "sn"){ bx(.07, .09, .9, 0x495057, 0, 0, -.35); bx(.1, .14, .32, TEAM[0].c3, 0, -.02, .05); bx(.05, .05, .22, 0x212529, 0, .1, -.1); bx(.08, .16, .07, 0x343a40, 0, -.13, .08); bx(.06, .06, .06, 0xffd43b, 0, .1, -.22); }
      else { bx(.09, .11, .55, TEAM[0].c3, 0, 0, -.2); bx(.06, .06, .2, 0x343a40, 0, .01, -.55); const tank = bx(.13, .13, .13, 0x4dabf7, 0, .12, -.1); tank.material.emissive = new T.Color(0x113355); bx(.07, .17, .08, 0x343a40, 0, -.14, .02); }
      const fl = new T.Mesh(new T.PlaneGeometry(.22, .22), new T.MeshBasicMaterial({color: 0xffe066, transparent: true, opacity: .9, depthWrite: false})); fl.position.set(0, .01, W === "sn" ? -.82 : -.67); fl.visible = false; g.add(fl); this.fl = fl;
      g.scale.setScalar(.46); g.position.set(.22, -.2, -.5); this.view = g; this.cam.add(g); },
    tracer(a, ex, ey, ez){ if (!this.ok) return; const T = FPS3.T; let o = this.tracers.find(t => !t.visible);
      if (!o){ if (this.tracers.length > 40) return; o = new T.Mesh(this.trGeo, new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .8})); this.S.add(o); this.tracers.push(o); }
      let sx = a.x, sy = a.y + EYE - .12, sz = a.z; if (a.me){ const v = new T.Vector3(.2, -.18, -.85); this.cam.localToWorld(v); sx = v.x; sy = v.y; sz = v.z; }
      const d = Math.hypot(ex - sx, ey - sy, ez - sz); o.position.set(sx, sy, sz); o.lookAt(ex, ey, ez); o.scale.set(a.w === "sn" ? 2.5 : 1, a.w === "sn" ? 2.5 : 1, d); o.material.color.setHex(TEAM[a.team].c3); o.material.opacity = .85; o.visible = true; o.userData.t = a.w === "sn" ? 14 : 5; },
    decal(x, y, z, n, col){ if (!this.ok) return; const m = this.decals[this.di++ % this.decals.length]; m.material = this.dmat[col === TEAM[0].c3 ? 0 : 1];
      m.position.set(x + n[0]*.01, y + n[1]*.01, z + n[2]*.01); m.lookAt(x + n[0], y + n[1], z + n[2]); m.rotateZ(Math.random()*6); const s = .7 + Math.random()*.6; m.scale.set(s, s, s); m.visible = true; },
    splat(_, x, y, z, col, n){ if (!this.ok) return; const T = FPS3.T, mat = this.pmat[col] || (this.pmat[col] = new T.MeshBasicMaterial({color: col}));
      for (let i = 0; i < n && this.parts.length < 220; i++){ const p = new T.Mesh(this.cube, mat); p.position.set(x, y, z); this.S.add(p); this.parts.push({m: p, vx: (Math.random() - .5)*5, vy: Math.random()*4 + 1, vz: (Math.random() - .5)*5, t: 30 + Math.random()*20}); } },
    pop(b){ const o = this.chars.get(b); if (o) o.g.visible = false; this.splat(null, b.x, b.y + 1, b.z, TEAM[b.team].c3, 16); this.splat(null, b.x, b.y + 1.2, b.z, TEAM[1 - b.team].c3, 14); },
    frame(){ if (!this.ok || !me) return; const T = FPS3.T, cam = this.cam, a = me;
      const bob = a.onG && a.mv > .1 && a.alive ? Math.sin(frame*.28)*.04*a.mv : 0;
      if (a.alive){ cam.position.set(a.x, a.y + EYE + bob, a.z); cam.rotation.set(0, 0, 0); cam.rotation.order = "YXZ"; cam.rotation.y = a.yaw + Math.PI; cam.rotation.x = a.pitch; }
      else { /* 탈락하면 위에서 내려다봐요 */ cam.position.set(a.x, a.y + 6 + (180 - a.respT)*.01, a.z + 3); cam.lookAt(a.x, a.y, a.z); }
      const W = WEP[a.w], fov = scoped ? W.zoom : 72; if (Math.abs(cam.fov - fov) > .1){ cam.fov += (fov - cam.fov)*.35; cam.updateProjectionMatrix(); }
      if (this.view){ this.view.visible = a.alive && !(scoped && W.scope); this.view.position.set(scoped ? 0 : .2, (scoped ? -.12 : -.19) + bob*.5 + (a.rl > 0 ? -.08*Math.sin(Math.PI*a.rl/W.rl) : 0), -.5 + Math.min(.05, recoil*6)); this.view.rotation.x = a.rl > 0 ? -.5*Math.sin(Math.PI*a.rl/W.rl) : 0; }
      if (this.fl){ this.fl.visible = flash > 0; this.fl.rotation.z = Math.random()*3; }
      for (const b of A){ if (b.me) continue; const o = this.char(b); o.g.visible = b.alive && !(b.inv > 0 && frame % 10 < 4);
        if (!b.alive) continue; o.g.position.set(b.x, b.y, b.z); o.g.rotation.y = b.yaw; const sw = b.mv > .1 ? Math.sin(b.step)*.7 : 0; o.legL.rotation.x = sw; o.legR.rotation.x = -sw; o.head.rotation.x = -b.pitch*.6;
        o.ring.visible = b.team === me.team; o.shirt.emissive && o.shirt.emissive.setHex(b.hitT > 0 ? 0x666666 : 0); }
      this.tracers.forEach(t => { if (!t.visible) return; if (--t.userData.t <= 0) t.visible = false; else t.material.opacity *= .78; });
      for (let i = this.parts.length - 1; i >= 0; i--){ const p = this.parts[i]; p.vy -= .35; p.m.position.x += p.vx/60; p.m.position.y += p.vy/60*3; p.m.position.z += p.vz/60; if (p.m.position.y < 1.03 && solid(Math.floor(p.m.position.x), 0, Math.floor(p.m.position.z))) { p.m.position.y = 1.03; p.vx *= .5; p.vz *= .5; p.vy = 0; }
        if (--p.t <= 0){ this.S.remove(p.m); this.parts.splice(i, 1); } }
      this.cl && this.cl.forEach((c, i) => { c.position.x += .01 + i*.002; if (c.position.x > 80) c.position.x = -30; });
      this.R.render(this.S, cam); },
    destroy(){ try { this.R && this.R.dispose(); this.R && this.R.forceContextLoss && this.R.forceContextLoss(); } catch(e) {} this.chars.clear(); this.parts = []; this.tracers = []; this.decals = []; this.ok = false; }
  };

  /* ---------- 화면 (HTML) ---------- */
  const CSS = `<style>
  #fpRoot{position:absolute;inset:0;overflow:hidden;background:#8fd3ff;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Jua",sans-serif;color:#fff}
  #fpRoot .fp-cv{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}
  .fp-hud{position:absolute;inset:0;pointer-events:none}
  .fp-x{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px}
  .fp-x i{position:absolute;background:#fff;box-shadow:0 0 2px #000}
  .fp-x i:nth-child(1){left:12px;top:0;width:2px;height:8px}.fp-x i:nth-child(2){left:12px;bottom:0;width:2px;height:8px}.fp-x i:nth-child(3){top:12px;left:0;height:2px;width:8px}.fp-x i:nth-child(4){top:12px;right:0;height:2px;width:8px}
  .fp-hit{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px;opacity:0}.fp-hit i{position:absolute;left:14px;top:-2px;width:3px;height:12px;background:#fff;transform-origin:1px 17px}
  .fp-hit.hd i{background:#ffe066}
  .fp-scope{position:absolute;inset:0;display:none;background:radial-gradient(circle at 50% 50%,transparent 0 31vmin,#000 31.3vmin)}
  .fp-scope:before,.fp-scope:after{content:"";position:absolute;background:rgba(0,0,0,.85)}.fp-scope:before{left:50%;top:18vmin;bottom:18vmin;width:2px}.fp-scope:after{top:50%;left:calc(50% - 31vmin);right:calc(50% - 31vmin);height:2px}
  .fp-top{position:absolute;top:calc(6px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;background:rgba(15,20,40,.62);padding:4px 14px;border-radius:14px;font-size:22px}
  .fp-top b{font-size:28px}.fp-top .r{color:#ff8787}.fp-top .b{color:#74c0fc}.fp-top small{font-size:15px;opacity:.85;margin:0 6px}
  .fp-mm{position:absolute;left:calc(8px + env(safe-area-inset-left));top:calc(50px + env(safe-area-inset-top));border:3px solid rgba(255,255,255,.75);border-radius:10px;background:rgba(10,15,30,.55)}
  .fp-feed{position:absolute;right:calc(10px + env(safe-area-inset-right));top:calc(8px + env(safe-area-inset-top));display:flex;flex-direction:column;align-items:flex-end;gap:4px}
  .fp-feed div{background:rgba(15,20,40,.62);padding:3px 10px;border-radius:9px;font-size:15px;white-space:nowrap}.fp-feed div.me{outline:2px solid #ffe066}
  .fp-hp{position:absolute;left:calc(12px + env(safe-area-inset-left));bottom:calc(12px + env(safe-area-inset-bottom));background:rgba(15,20,40,.62);border-radius:12px;padding:6px 12px;font-size:24px;min-width:170px}
  .fp-hp .bar{height:9px;border-radius:5px;background:rgba(255,255,255,.2);margin-top:4px;overflow:hidden}.fp-hp .bar i{display:block;height:100%;background:linear-gradient(90deg,#51cf66,#94d82d)}
  .fp-am{position:absolute;right:calc(12px + env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));background:rgba(15,20,40,.62);border-radius:12px;padding:6px 14px;text-align:right}
  .fp-am b{font-size:34px}.fp-am small{font-size:15px;opacity:.85;display:block}
  .fp-msg{position:absolute;left:0;right:0;top:30%;text-align:center;text-shadow:0 2px 0 #000,0 0 8px #000}
  .fp-msg div{font-size:30px;margin:4px 0}.fp-msg div.big{font-size:42px}
  .fp-dmg{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 50%,transparent 55%,rgba(255,40,40,.55))}
  .fp-dmgA{position:absolute;left:50%;top:50%;width:0;height:0}.fp-dmgA i{position:absolute;left:-30px;top:-170px;width:60px;height:22px;border-radius:50%;background:rgba(255,60,60,.8);opacity:0}
  .fp-dead{position:absolute;left:50%;top:58%;transform:translateX(-50%);background:rgba(15,20,40,.7);padding:10px 20px;border-radius:14px;font-size:24px;display:none}
  .fp-btn{position:absolute;pointer-events:auto;border:3px solid rgba(255,255,255,.75);background:rgba(15,20,40,.45);color:#fff;border-radius:50%;font:22px "Jua",sans-serif;display:none;align-items:center;justify-content:center;touch-action:none}
  .fp-btn.on{background:rgba(255,212,59,.55)}
  .fp-touch .fp-btn{display:flex}
  .fp-fire{right:calc(26px + env(safe-area-inset-right));bottom:calc(110px + env(safe-area-inset-bottom));width:96px;height:96px;font-size:40px;background:rgba(255,77,79,.45)}
  .fp-fire2{left:calc(28px + env(safe-area-inset-left));bottom:calc(200px + env(safe-area-inset-bottom));width:66px;height:66px;font-size:28px;background:rgba(255,77,79,.4)}
  .fp-aim{right:calc(140px + env(safe-area-inset-right));bottom:calc(170px + env(safe-area-inset-bottom));width:64px;height:64px}
  .fp-jmp{right:calc(130px + env(safe-area-inset-right));bottom:calc(84px + env(safe-area-inset-bottom));width:62px;height:62px}
  .fp-rld{right:calc(36px + env(safe-area-inset-right));bottom:calc(220px + env(safe-area-inset-bottom));width:54px;height:54px;font-size:20px}
  .fp-sw{right:calc(205px + env(safe-area-inset-right));bottom:calc(110px + env(safe-area-inset-bottom));width:56px;height:56px;font-size:20px}
  .fp-joy{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:3px solid rgba(255,255,255,.55);background:rgba(15,20,40,.25);display:none}
  .fp-joy i{position:absolute;left:35px;top:35px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.7)}
  .fp-touch .fp-am{bottom:calc(12px + env(safe-area-inset-bottom));right:auto;left:calc(200px + env(safe-area-inset-left))}
  .fp-tip{position:absolute;left:50%;bottom:calc(86px + env(safe-area-inset-bottom));transition:opacity .6s;transform:translateX(-50%);background:rgba(15,20,40,.62);padding:5px 14px;border-radius:12px;font-size:16px;white-space:nowrap}
  .fp-touch .fp-tip{display:none}
  .fp-menu{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,rgba(30,60,120,.55),rgba(10,20,40,.8));pointer-events:auto;z-index:3}
  .fp-menu .box{background:rgba(255,255,255,.96);color:#1c2430;border-radius:22px;padding:20px 24px;max-width:560px;width:92%;box-shadow:0 12px 40px rgba(0,0,0,.45);max-height:92%;overflow:auto}
  .fp-menu h2{margin:0 0 4px;font-size:30px}.fp-menu p{margin:4px 0;font-size:16px;color:#495057;line-height:1.5}
  .fp-menu .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}.fp-menu .row span{min-width:84px;font-size:17px}
  .fp-menu button{font:18px "Jua",sans-serif;border:2px solid #ced4da;background:#f8f9fa;border-radius:12px;padding:6px 14px;cursor:pointer}
  .fp-menu button.on{background:#ffe066;border-color:#f08c00}
  .fp-menu .go{width:100%;margin-top:10px;font-size:26px;padding:10px;background:linear-gradient(#ff6b6b,#e03131);color:#fff;border:0;border-radius:16px}
  .fp-menu .keys{background:#f1f3f5;border-radius:12px;padding:8px 12px;font-size:14px;color:#495057;line-height:1.6}
  .fp-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;text-shadow:0 2px 0 #000}
  </style>`;
  let root = null, el = {}, mm = null, mmBG = null;
  function html(){
    return CSS + `<div id="fpRoot"><div class="fp-hud">
      <div class="fp-scope"></div><div class="fp-dmg"></div><div class="fp-dmgA"><i></i></div>
      <div class="fp-x"><i></i><i></i><i></i><i></i></div><div class="fp-hit"><i style="transform:rotate(45deg)"></i><i style="transform:rotate(135deg)"></i><i style="transform:rotate(225deg)"></i><i style="transform:rotate(315deg)"></i></div>
      <div class="fp-top"></div><canvas class="fp-mm" width="168" height="120"></canvas><div class="fp-feed"></div><div class="fp-msg"></div><div class="fp-dead"></div>
      <div class="fp-hp"></div><div class="fp-am"></div><div class="fp-tip">🖱️ 화면을 클릭하면 마우스로 조준해요 · WASD 이동 · 마우스 조준 · 클릭 발사 · 오른쪽 클릭 조준 · R 재장전 · 1·2 무기 · Shift 달리기</div>
      <div class="fp-joy"><i></i></div>
      <div class="fp-btn fp-fire" data-b="fire">🎨</div><div class="fp-btn fp-fire2" data-b="fire">🎨</div><div class="fp-btn fp-aim" data-b="aim">🎯</div><div class="fp-btn fp-jmp" data-b="jump">⤴</div><div class="fp-btn fp-rld" data-b="rld">🔄</div><div class="fp-btn fp-sw" data-b="sw">🔁</div>
    </div><div class="fp-load">🧱 블록 세상을 짓는 중…</div></div>`; }
  function menu(){
    const m = document.createElement("div"); m.className = "fp-menu";
    const seg = (k, L, cur) => L.map(([v, t]) => `<button data-k="${k}" data-v="${v}" class="${v == cur ? "on" : ""}">${t}</button>`).join("");
    const draw = () => { m.innerHTML = `<div class="box"><h2>🎯 블록 페인트 대작전</h2>
      <p>네모 블록 세상에서 🔴 빨강 팀과 🔵 파랑 팀이 <b>페인트 블래스터</b>로 대결해요! 물감을 많이 맞으면 <b>탈락</b> → 3초 뒤 기지에서 다시 출동. 먼저 목표 탈락 수를 채우면 승리!</p>
      <div class="row"><span>🤖 상대 실력</span>${seg("lv", [[0, "쉬움"], [1, "보통"], [2, "어려움"]], lv)}</div>
      <div class="row"><span>🏁 목표</span>${seg("goal", [[10, "10 탈락"], [20, "20 탈락"], [30, "30 탈락"]], goal)}</div>
      <div class="row"><span>🖱️ 마우스 감도</span>${seg("sens", [[.6, "느리게"], [1, "보통"], [1.6, "빠르게"]], sens)}</div>
      <div class="keys">💻 <b>WASD</b> 이동 · <b>마우스</b> 둘러보기 · <b>클릭</b> 발사 · <b>오른쪽 클릭/E</b> 조준 · <b>R</b> 재장전 · <b>Space</b> 점프 · <b>Shift</b> 달리기 · <b>1</b> 🖌️ 라이플 · <b>2</b> 🔭 저격총<br>
      📱 왼쪽 엄지로 움직이고, 오른쪽 화면을 끌어서 둘러봐요 · 🎨 발사 · 🎯 조준 · ⤴ 점프 · 🔄 재장전 · 🔁 무기<br>🎯 머리를 맞히면 헤드샷! 기지 바닥에서는 부활 뒤 잠깐 무적이에요</div>
      <button class="go">▶ 출동!</button></div>`; };
    draw(); m.addEventListener("pointerdown", e => { e.stopPropagation(); const b = e.target.closest("button"); if (!b) return; getAC();
      if (b.classList.contains("go")){ m.remove(); start(); return; }
      const k = b.dataset.k, v = +b.dataset.v; if (k === "lv") lv = v; else if (k === "goal") goal = v; else if (k === "sens"){ sens = v; try { localStorage.setItem("fp.sens", v); } catch(e) {} }
      try { localStorage.setItem("fp.opt", JSON.stringify({lv, goal})); } catch(e) {} draw(); });
    root.appendChild(m); }
  function start(){ if (!WALK){ buildMap(); buildWalk(); } A = [];
    /* 👥 사람은 번갈아 빨강·파랑 (방장 빨강) → 빈자리는 🤖 컴퓨터로 4 대 4 */
    const H = NG.sids.slice(0, 8), cnt = [0, 0];
    H.forEach((sid, j) => { const t = j % 2; A.push(mkActor(t, cnt[t]++, j, sid)); });
    [0, 1].forEach(t => { while (cnt[t] < 4) A.push(mkActor(t, cnt[t]++, A.length)); });
    me = A[myIdx] || A[0]; me.me = true;
    me.wa = {rf: WEP.rf.mag, sn: WEP.sn.mag}; sc = [0, 0]; tLeft = TIME; feed = []; msgs = []; kills = deaths = heads = 0; streak = 0; state = "play"; frame = 0;
    say(`🎯 ${goal} 탈락을 먼저 채우는 팀이 승리!`, "#ffe066", 1); if (party) say(`${TEAM[me.team].e} 나는 ${TEAM[me.team].n}!`, TEAM[me.team].c); G3.gun(); try { SFX.gold(); } catch(e) {} }
  function endGame(){ if (state !== "play") return; state = "end"; endT = 0; scoped = false; try { document.exitPointerLock && document.exitPointerLock(); } catch(e) {}
    const red = sc[0] > sc[1], draw_ = sc[0] === sc[1], win = !draw_ && red === (me.team === 0); say(draw_ ? "🤝 무승부!" : `${red ? "🔴 빨강" : "🔵 파랑"} 팀 승리!! ${win ? "🏆" : "😢"}`, win ? "#ffe066" : "#d0bfff", 1); }
  function finish(){ if (state === "over") return; state = "over";
    const draw_ = sc[0] === sc[1], win = !draw_ && (sc[0] > sc[1]) === (me.team === 0), score = kills*100 + heads*50 + (win ? 500 + lv*200 : draw_ ? 200 : 0);
    if (party === "host") try { PARTY.sendSnap(snap(), EVQ.splice(0), 0); PARTY.sendAll({t: "end", w: sc[0] > sc[1] ? 0 : 1, wins: [], sc}); } catch(e) {}
    const board = party ? `<div style="margin-top:6px;text-align:left;font-size:14px">${[0, 1].map(t => `<div>${TEAM[t].e} ${A.filter(a => a.team === t).sort((x, y) => y.k - x.k).map(a => `${a.ani}${esc(a.name)} <b>${a.k}</b>`).join(" · ")}</div>`).join("")}</div>` : "";
    if (party === "guest"){ const mine = NG.sids[myIdx]; NG.sids = [mine].concat(NG.sids.filter((_, j) => j !== myIdx)); }   // 내 기기에는 내 기록으로
    NG.over(score, `<div>${win ? "🏆 우리 팀 승리!" : draw_ ? "🤝 무승부" : "😢 아쉽게 졌어요"} · 🔴 ${sc[0]} : ${sc[1]} 🔵${party ? " · 🌐 온라인" : ` · 🤖 ${LV[lv].n}`}</div><div>🎨 탈락시킨 수 <b>${kills}</b> · 🎯 헤드샷 <b>${heads}</b> · 😵 탈락 <b>${deaths}</b></div>${board}`);
    if (party){ const box = $("#ngOver"), ag = box && box.querySelector('[data-ng="again"]'), hm = box && box.querySelector('[data-ng="home"]');
      if (ag){ if (party === "host") ag.onclick = e => { e.stopPropagation(); PARTY.again(); }; else { ag.textContent = "⏳ 방장이 다시 시작하길 기다려요"; ag.onclick = e => e.stopPropagation(); } }
      if (hm) hm.onclick = e => { e.stopPropagation(); PARTY.leave(); NG.close(); }; } }

  /* ---------- 진행 ---------- */
  function guestStep(){
    frame++; if (state === "end"){ if (++endT > 400) finish(); return; }   // 방장 '끝' 소식이 안 오면 조금 뒤 내 기기에서 마무리
    for (const a of A){ if (a.me){ if (a.fcd > 0) a.fcd--; if (a.rl > 0 && --a.rl === 0) a.ammo = WEP[a.w].mag; if (a.alive) meStep(); else if (a.respT > 0) a.respT--; }
      else if (a.nx != null && a.alive){ const dx = a.nx - a.x, dz = a.nz - a.z; if (Math.hypot(dx, dz) > 4){ a.x = a.nx; a.z = a.nz; a.y = a.ny; } else { a.x += dx*.3; a.y += (a.ny - a.y)*.3; a.z += dz*.3; }
        let dy = a.nyaw - a.yaw; while (dy > Math.PI) dy -= Math.PI*2; while (dy < -Math.PI) dy += Math.PI*2; a.yaw += dy*.35; }
      if (a.inv > 0) a.inv--; if (a.hitT > 0) a.hitT--; a.step += a.mv*.26; }
    if (me.wa) me.wa[me.w] = me.ammo;
    if (++sendT >= 2){ sendT = 0; PARTY.sendIn({p: [r2(me.x), r2(me.y), r2(me.z), Math.round(me.yaw*1000)/1000, Math.round(me.pitch*1000)/1000, Math.round(me.mv*10)/10, me.w === "sn" ? 1 : 0, myLife], q: outbox}, outbox.length > 0 && frame % 6 === 0); }
    if (flash > 0) flash--; if (hitT > 0) hitT--; if (dmgT > 0) dmgT--;
    feed.forEach(f => f.t--); feed = feed.filter(f => f.t > 0); msgs.forEach(m => m.k--); msgs = msgs.filter(m => m.k > 0); }
  function step(){
    if (state === "menu" || state === "done" || state === "over" || !me) return;
    if (party === "guest") return guestStep();
    frame++;
    if (party === "host" && ++sendT >= 4){ sendT = 0; PARTY.sendSnap(snap(), EVQ.splice(0), 0); }
    if (state === "end"){ if (++endT > 150) { state = "done"; finish(); } return; }
    if (--tLeft <= 0){ endGame(); return; }
    if (party === "host") readRemote();
    for (const a of A){ if (a.fcd > 0) a.fcd--; if (a.inv > 0) a.inv--; if (a.hitT > 0) a.hitT--;
      if (a.rl > 0 && --a.rl === 0){ a.ammo = WEP[a.w].mag; }
      if (!a.alive){ if (--a.respT <= 0){ spawnAt(a); if (a.me){ say("💪 다시 출동!", "#69db7c"); } } continue; }
      if (a.me) meStep(); else if (a.bot) botStep(a); a.step += a.mv*.26; }
    if (me.wa) me.wa[me.w] = me.ammo;
    if (sc[0] >= goal || sc[1] >= goal) endGame();
    if (flash > 0) flash--; if (hitT > 0) hitT--; if (dmgT > 0) dmgT--;
    feed.forEach(f => f.t--); feed = feed.filter(f => f.t > 0); msgs.forEach(m => m.k--); msgs = msgs.filter(m => m.k > 0); }
  function drawMini(){ if (!mm) return; const g = mm.getContext("2d"), k = 3;
    if (!mmBG){ mmBG = document.createElement("canvas"); mmBG.width = SX*k; mmBG.height = SZ*k; const b = mmBG.getContext("2d");
      for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++){ const t = get(x, 1, z); b.fillStyle = t === B.AIR ? (get(x, 0, z) === B.SAND ? "rgba(232,211,154,.55)" : get(x, 0, z) === B.PLANK ? "rgba(200,149,90,.5)" : "rgba(106,190,48,.45)") : t === B.LEAF || t === B.LOG ? "rgba(47,107,31,.9)" : t === B.CRATE ? "#b97a3a" : t === B.RED ? "#ff4d4f" : t === B.BLUE ? "#339af0" : "rgba(230,230,240,.9)"; b.fillRect(x*k, z*k, k, k); } }
    g.clearRect(0, 0, mm.width, mm.height); g.drawImage(mmBG, 0, 0);
    for (const a of A){ if (!a.alive || a.me) continue; const ally = a.team === me.team;   /* 상대는 쏘는 순간 1.5초 동안만 빨간 점으로 보여요 */
      if (!ally && !(frame - (a.shotT || -999) < 90)) continue; g.fillStyle = ally ? "#ff8787" : "#4dabf7"; g.beginPath(); g.arc(a.x*k, a.z*k, 3.2, 0, 7); g.fill(); }
    if (me.alive){ g.save(); g.translate(me.x*k, me.z*k); g.rotate(-me.yaw + Math.PI); g.fillStyle = "#ffe066"; g.strokeStyle = "#000"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 5); g.lineTo(-5, 5); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  let lastHud = "";
  function hudDraw(){ if (!root || !me) return;
    const W = WEP[me.w], tsec = Math.max(0, Math.ceil(tLeft/60)), top = `<span class="r">🔴</span><b class="r">${sc[0]}</b><small>${Math.floor(tsec/60)}:${String(tsec % 60).padStart(2, "0")} · 목표 ${goal}</small><b class="b">${sc[1]}</b><span class="b">🔵</span>`;
    if (el.top.innerHTML !== top) el.top.innerHTML = top;
    const hp = `❤️ ${Math.ceil(me.hp)}<div class="bar"><i style="width:${me.hp}%;${me.hp < 35 ? "background:linear-gradient(90deg,#ff6b6b,#ffa8a8)" : ""}"></i></div>`; if (el.hp.innerHTML !== hp) el.hp.innerHTML = hp;
    const am = `<b>${me.rl > 0 ? "🔄" : me.ammo}</b> / ${W.mag}<small>${W.e} ${W.n}${me.rl > 0 ? " · 물감 채우는 중" : ""}</small>`; if (el.am.innerHTML !== am) el.am.innerHTML = am;
    const fd = feed.map(f => `<div class="${f.a.me || f.b.me ? "me" : ""}" style="opacity:${Math.min(1, f.t/40)}"><span style="color:${TEAM[f.a.team].c}">${f.a.ani} ${esc(f.a.name)}</span> ${f.hd ? "🎯" : "🎨"} <span style="color:${TEAM[f.b.team].c}">${f.b.ani} ${esc(f.b.name)}</span></div>`).join("");
    if (fd !== lastHud){ el.feed.innerHTML = fd; lastHud = fd; }
    el.msg.innerHTML = msgs.map(m => `<div class="${m.big ? "big" : ""}" style="color:${m.c};opacity:${Math.min(1, m.k/25)}">${m.t}</div>`).join("");
    el.hit.style.opacity = hitT > 0 ? hitT/10 : 0; el.hit.classList.toggle("hd", hitT > 10);
    el.dmg.style.opacity = dmgT > 0 ? dmgT/26 : 0; if (dmgT > 0){ el.dmgA.style.transform = `rotate(${(dmgDir - me.yaw)*-180/Math.PI}deg)`; el.dmgA.firstChild.style.opacity = dmgT/26; } else el.dmgA.firstChild.style.opacity = 0;
    const sc_ = scoped && W.scope && me.alive; el.scope.style.display = sc_ ? "block" : "none"; el.x.style.display = sc_ || !me.alive ? "none" : "block";
    el.x.style.transform = `scale(${1 + (me.mv > .5 ? .5 : 0) + recoil*20})`;
    el.dead.style.display = me.alive ? "none" : "block"; if (!me.alive) el.dead.textContent = `😵 탈락! ${Math.ceil(me.respT/60)}초 뒤 다시 출동`;
    if (el.aim) el.aim.classList.toggle("on", scoped); if (el.tip) el.tip.style.opacity = frame < 60*9 && !locked ? 1 : 0; }

  /* ---------- 손가락 · 마우스 · 키보드 ---------- */
  function setTouch(on){ touchUI = on; root && root.classList.toggle("fp-touch", on); }
  function btn(b, d){ if (state !== "play" || !me) return;
    if (b === "fire") fireHold = d; else if (!d) return; else if (b === "aim") scoped = !scoped && me.alive; else if (b === "jump") keys.__jump = true; else if (b === "rld") reload(me); else if (b === "sw") setW(me.w === "rf" ? "sn" : "rf"); }
  const self = {
    dom: true, full: true, maxSteps: 3,
    init(){ $("#ngDom").innerHTML = html(); const d = $("#ngDom"); d.style.cssText = "position:absolute;inset:0"; root = $("#fpRoot");
      el = {top: root.querySelector(".fp-top"), hp: root.querySelector(".fp-hp"), am: root.querySelector(".fp-am"), feed: root.querySelector(".fp-feed"), msg: root.querySelector(".fp-msg"), hit: root.querySelector(".fp-hit"), dmg: root.querySelector(".fp-dmg"), dmgA: root.querySelector(".fp-dmgA"), scope: root.querySelector(".fp-scope"), x: root.querySelector(".fp-x"), dead: root.querySelector(".fp-dead"), tip: root.querySelector(".fp-tip"), joy: root.querySelector(".fp-joy"), aim: root.querySelector(".fp-aim")};
      mm = root.querySelector(".fp-mm"); mmBG = null;
      try { const o = JSON.parse(localStorage.getItem("fp.opt") || "{}"); if (o.lv != null) lv = o.lv; if (o.goal) goal = o.goal; } catch(e) {}
      if (O.lv != null) lv = O.lv | 0; if (O.mode) goal = O.mode | 0;
      if (party) PARTY.attach(self, null);
      setTouch(matchMedia("(pointer:coarse)").matches);
      root.querySelectorAll(".fp-btn").forEach(b => { const k = b.dataset.b;
        b.addEventListener("pointerdown", e => { e.stopPropagation(); e.preventDefault(); setTouch(true); try { b.setPointerCapture(e.pointerId); } catch(er) {} btn(k, true); b.classList.add("on"); });
        const up = e => { e.stopPropagation(); btn(k, false); if (k !== "aim") b.classList.remove("on"); }; b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); });
      root.addEventListener("touchstart", e => e.preventDefault(), {passive: false}); root.addEventListener("contextmenu", e => e.preventDefault());
      this._plc = () => { locked = document.pointerLockElement === (G3.R && G3.R.domElement); }; document.addEventListener("pointerlockchange", this._plc);
      buildMap(); buildWalk(); state = "menu";
      const loop = () => { if (NG.cur !== self) return; this._raf = requestAnimationFrame(loop); try { this.render(); } catch(e){ if (!this._errT || performance.now() - this._errT > 5000){ this._errT = performance.now(); console.error("[페인트 대작전]", e); } } };
      this._raf = requestAnimationFrame(loop);
      FPS3.load(() => { if (NG.cur !== self) return; const ld = root.querySelector(".fp-load");
        if (FPS3.st !== 2){ if (ld) ld.textContent = "😢 이 기기에서는 3D를 그릴 수 없어요 (크롬 최신 버전에서 열어 주세요)"; return; }
        if (ld) ld.remove(); G3.init(); if (party || O.go) start(); else menu(); }); },
    fit(){ G3.fit(); },
    step,
    /* 🩹 (2026.12.09) HTML로 그리는 게임은 게임 틀이 '그리기'를 불러 주지 않을 때가 있어서(앱에서 화면이 하늘색만 보였어요) → 스스로 매 장면 그려요 */
    render(){ if (!G3.ok) return; if (state !== "menu"){ G3.frame(); if (frame % 2 === 0) drawMini(); hudDraw(); } else { if (!me){ me = mkActor(0, 0, true); me.alive = false; me.respT = 180; me.x = 28; me.z = 20; me.y = 4; } G3.frame(); } },
    down(x, y, id, e){ if (state !== "play" || !me) return; const t = e && e.pointerType === "touch"; if (t) setTouch(true);
      if (!t){ if (!locked && G3.R){ try { G3.R.domElement.requestPointerLock(); } catch(er) {} }
        if (e && e.button === 2){ scoped = !scoped && me.alive; return; } fireHold = true; return; }
      const W = window.innerWidth;
      if (x < W*.42 && !joy){ const rc = root.getBoundingClientRect(); joy = {id, ox: x, oy: y, x: 0, y: 0}; el.joy.style.display = "block"; el.joy.style.left = (x - rc.left) + "px"; el.joy.style.top = (y - rc.top) + "px"; el.joy.firstChild.style.transform = ""; }
      else if (!lookP) lookP = {id, x, y}; },
    move(x, y, id, e){ if (state !== "play" || !me) return;
      if (locked && e && e.pointerType !== "touch"){ look.dx += (e.movementX || 0)*.0024*sens*(scoped ? (me.w === "sn" ? .3 : .6) : 1); look.dy += (e.movementY || 0)*.0024*sens*(scoped ? (me.w === "sn" ? .3 : .6) : 1); return; }
      if (joy && joy.id === id){ let dx = (x - joy.ox)/50, dy = (y - joy.oy)/50; const m = Math.hypot(dx, dy); if (m > 1){ dx /= m; dy /= m; } joy.x = dx; joy.y = dy; el.joy.firstChild.style.transform = `translate(${dx*35}px,${dy*35}px)`; }
      else if (lookP && lookP.id === id){ const k = .0062*sens*(scoped ? (me.w === "sn" ? .3 : .6) : 1); look.dx += (x - lookP.x)*k; look.dy += (y - lookP.y)*k; lookP.x = x; lookP.y = y; } },
    up(x, y, id, e){ if (joy && joy.id === id){ joy = null; el.joy.style.display = "none"; } if (lookP && lookP.id === id) lookP = null; if (e && e.pointerType !== "touch") fireHold = false; },
    key(code, d, e){ if (code === "Escape") return false;
      const used = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "ShiftLeft", "ShiftRight", "KeyR", "KeyE", "Digit1", "Digit2", "KeyQ", "Enter"];
      if (!used.includes(code)) return false; if (state === "menu"){ if (d && code === "Enter"){ const g = root && root.querySelector(".fp-menu .go"); if (g){ g.parentNode.parentNode.remove(); start(); } } return true; }
      if (d && touchUI && !(e && e.repeat)) setTouch(false);
      keys[code] = d; if (!d || !me) return true;
      if (code === "KeyR") reload(me); else if (code === "KeyE") scoped = !scoped && me.alive; else if (code === "Digit1") setW("rf"); else if (code === "Digit2") setW("sn"); else if (code === "KeyQ") setW(me.w === "rf" ? "sn" : "rf");
      return true; },
    hud(){ return ""; },
    /* 🌐 친구 기기: 방장이 보낸 판 · 소식 */
    apply(d){ if (party !== "guest" || !d) return; if (d.s && d.s.A){ if (!A.length && G3.ok) start(); applySnap(d.s); } if (d.ev) applyEv(d.ev); },
    end(){ if (party !== "guest") return; if (state === "play") endGame(); finish(); },
    dbg: {start, step, botStep, get A(){ return A; }, get sc(){ return sc; }, get state(){ return state; }, set lv(v){ lv = v; }, set goal(v){ goal = v; }, get tLeft(){ return tLeft; }, walk, path},   // 🧪 시험용
    destroy(){ cancelAnimationFrame(this._raf); try { document.removeEventListener("pointerlockchange", this._plc); document.exitPointerLock && document.exitPointerLock(); } catch(e) {} G3.destroy(); root = null; }
  };
  return self;
};

/* ---------- 🎯 시작 창: 혼자(🤖 컴퓨터와) · 🌐 온라인 방 (각자 기기 최대 8명, 빈자리는 🤖) ---------- */
const FPM = {
  lv: 1, goal: 20,
  load(){ try { const o = JSON.parse(localStorage.getItem("fp.opt") || "{}"); if (o.lv != null) this.lv = o.lv; if (o.goal) this.goal = o.goal; } catch(e) {} },
  save(){ try { localStorage.setItem("fp.opt", JSON.stringify({lv: this.lv, goal: this.goal})); } catch(e) {} },
  menu(){ this.load();
    const box = partyModal("fp"), body = $("#wbBody");
    const seg = (id, L, v) => `<div class="arc-seg" id="${id}">${L.map(([val, t]) => `<button data-v="${val}" class="${val === v ? "on" : ""}">${t}</button>`).join("")}</div>`;
    body.innerHTML = `<p class="arc-small">네모 블록 세상에서 🔴 빨강 팀과 🔵 파랑 팀이 <b>페인트 블래스터</b>로 대결해요! 물감을 많이 맞으면 <b>탈락</b> → 3초 뒤 기지에서 다시 출동. 먼저 목표 탈락 수를 채우는 팀이 승리!</p>
      <div class="wb-row"><span>🏁 목표</span>${seg("fpG", [[10, "10 탈락"], [20, "20 탈락"], [30, "30 탈락"]], this.goal)}</div>
      <div class="wb-row"><span>🤖 컴퓨터 실력</span>${seg("fpL", [[0, "쉬움"], [1, "보통"], [2, "어려움"]], this.lv)}</div>
      <div class="wb-sec"><h3>🎯 혼자 하기 <small>나 + 🤖 3명 vs 🤖 4명</small></h3><button class="arc-btn p" id="fpGo">▶ 출동!</button></div>
      <div class="wb-sec"><h3>🌐 온라인 방 <small>각자 기기로 최대 8명 · 번갈아 빨강·파랑 팀 · 빈자리는 🤖 · ☁️ Firebase 반에서만</small></h3><div id="wbRooms"></div></div>
      <p class="arc-small">💻 WASD 이동 · 화면 클릭 후 마우스 조준 · 클릭 발사 · 오른쪽 클릭 조준 · R 재장전 · 1·2 무기 &nbsp; 📱 왼쪽 엄지 이동 · 오른쪽 끌어 보기 · 🎨 발사</p>`;
    const on = (id, f) => { $("#" + id).onclick = e => { const b = e.target.closest("button"); if (!b) return; f(+b.dataset.v); this.save(); $$(`#${id} button`).forEach(x => x.classList.toggle("on", x === b)); }; };
    on("fpG", v => { this.goal = v; }); on("fpL", v => { this.lv = v; });
    $("#fpGo").onclick = () => { box.hidden = true; PARTY.leave(); ARC.enter(); ARC.prep(); getAC(); NG.play("fp", [sidOf(ARC.me)], {lv: this.lv, mode: this.goal, go: 1}); };
    PARTY.renderRooms(); box.hidden = false; }
};
(function(){
  const play = ARC.play;
  ARC.play = function(gid){ if (gid !== "fp") return play.call(this, gid); if (!LOBBY.canPlay(gid)) return; getAC(); this.game = gid; this.lastRank = gid; FPM.menu(); };
  PARTY.CFG.fp = {max: 8, bots: 0, min: 2, relay: 1};   // 🌉 학교 와이파이에서 기기끼리 못 이으면 Firebase 다리로 (조금 늦지만 같이 할 수 있어요)
  const start = PARTY.start;
  PARTY.start = function(again){
    if (this.gid !== "fp") return start.call(this, again);
    if (this.role !== "host") return;
    const live = this.connected().map(p => p.no);
    this.members = [ARC.me].concat(this.members.filter(no => no !== ARC.me && live.includes(no))).slice(0, this.MAX);
    const M = this.members; if (M.length < 2){ toast("친구가 1명 이상 들어와야 시작할 수 있어요 (혼자면 ▶ 출동!)"); this.renderRooms(); return; }
    this.started = true; Store.fs.updateDoc(this.ref(this.pid), {st: "play", n: M.length}).catch(() => {});
    const sids = M.map(sidOf), seed = Math.floor(Math.random()*1e9) + 1, remote = {};
    M.forEach((no, i) => { if (i){ const P = this.peers.get(no); if (P){ P.idx = i; P.inN = 0; P.last = {}; remote[i] = no; this.send(P, {t: "start", g: "fp", sids, idx: i, seed, lv: FPM.lv, mode: FPM.goal}); } } });
    this.seq = 0; this.lastGv = -1;
    const md = $("#mdWb"); if (md) md.hidden = true;
    if (!again){ ARC.game = "fp"; ARC.enter(); ARC.prep(); }
    getAC(); NG.play("fp", sids, {party: "host", local: [0], remote, seed, lv: FPM.lv, mode: FPM.goal});
  };
})();
