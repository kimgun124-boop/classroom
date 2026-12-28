/* =====================================================================
   🏠 동물 마을 — 집 세트 (2026.12.29 효석쌤 요청: "집 짓는 데 너무 오래 걸려요")
   - 고르고 자리를 누르면 바닥·벽·창문·문·지붕·가구까지 한 번에 지어요. 지은 뒤에는 보통 블록과 똑같아서 마음대로 고칠 수 있어요
   - 앞쪽(문)이 +z인 모양으로 만들고, turn()이 네 방향으로 돌려요. 칸은 [x, y, z, 블록 값(번호 | 방향<<8), 없어도 되는 칸]
   - 저장에는 블록과 가구만 남아서, 집 세트는 마음대로 더하거나 바꿔도 저장된 마을이 망가지지 않아요
   ===================================================================== */
const VGK = {
  /* c 그림 색 [벽, 지붕, 문] · w 가로 · d 세로(짝수) · st 층 · r 재료 · fl 바닥 길 번호 · fu 가구 [이름표, x, z, 방향, 층] */
  L: [
    {k: "log", n: "아담한 통나무집", w: 6, d: 6, st: 1, r: {wood: 10}, wall: "통나무", cor: "짙은 판자", win: "나무 창문", roof: "초록 지붕", door: "door", fl: 4, c: ["a87443", "4f9e58", "7a5230"], fu: [["bed", 1, 1, 0], ["rtable", 4, 1, 0], ["lamp", 4, 4, 0]]},
    {k: "straw", n: "포근한 초가집", w: 8, d: 6, st: 1, r: {wood: 8, weed: 10}, wall: "밝은 판자", cor: "통나무", win: "나무 창문", roof: "짚 지붕", door: "door", fl: 4, c: ["ecd3a2", "d9b04f", "7a5230"], fu: [["bed", 1, 1, 0], ["table", 4, 1, 0], ["plant", 6, 4, 0]]},
    {k: "brick", n: "굴뚝 벽돌집", w: 8, d: 6, st: 1, r: {clay: 10, wood: 8}, wall: "빨간 벽돌", cor: "돌벽돌", win: "하얀 창문", roof: "갈색 지붕", door: "doorW", fl: 4, chim: 1, c: ["c4644c", "7d5638", "f8f4ec"], fu: [["bed", 1, 1, 0], ["table", 3, 1, 0], ["fire", 5, 1, 0]]},
    {k: "pink", n: "분홍 리본집", w: 8, d: 6, st: 1, r: {wood: 14, f_pnk: 3}, wall: "분홍 판자", cor: "하얀 판자", win: "하얀 창문", roof: "분홍 지붕", door: "doorW", fl: 6, c: ["f7bfd2", "e8709f", "f8f4ec"], fu: [["bed", 1, 1, 0], ["sofaP", 4, 1, 0], ["rugS", 4, 3, 0]]},
    {k: "two", n: "하늘빛 이층집", w: 10, d: 8, st: 2, r: {wood: 30, stone: 10}, wall: "하얀 판자", cor: "하늘 판자", win: "하얀 창문", roof: "파란 지붕", door: "doorB", fl: 4, c: ["f6f1e6", "4c8dd6", "4c8dd6"], fu: [["table", 6, 4, 0], ["shelf", 8, 1, 0], ["plant", 1, 6, 0], ["bed", 8, 1, 0, 1], ["lamp", 8, 6, 0, 1], ["rug", 3, 4, 0, 1]]},
    {k: "castle", n: "꼬마 돌성", w: 8, d: 8, st: 1, H: 4, flat: 1, r: {stone: 30, wood: 6}, wall: "돌벽돌", cor: "검은 돌", win: "노란 유리", roof: "돌벽돌", door: "doorR", fl: 2, c: ["b4b9c1", "868e96", "d9534f"], fu: [["bed", 1, 1, 0], ["table", 4, 1, 0], ["shelf", 6, 1, 0], ["rug", 3, 3, 0]]}
  ],
  get(k){ return this.L.find(x => x.k === k); },
  id(n){ const b = VGD.B.find(q => q && q.n === n && !q.s) || VGD.B.find(q => q && q.n === n); return b.i; },
  /* 집 모양 만들기 */
  make(K){ if (K._m) return K._m; const {w, d, st} = K, H = K.H || 3, M = new Map(), put = (x, y, z, v, o) => M.set(x + "," + y + "," + z, [x, y, z, v, o || 0]), rm = (x, y, z) => M.delete(x + "," + y + "," + z), id = n => this.id(n), wall = id(K.wall), cor = id(K.cor), win = id(K.win), roof = id(K.roof), plank = id("나무판자"), dx = w/2 - 1;
    for (let s = 0; s < st; s++){ const b = s*(H + 1); if (s) for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) put(x, b - 1, z, x && z && x < w - 1 && z < d - 1 ? plank : cor);
      for (let y = b; y < b + H; y++) for (let x = 0; x < w; x++) for (let z = 0; z < d; z++){ const ex = !x || x === w - 1, ez = !z || z === d - 1; if (!ex && !ez) continue; let v = ex && ez ? cor : wall; if (y === b + 1 && !(ex && ez)){ const i = ex ? z : x, n = ex ? d : w, fr = z === d - 1 && !ex; if (fr ? !s && w > 6 ? i === 1 || i === n - 2 || i === n - 3 && w > 8 : !s ? i === n - 2 : i === 2 || i === n - 3 : i === 2 || i === n - 3) v = win; } put(x, y, z, v); } }
    for (let y = 0; y < 2; y++) rm(dx, y, d - 1);
    if (st > 1){ const r = id("나무 계단") | 3 << 8; for (let i = 0; i < 3; i++){ put(3 + i, i, 1, r); rm(3 + i, H, 1); } }
    const T = st*(H + 1) - 1;
    if (K.flat){ for (let x = 0; x < w; x++) for (let z = 0; z < d; z++){ put(x, T, z, roof); const ex = !x || x === w - 1, ez = !z || z === d - 1; if (ex && ez){ put(x, T + 1, z, cor); put(x, T + 2, z, cor); } else if ((ex || ez) && (x + z) % 2 === 0) put(x, T + 1, z, wall); } }
    else { for (let l = -1; l < d/2; l++) for (let x = 0; x < w; x++){ put(x, T + l, l, roof | 2 << 8, l < 0); put(x, T + l, d - 1 - l, roof, l < 0); } for (let l = 0; l < d/2 - 1; l++) for (let z = l + 1; z < d - 1 - l; z++) for (const x of [0, w - 1]) put(x, T + l, z, wall); if (K.chim) for (let y = T + 1; y < T + 4; y++) put(w - 2, y, 1, id("돌벽돌")); }
    const O = [["m:" + K.door, dx, 0, d - 1, 0]].concat(K.fu.map(([k, x, z, r, s]) => ["m:" + k, x, (s || 0)*(H + 1), z, r])), C = [...M.values()]; return (K._m = {w, d, C, O, top: Math.max(...C.map(c => c[1])) + 1, dx}); },
  /* 네 방향으로 돌리기 (r = 앞쪽: 0 +z · 1 +x · 2 -z · 3 -x) */
  turn(K, r){ let {w, d, C, O, top, dx} = this.make(K), door = [dx, d - 1], out = [0, 1]; for (let i = 0; i < r; i++){ const W0 = w; C = C.map(([x, y, z, v, o]) => { const B = VGD.B[v & 255]; return [z, y, W0 - 1 - x, B.s === "roof" || B.s === "stair" ? v & 255 | ((v >> 8) + 1 & 3) << 8 : v, o]; }); O = O.map(([t, x, y, z, q]) => { const f = VGD.F[t.slice(2)], a = q & 1 ? f.d : f.w; return [t, z, y, W0 - a - x, q + 1 & 3]; }); door = [door[1], W0 - 1 - door[0]]; out = [out[1], -out[0]]; [w, d] = [d, w]; } return {w, d, C, O, top, door, out}; },
  /* 단추에 보이는 작은 그림 */
  pic(K){ const [a, b, c] = K.c, y = K.st > 1 ? 20 : 30, wd = K.w > 6 ? 50 : 38, x = 32 - wd/2, wn = (p, q) => `<rect x="${p}" y="${q}" width="8" height="8" fill="#ffe9a8" stroke="#0003"/>`; return `<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">${K.chim ? `<rect x="43" y="10" width="7" height="16" fill="#8d9299"/>` : ""}<rect x="${x}" y="${y}" width="${wd}" height="${58 - y}" fill="#${a}"/>${K.flat ? [0, 1, 2, 3, 4].map(i => `<rect x="${x - 2 + i*11.5}" y="${y - 8}" width="7" height="10" fill="#${b}"/>`).join("") + `<rect x="${x - 2}" y="${y - 1}" width="${wd + 4}" height="5" fill="#${b}"/>` : `<path d="M${x - 5} ${y + 2}L${x + 7} ${y - 16}H${x + wd - 7}L${x + wd + 5} ${y + 2}Z" fill="#${b}"/>`}${K.st > 1 ? wn(x + 6, y + 7) + wn(28, y + 7) + wn(x + wd - 14, y + 7) : ""}${wn(x + 5, 40)}${wn(x + wd - 13, 40)}<rect x="27" y="41" width="10" height="17" fill="#${c}" stroke="#0003"/><circle cx="34.5" cy="50" r="1.2" fill="#ffd43b"/></svg>`; }
};
