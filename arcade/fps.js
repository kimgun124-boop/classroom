/* =====================================================================
   🎯 블록 페인트 대작전 (2026.12.09 · 같은 날 전면 개편) — 블록 군사기지 1인칭 페인트 슈팅
   - 🏳️ 점령지전(A·B·C 깃발을 지켜 점수) · ⚔️ 팀 데스매치 · 👥 1대1~6대6 팀 인원 선택 (사람 최대 12명 · 방장이 팀 나누기 · 빈자리 🤖 채우기 또는 사람끼리만)
   - 🧱 군사기지 맵: 모래주머니·컨테이너·벙커·가운데 고지(계단) — 한 칸 높이는 저절로 올라가고, 점프로 상자 위까지!
   - 🧎 앉기(C·Ctrl / 📱 단추): 작아져서 덜 맞고, 더 정확해요 · 대신 느려요
   - 🧟 좀비 막기(2026.12.09): 카운터 스트라이크 좀비모드처럼 좀비 떼가 몰려와요 — 친구들과 한 팀이 되어 기지의 🎁 보급 상자를 지켜요
     (파도마다 좀비가 늘고, 5번째 파도마다 👑 대장 좀비 · 맞으면 뒤로 밀려나요 · 방장 기기가 좀비를 움직여요)
   - 🛒 코인 상점: 🐾 동물 얼굴 · 🪖 전투복 위장 · 🔫 블래스터 4종 · 🎨 블래스터 무늬 — 지갑(kids/{sid}.fp)에 저장
   - 진짜 총 대신 🎨 페인트 블래스터: 물감을 많이 맞으면 '탈락' → 6초 뒤 기지에서 다시 출동 (2026.12.10: 3초 → 6초, 너무 바로 태어나서)
   - 🌐 온라인: 방장 기기가 심판(체력·탈락·점령·🤖) · 친구 기기는 내 움직임·명중을 바로 보내요(번호+확인으로 빠짐없이)
   - ⚡ 가볍게: 블록 맵은 보이는 면만 한 덩어리(+ 모서리 그늘) · 물감 자국·튀는 물감·궤적은 한 번에 그리는 묶음(InstancedMesh)
                · 화면이 버벅이면 해상도를 저절로 낮춰요 · 글자판(HUD)은 바뀔 때만 다시 써요
   - HTML로 그리는 게임이라 게임 틀이 그리기를 불러 주지 않아요 → 스스로 매 장면 그려요(requestAnimationFrame)
   ===================================================================== */
/* ⏳ 다시 출동까지 기다리는 시간 (장면 수 · 60장면 = 1초) */
const FP_RESP = 360;
const FPS3 = {
  st: 0, T: null, onReady: [],
  load(cb){
    if (this.st === 2){ cb && cb(); return; } if (cb) this.onReady.push(cb); if (this.st) return; this.st = 1;
    try { const c = document.createElement("canvas"); if (!(c.getContext("webgl2") || c.getContext("webgl"))) throw new Error("no webgl"); } catch(e){ this.st = -1; this.flush(); return; }
    import("./lib/three/three.module.min.js").then(T => { this.T = T; this.st = 2; this.flush(); }).catch(e => { console.warn("[페인트 대작전]", e); this.st = -1; this.flush(); });
  },
  flush(){ const L = this.onReady; this.onReady = []; L.forEach(f => { try { f(); } catch(e){ console.error("[페인트 대작전]", e); } }); }
};

/* ---------- 🛒 상점 목록 (게임·시작 창이 함께 써요) ---------- */
const FPG = {
  /* 🐾 동물 — 동물 프로야구와 같은 3D 머리(털색·귀·주둥이·뿔·갈기…)로 만들어요 */
  ANI: [{k: "tiger", e: "🐯", n: "호랑이", c: 0}, {k: "penguin", e: "🐧", n: "펭귄", c: 0}, {k: "frog", e: "🐸", n: "개구리", c: 0}, {k: "dog", e: "🐶", n: "강아지", c: 0},
        {k: "cat", e: "🐱", n: "고양이", c: 300}, {k: "bear", e: "🐻", n: "곰", c: 300}, {k: "rabbit", e: "🐰", n: "토끼", c: 300}, {k: "pig", e: "🐷", n: "돼지", c: 300},
        {k: "chick", e: "🐔", n: "닭", c: 300}, {k: "mouse", e: "🐭", n: "쥐", c: 300}, {k: "fox", e: "🦊", n: "여우", c: 500}, {k: "panda", e: "🐼", n: "판다", c: 500},
        {k: "koala", e: "🐨", n: "코알라", c: 500}, {k: "monkey", e: "🐵", n: "원숭이", c: 500}, {k: "wolf", e: "🐺", n: "늑대", c: 600}, {k: "raccoon", e: "🦝", n: "너구리", c: 600},
        {k: "owl", e: "🦉", n: "부엉이", c: 600}, {k: "cow", e: "🐮", n: "젖소", c: 600}, {k: "sheep", e: "🐑", n: "양", c: 600}, {k: "deer", e: "🦌", n: "사슴", c: 800},
        {k: "zebra", e: "🦓", n: "얼룩말", c: 800}, {k: "giraffe", e: "🦒", n: "기린", c: 800}, {k: "elephant", e: "🐘", n: "코끼리", c: 900}, {k: "croc", e: "🐊", n: "악어", c: 900},
        {k: "shark", e: "🦈", n: "상어", c: 1000}, {k: "hedgehog", e: "🦔", n: "고슴도치", c: 1000}, {k: "lion", e: "🦁", n: "사자", c: 1200}, {k: "rhino", e: "🦏", n: "코뿔소", c: 1200},
        {k: "unicorn", e: "🦄", n: "유니콘", c: 1800}, {k: "trex", e: "🦖", n: "티라노", c: 2200}, {k: "dragon", e: "🐲", n: "용", c: 3000}],
  SUIT: [{k: "std", e: "🪖", n: "기본 전투복", c: 0, pal: null},
         {k: "forest", e: "🌲", n: "숲 위장복", c: 800, pal: ["#4b5d2a", "#6b7a3a", "#2f3a1e", "#8a8f55"]},
         {k: "desert", e: "🏜️", n: "사막 위장복", c: 800, pal: ["#c8a96a", "#a8864c", "#e0c891", "#7a6038"]},
         {k: "snow", e: "❄️", n: "설원 위장복", c: 800, pal: ["#e9eef2", "#b8c4cc", "#8d9aa3", "#ffffff"]},
         {k: "urban", e: "🏙️", n: "도시 위장복", c: 800, pal: ["#6c757d", "#495057", "#adb5bd", "#343a40"]},
         {k: "night", e: "🌑", n: "특수부대 검정", c: 1500, pal: ["#1b1f24", "#2b3036", "#11151a", "#3a4048"]},
         {k: "pink", e: "🌸", n: "벚꽃 위장복", c: 1500, pal: ["#ffc9de", "#f783ac", "#fcc2d7", "#e64980"]},
         {k: "gold", e: "🎖️", n: "금빛 장군복", c: 3000, pal: ["#d4a017", "#f2c94c", "#9c7a12", "#ffe28a"]}],
  /* 🔫 블래스터 (1번) — 2번은 늘 🔭 저격총 */
  GUN: [{k: "rf", e: "🖌️", n: "페인트 소총", c: 0, t: "무엇이든 잘하는 기본 소총", mag: 30, cd: 7, dmg: 24, hd: 2, sp: .012, rl: 90, zoom: 55, kick: .0035, spd: 1},
        {k: "rev", e: "🤠", n: "페인트 리볼버", c: 1000, t: "6발 · 한 방이 묵직하고 가벼워서 빨라요", mag: 6, cd: 20, dmg: 48, hd: 2, sp: .007, rl: 100, zoom: 55, kick: .02, spd: 1.1},
        {k: "smg", e: "💨", n: "페인트 기관단총", c: 1500, t: "엄청 빠르게 쏴요 · 달리며 쏘기 좋아요", mag: 40, cd: 4, dmg: 15, hd: 1.8, sp: .02, rl: 80, zoom: 60, kick: .0025, spd: 1.08},
        {k: "sg", e: "💥", n: "페인트 산탄총", c: 2000, t: "물감 8방울을 한꺼번에! 가까이서 최강", mag: 8, cd: 38, dmg: 14, hd: 1.5, sp: .075, rl: 110, zoom: 62, kick: .03, spd: 1, pel: 8, rng: 28},
        {k: "burst", e: "🎯", n: "3점사 소총", c: 2200, t: "한 번 누르면 물감 3발이 두두두!", mag: 30, cd: 20, dmg: 22, hd: 2, sp: .009, rl: 90, zoom: 50, kick: .004, spd: 1, burst: 3},
        {k: "dmr", e: "🦅", n: "연발 저격소총", c: 2500, t: "멀리서 정확하게 · 조준하면 크게 보여요", mag: 12, cd: 16, dmg: 45, hd: 2, sp: .005, rl: 110, zoom: 35, kick: .012, spd: .97},
        {k: "lmg", e: "🛡️", n: "페인트 경기관총", c: 3000, t: "물감 80발 · 오래 쏴요 (조금 느려요)", mag: 80, cd: 6, dmg: 20, hd: 1.8, sp: .018, rl: 160, zoom: 52, kick: .003, spd: .86},
        {k: "mini", e: "🌀", n: "페인트 미니건", c: 5000, t: "물감 150발 폭풍! 대신 많이 느려요", mag: 150, cd: 3, dmg: 11, hd: 1.6, sp: .03, rl: 200, zoom: 60, kick: .0015, spd: .75},
        /* 🆕 (2026.12.11) 총 종류 더 많이 — ⚖️ 세기는 기존 총들과 비슷하게(쏘는 느낌만 달라요) · semi: 한 번 누르면 한 발 */
        {k: "duo", e: "🔫", n: "쌍권총", c: 1200, t: "양손 권총 · 왼손 오른손 번갈아 탕탕!", mag: 24, cd: 6, dmg: 18, hd: 2, sp: .014, rl: 95, zoom: 60, kick: .004, spd: 1.08},
        {k: "lever", e: "🤎", n: "레버 소총", c: 1800, t: "8발 · 철컥! 한 발 한 발 묵직하게", mag: 8, cd: 24, dmg: 52, hd: 1.9, sp: .004, rl: 110, zoom: 42, kick: .016, spd: 1, semi: 1},
        {k: "xbow", e: "🏹", n: "물감 석궁", c: 2000, t: "조용하고 정확한 화살 · 헤드샷이 아주 아파요", mag: 6, cd: 30, dmg: 62, hd: 1.6, sp: .003, rl: 120, zoom: 40, kick: .01, spd: 1.02, semi: 1},
        {k: "flame", e: "🔥", n: "물감 분사기", c: 2400, t: "가까이 있는 적에게 물감을 확! 멀리는 안 닿아요", mag: 90, cd: 2, dmg: 6, hd: 1, sp: .07, rl: 140, zoom: 66, kick: .0008, spd: 1, pel: 2, rng: 11},
        {k: "dbl", e: "💫", n: "2연발 산탄총", c: 2600, t: "두 발 · 물감 12방울이 한꺼번에!", mag: 2, cd: 14, dmg: 10, hd: 1.4, sp: .09, rl: 85, zoom: 62, kick: .035, spd: 1.03, pel: 12, rng: 22},
        {k: "laser", e: "⚡", n: "번개 레이저", c: 3200, t: "번쩍이는 빛줄기 · 흔들림 없이 쭉 쏴요", mag: 60, cd: 3, dmg: 8, hd: 1.6, sp: .0015, rl: 130, zoom: 50, kick: .0006, spd: .98, rng: 75},
        {k: "bee", e: "🐝", n: "벌떼 기관단총", c: 3400, t: "윙윙~ 50발을 아주 빠르게", mag: 50, cd: 3, dmg: 11, hd: 1.7, sp: .022, rl: 95, zoom: 60, kick: .002, spd: 1.06},
        {k: "gl", e: "🧨", n: "유탄 발사기", c: 3800, t: "포물선으로 날아가 '펑!' 터지는 물감 폭탄 4발", mag: 4, cd: 36, dmg: 0, hd: 1, sp: .004, rl: 170, zoom: 56, kick: .03, spd: .95, semi: 1, proj: 7},
        {k: "rpg", e: "🚀", n: "페인트 바주카", c: 4500, t: "한 발 · 쭉 날아가 크게 '쾅!' · 장전이 느려요", mag: 1, cd: 30, dmg: 0, hd: 1, sp: .003, rl: 190, zoom: 50, kick: .05, spd: .9, semi: 1, proj: 6},
        {k: "rainbow", e: "🌈", n: "무지개 블래스터", c: 6000, t: "물감이 무지개색으로! 기본 소총과 세기는 같아요", mag: 30, cd: 7, dmg: 24, hd: 2, sp: .011, rl: 85, zoom: 55, kick: .0033, spd: 1, rb: 1}],
  SN: {k: "sn", e: "🔭", n: "페인트 저격총", mag: 5, cd: 48, dmg: 100, hd: 1, sp: .002, rl: 120, zoom: 22, kick: .03, scope: 1, spd: .95},
  /* ⛑️ 투구: 머리에 맞는 물감을 줄여요 · 🦺 갑옷: 몸에 맞는 물감을 줄여요 (무거우면 조금 느려요) */
  HELM: [{k: "basic", e: "⛑️", n: "기본 헬멧", c: 0, t: "머리 물감 -10%", red: .1},
         {k: "none", e: "🙂", n: "맨머리", c: 0, t: "귀·뿔이 잘 보여요 · 조금 빨라요", red: 0, spd: 1.03},
         {k: "beret", e: "🎩", n: "베레모", c: 300, t: "멋쟁이 특수부대", red: 0, spd: 1.02},
         {k: "cap", e: "🧢", n: "군모", c: 300, t: "가볍고 멋진 모자", red: 0, spd: 1.02},
         {k: "santa", e: "🎅", n: "산타 모자", c: 800, t: "12월 한정 느낌! 머리 물감 -5%", red: .05},
         {k: "tac", e: "🥽", n: "방탄 헬멧", c: 1500, t: "고글 달린 전술 헬멧 · 머리 물감 -20%", red: .2},
         {k: "viking", e: "🐂", n: "바이킹 투구", c: 2000, t: "뿔 달린 투구 · 머리 물감 -15%", red: .15},
         {k: "knight", e: "🏰", n: "기사 투구", c: 2500, t: "깃털 달린 철투구 · 머리 물감 -20%", red: .2},
         {k: "crown", e: "👑", n: "황금 왕관", c: 4000, t: "보기만 해도 1등!", red: 0},
         {k: "party", e: "🥳", n: "파티 고깔", c: 600, t: "반짝이 방울 달린 고깔모자", red: 0},
         {k: "band", e: "🎌", n: "닌자 머리띠", c: 700, t: "바람에 휘날리는 머리띠 · 조금 빨라요", red: 0, spd: 1.02},
         {k: "halo", e: "😇", n: "천사 고리", c: 3500, t: "머리 위에 빛나는 고리가 둥둥", red: 0},
         {k: "astro", e: "🧑‍🚀", n: "우주 헬멧", c: 3000, t: "유리 덮개 우주 헬멧 · 머리 물감 -15%", red: .15},
         {k: "fcrown", e: "🔥", n: "불꽃 왕관", c: 6000, t: "활활 타오르는 왕관!", red: 0}],
  ARMOR: [{k: "vest", e: "🦺", n: "기본 조끼", c: 0, t: "몸 물감 -0%", red: 0, spd: 1},
          {k: "ninja", e: "🥷", n: "닌자 복", c: 1500, t: "갑옷 없이 가볍게 · 이동 +5%", red: 0, spd: 1.05},
          {k: "light", e: "🎽", n: "경량 방탄조끼", c: 1200, t: "몸 물감 -8% · 이동 -2%", red: .08, spd: .98},
          {k: "heavy", e: "🛡️", n: "중장갑", c: 2500, t: "몸 물감 -16% · 이동 -8%", red: .16, spd: .92},
          {k: "plate", e: "⚔️", n: "기사 갑옷", c: 3000, t: "번쩍이는 철갑 · 몸 물감 -14% · 이동 -5%", red: .14, spd: .95},
          {k: "goldarm", e: "🏆", n: "황금 갑옷", c: 5000, t: "번쩍번쩍 황금 · 몸 물감 -12% · 이동 -3%", red: .12, spd: .97}],
  ACC: [{k: "none", e: "➖", n: "없음", c: 0}, {k: "shades", e: "🕶️", n: "선글라스", c: 400}, {k: "goggle", e: "🥽", n: "노랑 고글", c: 500}, {k: "stache", e: "👨", n: "콧수염", c: 500},
        {k: "paint", e: "🎨", n: "전투 페인트", c: 600}, {k: "mask", e: "😷", n: "두건 마스크", c: 700}, {k: "patch", e: "🏴‍☠️", n: "해적 안대", c: 800}, {k: "scarf", e: "🧣", n: "목도리", c: 800}],
  SKIN: [{k: "team", e: "🔴", n: "우리 팀 색", c: 0}, {k: "forest", e: "🌲", n: "숲 무늬", c: 600}, {k: "desert", e: "🏜️", n: "사막 무늬", c: 600}, {k: "urban", e: "🏙️", n: "도시 무늬", c: 600},
         {k: "neon", e: "💜", n: "네온", c: 1500}, {k: "rainbow", e: "🌈", n: "무지개", c: 2500}, {k: "gold", e: "👑", n: "황금", c: 3500},
         {k: "candy", e: "🍭", n: "사탕 줄무늬", c: 1800}, {k: "ice", e: "💎", n: "얼음 보석", c: 3000}, {k: "lava", e: "🌋", n: "용암", c: 4000}, {k: "galaxy", e: "🌌", n: "은하수", c: 5000}],
  /* ✨ (2026.12.11) 꾸미기 더 화려하게 — 성능에는 영향 없어요(보기만 멋져요) */
  FX: [{k: "none", e: "➖", n: "없음", c: 0}, {k: "spark", e: "✨", n: "반짝반짝", c: 1200, t: "몸 둘레에 별빛이 반짝"}, {k: "bubble", e: "🫧", n: "비눗방울", c: 1200, t: "보글보글 방울이 올라가요"},
       {k: "petal", e: "🌸", n: "벚꽃잎", c: 1800, t: "꽃잎이 살랑살랑 흩날려요"}, {k: "snow", e: "❄️", n: "눈송이", c: 1800, t: "머리 위에서 눈이 내려요"}, {k: "heart", e: "💖", n: "하트 뿅뿅", c: 2200, t: "하트가 퐁퐁 솟아나요"},
       {k: "music", e: "🎵", n: "음표", c: 2200, t: "신나는 음표가 빙글빙글"}, {k: "fire", e: "🔥", n: "불꽃 오라", c: 3500, t: "발밑부터 활활 타올라요"}, {k: "bolt", e: "⚡", n: "번개 오라", c: 4000, t: "파직파직 번개가 휘감아요"},
       {k: "coin", e: "💰", n: "황금 코인", c: 4500, t: "금화가 빙글빙글 돌아요"}, {k: "rainbow", e: "🌈", n: "무지개 고리", c: 5000, t: "무지개빛 고리가 돌아요"}, {k: "galaxy", e: "🌌", n: "은하수", c: 7000, t: "별들이 소용돌이쳐요 · 최고급!"}],
  BACK: [{k: "tank", e: "🎨", n: "물감 통", c: 0}, {k: "cape", e: "🦸", n: "영웅 망토", c: 1000, t: "우리 팀 색 망토가 펄럭"}, {k: "bfly", e: "🦋", n: "나비 날개", c: 2000, t: "알록달록 나비 날개"},
         {k: "jet", e: "🚀", n: "제트팩", c: 2500, t: "불꽃을 뿜는 제트팩 (보기만 멋져요)"}, {k: "angel", e: "👼", n: "천사 날개", c: 3500, t: "하얀 깃털 날개가 파닥파닥"}, {k: "devil", e: "😈", n: "악마 날개", c: 3500, t: "뾰족한 박쥐 날개"},
         {k: "dragon", e: "🐉", n: "용 날개", c: 5000, t: "커다란 용의 날개"}, {k: "phoenix", e: "🦅", n: "불사조 날개", c: 7000, t: "불타는 날개 · 최고급!"}],
  KFX: [{k: "paint", e: "🎨", n: "물감 펑", c: 0, t: "기본 물감 터짐"}, {k: "confetti", e: "🎉", n: "꽃가루", c: 1000, t: "탈락시킨 자리에 꽃가루가 팡!"}, {k: "heart", e: "💕", n: "하트 폭발", c: 1500, t: "하트가 퐁퐁"},
        {k: "star", e: "⭐", n: "별 폭발", c: 2000, t: "별이 사방으로 반짝"}, {k: "coin", e: "💰", n: "코인 분수", c: 2500, t: "금화가 와르르"}, {k: "ghost", e: "👻", n: "유령 승천", c: 3000, t: "유령이 둥실 떠올라요"},
        {k: "bolt", e: "⚡", n: "번개 강타", c: 3500, t: "하늘에서 번개가 쾅!"}, {k: "firework", e: "🎆", n: "불꽃놀이", c: 5000, t: "하늘 높이 불꽃이 펑펑 · 최고급!"}],
  /* 🖌️ 근접 미술 도구 (V 키 · 📱 무기 단추로 바꿔요) — 가까이 있는 적을 휘둘러 맞혀요 · 🎯 뒤에서 치면 1.5배! · 들고 있으면 조금 빨라요 */
  MELEE: [{k: "knife", e: "🖌️", n: "물감 붓", c: 0, t: "빠르게 슥슥 · 기본 붓", dmg: 45, cd: 22, rng: 2, arc: .7, spd: 1.12},
          {k: "fish", e: "🖍️", n: "크레파스", c: 600, t: "쓱쓱! 맞으면 알록달록 줄무늬", dmg: 45, cd: 24, rng: 2, arc: .7, spd: 1.12},
          {k: "bat", e: "📏", n: "긴 자", c: 900, t: "딱! 맞으면 멀리 밀려나요", dmg: 52, cd: 32, rng: 2.3, arc: .6, spd: 1.08, kb: 1.4},
          {k: "candy", e: "✏️", n: "색연필", c: 1200, t: "가볍고 빠른 색연필", dmg: 48, cd: 24, rng: 2.2, arc: .7, spd: 1.12},
          {k: "axe", e: "🎨", n: "팔레트", c: 1600, t: "느리지만 묵직하게 철퍽!", dmg: 68, cd: 44, rng: 2.2, arc: .65, spd: 1.05},
          {k: "spear", e: "🧹", n: "페인트 롤러", c: 2200, t: "손잡이가 길어 멀리까지 쭉! 닿아요", dmg: 52, cd: 34, rng: 3.1, arc: .85, spd: 1.06},
          {k: "hammer", e: "🪣", n: "물감 통", c: 2600, t: "쿵! 아주 세게 밀어내요", dmg: 75, cd: 54, rng: 2.3, arc: .6, spd: 1, kb: 2.2},
          {k: "katana", e: "🖊️", n: "사인펜", c: 3200, t: "날렵하게 쓱 · 아주 빨라요", dmg: 55, cd: 28, rng: 2.4, arc: .65, spd: 1.14},
          {k: "saber", e: "✨", n: "형광펜", c: 4500, t: "반짝반짝 빛나는 펜", dmg: 58, cd: 28, rng: 2.5, arc: .6, spd: 1.1},
          {k: "scythe", e: "🌈", n: "무지개 큰 붓", c: 5500, t: "넓게 휘둘러요 · 옆에 있어도 맞아요", dmg: 66, cd: 46, rng: 2.8, arc: .3, spd: 1.04}],
  /* 💣 폭탄 (G 키 · 📱 폭탄 단추) — 한 번 출동할 때 2개 · ⚖️ 세기는 비슷하게, 터지는 방법만 달라요 */
  BOMB: [{k: "frag", e: "💣", n: "물감 수류탄", c: 0, t: "통통 튀다가 2초 뒤 펑!"}, {k: "impact", e: "💥", n: "충격 폭탄", c: 1000, t: "어디든 닿자마자 펑! (조금 작아요)"},
         {k: "sticky", e: "🍯", n: "끈끈이 폭탄", c: 1500, t: "벽·바닥에 찰싹 붙었다가 펑!"}, {k: "cluster", e: "🎆", n: "불꽃 폭탄", c: 2500, t: "터지면서 작은 폭탄 5개로 나뉘어요"},
         {k: "dyn", e: "🧨", n: "다이너마이트", c: 3000, t: "멀리는 못 던지지만 크게 쾅! (3초)"}, {k: "rainbow", e: "🌈", n: "무지개 폭탄", c: 4000, t: "물감 수류탄과 같은데 무지개색으로 터져요"}],
  def: {ani: "tiger", suit: "std", gun: "rf", skin: "team", helm: "basic", armor: "vest", acc: "none", fx: "none", back: "tank", kfx: "paint", bomb: "frag", mel: "knife"},
  /* 🐾 동물 특성 (2026.12.09) — 동물마다 이동·반동·정확도·재장전·점프가 조금씩 달라요.
     ⚖️ 일부러 '조금만' 달라요: 가장 센 차이도 한 자릿수 % 수준 → 승부는 결국 조준·움직임·팀워크(아이들 실력)로 나요.
     값: spd 이동(클수록 빠름) · kick 반동(작을수록 덜 튐) · sp 퍼짐(작을수록 정확) · rl 재장전 시간(작을수록 빠름) · jmp 점프(클수록 높이)
     up: 키울수록(레벨) 좋아지는 능력 — 레벨 1당 0.5%, 레벨 10에서 최대 4.5% (능력이 여럿이면 나눠서) */
  TRAIT: {
    bal:    {e: "⚖️", n: "균형형",   d: "모든 능력이 고르게 좋아요",              spd: 1,    kick: 1,   sp: 1,    rl: 1,    jmp: 1,    up: ["spd", "kick", "sp", "rl"]},
    fast:   {e: "💨", n: "날쌘돌이", d: "빨리 달려요 · 대신 반동이 조금 커요",      spd: 1.05, kick: 1.1, sp: 1,    rl: 1,    jmp: 1.03, up: ["spd"]},
    heavy:  {e: "🪨", n: "묵직이",   d: "반동이 아주 작아요 · 대신 조금 느려요",    spd: .95,  kick: .82, sp: .97,  rl: 1,    jmp: .96,  up: ["kick"]},
    sniper: {e: "🎯", n: "명사수",   d: "총알이 덜 퍼져요 · 대신 재장전이 조금 느려요", spd: .98, kick: 1, sp: .88,  rl: 1.08, jmp: 1,    up: ["sp"]},
    hands:  {e: "🔄", n: "손재주꾼", d: "재장전이 빨라요 · 대신 반동이 조금 커요",  spd: 1,    kick: 1.06, sp: 1,   rl: .87,  jmp: 1,    up: ["rl"]},
    jump:   {e: "🦘", n: "점프왕",   d: "높이 뛰어요 · 대신 총알이 조금 퍼져요",    spd: 1.02, kick: 1,   sp: 1.05, rl: 1,    jmp: 1.06, up: ["jmp", "spd"]},
    legend: {e: "👑", n: "전설",     d: "모든 능력이 아주 조금씩 좋아요",           spd: 1.02, kick: .96, sp: .97,  rl: .97,  jmp: 1.02, up: ["spd", "kick", "sp", "rl"]}},
  TOF: {tiger: "bal", dog: "bal", cat: "bal", penguin: "bal", pig: "bal", chick: "bal", sheep: "bal",
        mouse: "fast", fox: "fast", deer: "fast", zebra: "fast", wolf: "fast",
        bear: "heavy", cow: "heavy", elephant: "heavy", rhino: "heavy", croc: "heavy", trex: "heavy",
        owl: "sniper", giraffe: "sniper", koala: "sniper", panda: "sniper",
        monkey: "hands", raccoon: "hands", hedgehog: "hands", shark: "hands",
        frog: "jump", rabbit: "jump", unicorn: "jump", lion: "legend", dragon: "legend"},
  trait(ani){ return this.TRAIT[this.TOF[ani] || "bal"]; },
  /* 📈 동물 키우기: 그 동물로 싸울수록 경험치가 쌓여 레벨이 올라요 (지갑 fp.ax[동물]) */
  LVXP: [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200],
  xpOf(sid, ani){ const f = (sid && typeof walletOf === "function" && walletOf(sid).fp) || {}, s = (f.ax || {})[ani] || 0;
    let b = 0; try { b = +JSON.parse(localStorage.getItem("fp.ax." + sid) || "{}")[ani] || 0; } catch(e) {} return Math.max(s, b); },
  lvOf(sid, ani){ const x = this.xpOf(sid, ani); let l = 1; this.LVXP.forEach((t, i) => { if (x >= t) l = i + 1; }); return Math.min(10, l); },
  stats(ani, lv = 1){ const t = this.trait(ani), g = (Math.max(1, Math.min(10, lv)) - 1)*.005, o = {};
    ["spd", "kick", "sp", "rl", "jmp"].forEach(k => { const good = t.up.includes(k) ? g/(t.up.length > 2 ? 2 : 1) : 0;
      o[k] = k === "spd" || k === "jmp" ? t[k]*(1 + good) : t[k]*(1 - good); }); o.jmp = Math.min(1.1, o.jmp); o.lv = lv; return o; },   // 점프는 두 칸 벽을 넘지 못하게 조금만
  async addXp(sid, ani, n){ if (!sid || !n) return; const nx = this.xpOf(sid, ani) + n;
    try { const b = JSON.parse(localStorage.getItem("fp.ax." + sid) || "{}"); b[ani] = nx; localStorage.setItem("fp.ax." + sid, JSON.stringify(b)); } catch(e) {}
    try { await Store.kidTx(sid, w => { const f = JSON.parse(JSON.stringify(w.fp || {})); f.ax = f.ax || {}; f.ax[ani] = Math.max(f.ax[ani] || 0, nx); w.fp = f; return w; }); } catch(e) {} },
  cats: {gun: "GUN", mel: "MELEE", bomb: "BOMB", ani: "ANI", helm: "HELM", armor: "ARMOR", acc: "ACC", suit: "SUIT", skin: "SKIN", fx: "FX", back: "BACK", kfx: "KFX"},
  catN: {gun: "🔫 무기", mel: "🖌️ 미술 도구", bomb: "💣 폭탄", ani: "🐾 동물", helm: "⛑️ 투구", armor: "🦺 갑옷", acc: "🕶️ 장식", suit: "🪖 전투복", skin: "🎨 무늬", fx: "✨ 오라", back: "🪽 등 장식", kfx: "💥 탈락 효과"},
  ORD: ["ani", "suit", "gun", "skin", "helm", "armor", "acc", "fx", "back", "kfx", "bomb", "mel"],   // 뒤에 붙여야 예전 모습 글자(lk)도 그대로 읽혀요
  item(cat, k){ return (this[this.cats[cat]] || []).find(x => x.k === k); },
  /* 💾 입은 장비는 바꾸기 전까지 그대로: 서버(지갑) + 이 기기에도 적어 두고 더 최근 것을 써요 (와이파이가 끊겨도 벗겨지지 않게) */
  bk(sid){ try { return JSON.parse(localStorage.getItem("fp.eq." + sid) || "null"); } catch(e){ return null; } },
  /* 🔧 (2026.12.10) 갈아입은 장비가 '원래대로' 돌아가던 것 고침
     - 예전엔 각 기기 시계(Date.now)로 '어느 쪽이 더 최근인지' 비교했어요. 교실 태블릿마다 시계가 몇 분씩 틀려서,
       다른 기기에서 갈아입었거나 저장이 늦으면 옛 장비가 '더 최근'으로 잘못 뽑혔어요.
     - 이제는 순서 번호처럼 '지금까지 본 가장 큰 번호 + 1'로 적어요 → 마지막으로 누른 것이 늘 이겨요 (반 공통 시계 CLOCK도 함께)
     - 서버가 따라잡으면(같거나 더 최근이면) 이 기기 임시 기록은 지워요 → 오래된 기록이 다시 튀어나오지 않게 */
  stamp(sid){ const f = (sid && typeof walletOf === "function" && walletOf(sid).fp) || {}, b = this.bk(sid);
    const now = typeof CLOCK !== "undefined" ? CLOCK.now() : Date.now(); return Math.max(now, (f.eqT || 0) + 1, ((b && b.t) || 0) + 1); },
  data(sid){ const f = (sid && typeof walletOf === "function" && walletOf(sid).fp) || {}; let b = this.bk(sid);
    const sv = (((typeof Store !== "undefined" && Store._raw) || {})[sid] || {}).fp || {};   // 서버에서 받은 값(저장이 끝난 것)
    if (b && sv.eq && (sv.eqT || 0) >= (b.t || 0)){ try { localStorage.removeItem("fp.eq." + sid); } catch(e) {} b = null; }
    const se = f.eq || {}, use = b && b.eq ? b.eq : se;
    return {own: f.own || {}, eq: Object.assign({}, this.def, use)}; },
  free: sid => !!sid && typeof TEACHER !== "undefined" && noOf_(sid) === TEACHER,   // 🧑‍🏫 선생님은 코인 없이 무엇이든 바로 써요
  owns(sid, cat, k){ const it = this.item(cat, k); return !!it && (!it.c || this.free(sid) || !!this.data(sid).own[cat + ":" + k]); },
  eq(sid){ const d = this.data(sid), e = d.eq; Object.keys(this.cats).forEach(c => { if (!this.owns(sid, c, e[c])) e[c] = this.def[c]; }); return e; },
  lk(e){ return this.ORD.map(c => e[c] || this.def[c]).join("."); },
  unlk(s){ const p = String(s || "").split("."), o = {}; this.ORD.forEach((c, i) => { o[c] = p[i] && this.item(c, p[i]) ? p[i] : this.def[c]; }); return o; },
  async buy(sid, cat, k){ const it = this.item(cat, k); if (!it) return; const cur = this.eq(sid), t = this.stamp(sid);
    await Store.kidTx(sid, w => { const f = JSON.parse(JSON.stringify(w.fp || {})); f.own = f.own || {}; if (f.own[cat + ":" + k]) return w;
      if ((w.coins || 0) < it.c) throw new Error(`코인이 ${(it.c - (w.coins || 0)).toLocaleString()}개 모자라요`);
      f.own[cat + ":" + k] = 1; f.eq = Object.assign({}, this.def, f.eq || {}, cur); f.eq[cat] = k; f.eqT = Math.max(t, (f.eqT || 0) + 1); w.coins -= it.c; w.fp = f; return w; });   // 지금 입은 것(이 기기 최신)을 바탕으로 새 아이템만 바꿔 입어요
    this.keep(sid, Object.assign({}, cur, {[cat]: k}), t); },
  keep(sid, eq, t){ try { localStorage.setItem("fp.eq." + sid, JSON.stringify({eq, t: t || this.stamp(sid)})); } catch(e) {} },
  async wear(sid, cat, k){ if (!this.owns(sid, cat, k)) throw new Error("아직 없는 장비예요 · 🛒 상점에서 먼저 사요");
    const eq = Object.assign({}, this.eq(sid), {[cat]: k}), t = this.stamp(sid); this.keep(sid, eq, t);
    if (Store.putFields) await Store.putFields(sid, {"fp.eq": eq, "fp.eqT": t});   // 코인이 안 드는 '입기'는 바로 저장 (끊겨도 기기에 먼저 저장 → 다시 연결되면 올라가요)
    else await Store.kidTx(sid, w => { const f = JSON.parse(JSON.stringify(w.fp || {})); f.eq = eq; f.eqT = t; w.fp = f; return w; }); }
};

/* ======================= 🪖 병사 만들기 (게임·상점 미리보기가 함께 써요) =======================
   - 🐾 머리: 동물 프로야구(BB3D.SP)의 동물 표로 털색·배색·귀·주둥이·뿔·갈기·무늬를 3D로 쌓아요 (얼굴 사진 없음)
   - ⛑️ 투구 · 🦺 갑옷 · 🕶️ 장식 · 🪖 전투복 · 🔫 블래스터(무늬)까지 고른 그대로
   ===================================================================== */
const FPC = {
  M: {},
  SP(e){ const S = typeof BB3D !== "undefined" && BB3D.SP; return (S && S[e]) || {"🦄": [0xffffff, 0xf3d9fa, "point", "long", "horn1,rainbow"]}[e] || [0x8b5a2b, 0xd2a679, "round", "short", ""]; },
  mat(T, col, o = {}){ const k = col + JSON.stringify(o); return this.M[k] || (this.M[k] = new T.MeshStandardMaterial(Object.assign({color: col, roughness: .75}, o))); },
  camoTex(T, pal, seed = 3, s = 32){ const k = "camo" + pal.join() + seed; if (this.M[k]) return this.M[k]; const c = document.createElement("canvas"); c.width = c.height = s; const x = c.getContext("2d"); let sd = seed; const r = () => (sd = (sd*16807) % 2147483647)/2147483647;
    x.fillStyle = pal[0]; x.fillRect(0, 0, s, s); for (let k2 = 1; k2 < pal.length; k2++) for (let i = 0; i < 7; i++){ x.fillStyle = pal[k2]; x.beginPath(); x.ellipse(r()*s, r()*s, 2 + r()*s*.18, 1.5 + r()*s*.12, r()*3, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return (this.M[k] = t); },
  headTex(T, sp){ const [fur, bel, , , ex] = sp, k = "h" + fur + bel + ex; if (this.M[k]) return this.M[k];
    const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d"), hx = n => "#" + n.toString(16).padStart(6, "0"); let sd = fur % 997 + 3; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647;
    g.fillStyle = hx(fur); g.fillRect(0, 0, 256, 128); const front = 64;
    if (/stripes/.test(ex)){ g.fillStyle = "rgba(25,20,15,.85)"; for (let i = 0; i < 12; i++){ const x = 100 + i*14; g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 6, 10); g.lineTo(x + 2, 60); g.closePath(); g.fill(); } }
    if (/spots/.test(ex)){ g.fillStyle = "rgba(40,25,10,.75)"; for (let i = 0; i < 40; i++){ const x = rnd()*256, y = 10 + rnd()*100; if (Math.abs(x - front) < 26 && y > 40) continue; g.beginPath(); g.arc(x, y, 3 + rnd()*5, 0, 7); g.fill(); } }
    if (/mask/.test(ex)){ g.fillStyle = "rgba(30,30,35,.9)"; g.beginPath(); g.ellipse(front, 56, 34, 10, 0, 0, 7); g.fill(); }
    if (/patch/.test(ex)){ g.fillStyle = "#212529"; [-13, 13].forEach(d => { g.beginPath(); g.ellipse(front + d, 58, 8, 11, d > 0 ? -.4 : .4, 0, 7); g.fill(); }); }
    if (/stripe(?!s)/.test(ex)){ g.fillStyle = "#ffffff"; g.fillRect(front - 5, 0, 10, 70); }
    if (/face/.test(ex)){ g.fillStyle = hx(bel); g.beginPath(); g.ellipse(front, 74, 28, 30, 0, 0, 7); g.fill(); }
    g.fillStyle = hx(bel); g.beginPath(); g.ellipse(front, 128, 46, 30, 0, 0, 7); g.fill();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return (this.M[k] = t); },
  /* 🐾 3D 동물 머리 (동물 프로야구와 같은 방식 · 얼굴은 +z) — 머리 공 가운데가 (0, .2, 0) */
  head(T, emo){ const sp = this.SP(emo), [fur, bel, ear, snout, ex] = sp, hd = new T.Group(), m = (c, o) => this.mat(T, c, o);
    const M = {fur: m(fur, {roughness: .85}), bel: m(bel, {roughness: .85}), black: m(0x111111, {roughness: .3}), white: m(0xffffff, {roughness: .3}), gold: m(0xffd43b, {roughness: .3, metalness: .6}),
      beak: m(/🐧|🦩|🦢|🐤|🐣|🐔|🦆/.test(emo) ? 0xff922b : 0xfab005, {roughness: .5}), horn: m(0xf8f0e3, {roughness: .5}), pink: m(0xff8fab, {roughness: .6})};
    const sph = (r, ws = 14, hs = 10) => new T.SphereGeometry(r, ws, hs), cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 8), cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n), cone = (r, h, n = 10) => new T.ConeGeometry(r, h, n);
    const add = (geo, mat, x = 0, y = 0, z = 0, sc, rot) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); if (sc) o.scale.set(...sc); if (rot) o.rotation.set(...rot); hd.add(o); return o; };
    const big = /🐸|🐤/.test(emo) ? 1.1 : 1; add(sph(.29*big, 20, 14), new T.MeshStandardMaterial({map: this.headTex(T, sp), roughness: .85}), 0, .2, 0, [1, .95, .95]);
    const fz = .27*big, eyeS = /bigeyes/.test(ex) ? 1.6 : 1, eyeY = /frogeyes/.test(ex) ? .42 : .26;
    [1, -1].forEach(sd => { const ez = /frogeyes/.test(ex) ? .12 : fz - .03; if (/frogeyes/.test(ex)) add(sph(.08, 10, 8), M.fur, sd*.1, eyeY - .02, ez);
      add(sph(.05*eyeS, 10, 8), M.white, sd*.1, eyeY, ez, [1, 1.1, .6]); add(sph(.033*eyeS, 8, 6), M.black, sd*.1, eyeY, ez + .025*eyeS); add(sph(.011*eyeS, 6, 4), M.white, sd*.11, eyeY + .015, ez + .05*eyeS); });
    if (/brow/.test(ex)) add(cap(.04, .22), M.fur, 0, .33, fz - .05, null, [0, 0, Math.PI/2]);
    const nose = (z, y = .16) => add(sph(.035, 8, 6), M.black, 0, y, z);
    if (snout === "short"){ add(sph(.12, 12, 8), M.bel, 0, .12, fz - .02, [1.15, .8, .7]); nose(fz + .07); }
    else if (snout === "long"){ add(cap(.08, .16), M.bel, 0, .12, fz + .04, [1.1, 1, 1], [Math.PI/2, 0, 0]); nose(fz + .2, .14); }
    else if (snout === "flat") add(sph(.1, 12, 8), M.bel, 0, .1, fz - .03, [1.3, .7, .5]);
    else if (snout === "nose") add(sph(.07, 10, 8), M.black, 0, .14, fz + .02, [1, 1.3, .8]);
    else if (snout === "pig"){ add(cyl(.09, .09, .08, 14), M.pink, 0, .12, fz + .02, null, [Math.PI/2, 0, 0]); [1, -1].forEach(sd => add(sph(.02, 6, 4), M.black, sd*.035, .12, fz + .06)); }
    else if (snout === "beak") add(cone(.07, .18), M.beak, 0, .13, fz + .06, null, [Math.PI/2, 0, 0]);
    else if (snout === "duck") add(sph(.1, 10, 8), M.beak, 0, .1, fz + .05, [1.2, .35, 1.1]);
    else if (snout === "trunk") add(cyl(.07, .04, .4, 10), M.fur, 0, -.02, fz + .12, null, [.7, 0, 0]);
    else if (snout === "croc"){ add(new T.BoxGeometry(.24, .1, .36), M.fur, 0, .08, fz + .1); add(new T.BoxGeometry(.2, .03, .3), M.white, 0, .03, fz + .1); }
    else if (snout === "wide"){ add(sph(.16, 12, 8), M.bel, 0, .08, fz, [1.4, .8, .8]); [1, -1].forEach(sd => add(sph(.02, 6, 4), M.black, sd*.06, .14, fz + .12)); }
    if (/teeth/.test(ex)) add(new T.BoxGeometry(.07, .05, .02), M.white, 0, .02, fz + .02);
    const EAR = {round: [sph(.09, 10, 8), [1, 1, .45], .19, .4, 0], small: [sph(.06, 8, 6), [1, 1, .5], .2, .38, 0], roundk: [sph(.09, 10, 8), [1, 1, .45], .19, .4, 0],
      point: [cone(.08, .2, 8), [1, 1, .6], .16, .46, -.25], bigpoint: [cone(.12, .3, 8), [1, 1, .4], .18, .5, -.3], long: [cap(.055, .3), [1, 1, .55], .09, .6, -.1],
      floppy: [cap(.055, .16), [1, 1, .5], .3, .22, 1.1], big: [sph(.22, 12, 8), [1, 1.1, .25], .3, .25, .2], fluffy: [sph(.12, 10, 8), [1, 1, .5], .25, .38, 0],
      side: [sph(.07, 8, 6), [.5, 1, 1], .3, .24, 0], tuft: [cone(.05, .14, 6), [1, 1, .6], .14, .48, -.2]}[ear];
    if (EAR) [1, -1].forEach(sd => { const e = add(EAR[0], ear === "roundk" ? M.black : M.fur, sd*EAR[2], EAR[3], -.02, EAR[1], [0, 0, -sd*EAR[4]]); e.userData.ear = 1; });
    if (/mane/.test(ex)) add(new T.TorusGeometry(.27, .1, 8, 20), m(emo === "🦁" ? 0xb35900 : emo === "🦓" ? 0x212529 : /🐲|🐉/.test(emo) ? 0xffd43b : 0x3b2a20, {roughness: .9}), 0, .2, -.06);
    if (/rainbow/.test(ex)) add(new T.TorusGeometry(.25, .07, 6, 16, Math.PI), m(0xda77f2), 0, .3, -.12, null, [0, Math.PI/2, 0]);
    if (/horns/.test(ex)) [1, -1].forEach(sd => add(cone(.045, .2, 8), M.horn, sd*.17, .46, -.02, null, [0, 0, -sd*.6]));
    if (/horn1/.test(ex)) add(cone(.045, .26, 8), emo === "🦄" ? M.gold : M.horn, 0, .47, .12, null, [.5, 0, 0]);
    if (/antlers/.test(ex)) [1, -1].forEach(sd => { add(cyl(.02, .025, .3, 6), m(0x8d6e63), sd*.12, .55, -.03, null, [0, 0, -sd*.4]); add(cyl(.015, .02, .14, 6), m(0x8d6e63), sd*.2, .62, -.03, null, [0, 0, sd*.6]); });
    if (/ossicones/.test(ex)) [1, -1].forEach(sd => { add(cyl(.02, .02, .14, 6), M.fur, sd*.08, .5, -.02); add(sph(.035, 6, 4), m(0x8b5a2b), sd*.08, .58, -.02); });
    if (/tusks/.test(ex)) [1, -1].forEach(sd => add(cone(.025, .14, 6), M.horn, sd*.09, .02, fz + .02, null, [-.4, 0, 0]));
    if (/comb/.test(ex)) [-.06, 0, .06].forEach((z, i) => add(sph(.05, 6, 4), m(0xe03131), 0, .47 + (i === 1 ? .03 : 0), z + .05));
    if (/wattle/.test(ex)) add(sph(.04, 6, 4), m(0xe03131), 0, .0, fz + .02, [1, 1.4, 1]);
    if (/fin/.test(ex)) add(cone(.08, .25, 4), M.fur, 0, .5, -.05, [.4, 1, 1.4]);
    if (/spikes/.test(ex)) for (let i = 0; i < 7; i++){ const a = -1.1 + i*.36; add(cone(.04, .14, 5), emo === "🦔" ? m(0x5d4037) : M.bel, 0, .2 + Math.cos(a)*.28, -.1 - Math.abs(a)*.08, null, [-.5 - a*.3, 0, 0]); }
    if (/beard/.test(ex)) add(cone(.06, .14, 6), M.bel, 0, -.04, fz - .04, null, [Math.PI, 0, 0]);
    if (/wool/.test(ex)) for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2; add(sph(.09, 6, 4), m(0xf8f9fa, {roughness: 1}), Math.cos(a)*.15, .42, Math.sin(a)*.1 - .04); }
    return hd; },
  /* ⛑️ 투구 (머리 공 기준) */
  helm(T, k, hd, suitM, teamC){ const m = (c, o) => this.mat(T, c, o), add = (geo, mat, x = 0, y = 0, z = 0, sc, rot) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); if (sc) o.scale.set(...sc); if (rot) o.rotation.set(...rot); hd.add(o); return o; };
    const dome = (r = .32) => new T.SphereGeometry(r, 18, 10, 0, Math.PI*2, 0, Math.PI/2), team = m(teamC, {roughness: .5, emissive: teamC, emissiveIntensity: .18});
    const hideEars = () => hd.children.forEach(c => { if (c.userData.ear) c.visible = false; });
    if (k === "basic"){ add(dome(), suitM, 0, .24, -.01, [1, .85, 1]); add(new T.TorusGeometry(.32, .025, 6, 24), team, 0, .25, -.01, null, [Math.PI/2, 0, 0]); add(new T.BoxGeometry(.4, .03, .12), suitM, 0, .25, .3); hideEars(); }
    else if (k === "tac"){ add(dome(.33), m(0x2b3036, {roughness: .55}), 0, .24, -.01, [1, .88, 1]); add(new T.BoxGeometry(.34, .09, .1), m(0xffc94d, {roughness: .2, metalness: .3, emissive: 0x332200}), 0, .43, .2); add(new T.TorusGeometry(.33, .022, 6, 24), team, 0, .26, -.01, null, [Math.PI/2, 0, 0]); [1, -1].forEach(sd => add(new T.BoxGeometry(.03, .1, .18), m(0x495057), sd*.32, .3, 0)); hideEars(); }
    else if (k === "viking"){ add(dome(.33), m(0x9aa0a6, {roughness: .35, metalness: .35}), 0, .24, -.01, [1, .9, 1]); add(new T.TorusGeometry(.33, .03, 6, 24), team, 0, .25, -.01, null, [Math.PI/2, 0, 0]); [1, -1].forEach(sd => add(new T.ConeGeometry(.06, .3, 8), m(0xf8f0e3), sd*.36, .48, 0, null, [0, 0, -sd*.8])); hideEars(); }
    else if (k === "knight"){ add(new T.CylinderGeometry(.33, .33, .5, 16), m(0xadb5bd, {roughness: .3, metalness: .35}), 0, .22, 0); add(new T.SphereGeometry(.33, 16, 8, 0, Math.PI*2, 0, Math.PI/2), m(0xadb5bd, {roughness: .3, metalness: .35}), 0, .47, 0); add(new T.BoxGeometry(.4, .04, .05), m(0x111111), 0, .27, .32); add(new T.BoxGeometry(.05, .3, .14), team, 0, .72, 0); hideEars(); }
    else if (k === "beret") add(new T.CylinderGeometry(.27, .29, .08, 18), m(teamC === 0xff4d4f ? 0x8a1c1c : 0x1c3a8a, {roughness: .9}), .04, .46, -.03, [1, 1, 1], [0, 0, .22]);
    else if (k === "cap"){ add(dome(.3), suitM, 0, .3, -.02, [1, .6, 1]); add(new T.BoxGeometry(.3, .03, .18), suitM, 0, .31, .28); add(new T.TorusGeometry(.3, .02, 6, 20), team, 0, .31, -.02, null, [Math.PI/2, 0, 0]); }
    else if (k === "santa"){ add(new T.ConeGeometry(.28, .5, 14), m(0xe03131, {roughness: .8}), 0, .63, -.04, null, [-.25, 0, 0]); add(new T.TorusGeometry(.28, .06, 8, 20), m(0xffffff, {roughness: 1}), 0, .4, -.02, null, [Math.PI/2, 0, 0]); add(new T.SphereGeometry(.07, 8, 6), m(0xffffff, {roughness: 1}), 0, .86, -.16); }
    else if (k === "party"){ const cn = add(new T.ConeGeometry(.2, .46, 14), new T.MeshLambertMaterial({map: this.stripeTex(T, ["#ff6b6b", "#ffd43b", "#4dabf7", "#69db7c"], 1)}), .05, .66, -.02, null, [0, 0, -.18]); add(new T.SphereGeometry(.07, 8, 6), m(0xffffff, {emissive: 0xffe066, emissiveIntensity: .6}), .13, .9, -.02); }
    else if (k === "band"){ add(new T.TorusGeometry(.295, .045, 6, 22), team, 0, .3, 0, [1, 1, 1.05], [Math.PI/2, 0, 0]); add(new T.BoxGeometry(.1, .08, .02), m(0xf8f9fa), 0, .3, .3);
      [[.06, .18], [-.05, .3]].forEach(([x, l], i) => add(new T.BoxGeometry(.06, .03, l), team, x, .28 - i*.04, -.38 - l/2 + .08, null, [.3 + i*.25, 0, 0])); }
    else if (k === "halo"){ add(new T.TorusGeometry(.2, .03, 8, 28), m(0xffe066, {emissive: 0xffd43b, emissiveIntensity: 1.1}), 0, .78, -.02, null, [Math.PI/2 - .15, 0, 0]); }
    else if (k === "astro"){ add(new T.SphereGeometry(.4, 18, 12, Math.PI, Math.PI), m(0xf1f3f5, {roughness: .4, side: T.DoubleSide}), 0, .22, -.03); add(new T.SphereGeometry(.405, 18, 10, 0, Math.PI), m(0x74c0fc, {roughness: .05, metalness: .3, transparent: true, opacity: .4, emissive: 0x1c4a7a}), 0, .22, -.03);
      add(new T.TorusGeometry(.38, .04, 6, 24), m(0xadb5bd, {metalness: .5, roughness: .3}), 0, -.08, -.03, null, [Math.PI/2, 0, 0]); add(new T.BoxGeometry(.06, .18, .06), team, .3, .55, -.1); hideEars(); }
    else if (k === "fcrown"){ const fl = m(0xff922b, {emissive: 0xff6b00, emissiveIntensity: 1}), yl = m(0xffe066, {emissive: 0xffd43b, emissiveIntensity: 1});
      add(new T.CylinderGeometry(.24, .22, .12, 16, 1, true), m(0xb8860b, {roughness: .25, metalness: .4, side: T.DoubleSide}), 0, .5, 0);
      for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2, h = i % 2 ? .22 : .32; add(new T.ConeGeometry(.055, h, 6), i % 2 ? yl : fl, Math.cos(a)*.21, .56 + h/2, Math.sin(a)*.21); } }
    else if (k === "crown"){ add(new T.CylinderGeometry(.24, .22, .14, 16, 1, true), m(0xf2c94c, {roughness: .25, metalness: .35, side: T.DoubleSide}), 0, .5, 0); for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2; add(new T.ConeGeometry(.04, .12, 6), m(0xf2c94c, {roughness: .25, metalness: .35}), Math.cos(a)*.22, .62, Math.sin(a)*.22); add(new T.SphereGeometry(.025, 6, 4), m([0xe03131, 0x339af0, 0x51cf66][i % 3], {roughness: .2}), Math.cos(a)*.235, .5, Math.sin(a)*.235); } } },
  /* 🕶️ 얼굴 장식 */
  acc(T, k, hd, teamC){ const m = (c, o) => this.mat(T, c, o), add = (geo, mat, x = 0, y = 0, z = 0, sc, rot) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); if (sc) o.scale.set(...sc); if (rot) o.rotation.set(...rot); hd.add(o); return o; }, fz = .27;
    if (k === "shades"){ [1, -1].forEach(sd => add(new T.BoxGeometry(.11, .07, .03), m(0x111111, {roughness: .1, metalness: .5}), sd*.09, .27, fz + .02)); add(new T.BoxGeometry(.3, .02, .02), m(0x111111), 0, .29, fz + .02); }
    else if (k === "goggle"){ add(new T.BoxGeometry(.3, .09, .05), m(0xffc94d, {roughness: .15, metalness: .3, emissive: 0x332200}), 0, .27, fz + .02); add(new T.TorusGeometry(.29, .015, 4, 20), m(0x343a40), 0, .27, 0, [1, 1, 1], [Math.PI/2, 0, 0]); }
    else if (k === "stache") add(new T.BoxGeometry(.18, .035, .04), m(0x3b2a20, {roughness: 1}), 0, .07, fz + .08);
    else if (k === "paint") [1, -1].forEach(sd => { add(new T.BoxGeometry(.09, .018, .02), m(teamC, {emissive: teamC, emissiveIntensity: .3}), sd*.15, .2, fz - .02, null, [0, sd*.5, 0]); add(new T.BoxGeometry(.09, .018, .02), m(teamC, {emissive: teamC, emissiveIntensity: .3}), sd*.15, .17, fz - .02, null, [0, sd*.5, 0]); });
    else if (k === "mask") add(new T.SphereGeometry(.3, 14, 8, 0, Math.PI*2, Math.PI/2, Math.PI/3.2), m(teamC, {roughness: .9}), 0, .2, .01, [1.02, 1, 1.05]);
    else if (k === "patch"){ add(new T.BoxGeometry(.09, .08, .03), m(0x111111), .1, .27, fz + .03); add(new T.TorusGeometry(.29, .01, 4, 20), m(0x111111), 0, .3, 0, null, [Math.PI/2 - .2, 0, 0]); }
    else if (k === "scarf") add(new T.TorusGeometry(.2, .06, 8, 18), m(teamC, {roughness: 1}), 0, -.05, 0, null, [Math.PI/2, 0, 0]); },
  gunMat(T, skin, teamC){
    if (skin === "forest" || skin === "desert" || skin === "urban"){ const s = FPG.SUIT.find(q2 => q2.k === skin); return new T.MeshLambertMaterial({map: this.camoTex(T, s.pal, 7, 32)}); }
    if (skin === "gold") return this.mat(T, 0xf2c94c, {metalness: .35, roughness: .3, emissive: 0x3a2a00});
    if (skin === "neon") return new T.MeshLambertMaterial({color: 0x9b5de5, emissive: 0x5a1fa0});
    if (skin === "rainbow"){ if (!this.M.rb){ const c = document.createElement("canvas"); c.width = 64; c.height = 8; const x = c.getContext("2d"); ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"].forEach((col, i) => { x.fillStyle = col; x.fillRect(i*64/6, 0, 64/6 + 1, 8); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; this.M.rb = new T.MeshLambertMaterial({map: t, emissive: 0x222222}); } return this.M.rb; }
    if (skin === "candy") return this.M.cdy || (this.M.cdy = new T.MeshLambertMaterial({map: this.stripeTex(T, ["#ffffff", "#ff6b9a", "#ffffff", "#ff8fab"], 0), emissive: 0x220011}));
    if (skin === "ice") return this.M.ice || (this.M.ice = new T.MeshLambertMaterial({color: 0xa5ecff, emissive: 0x1f6f8f, transparent: true, opacity: .82}));
    if (skin === "lava") return this.M.lava || (this.M.lava = new T.MeshLambertMaterial({map: this.noiseTex(T, "lava"), emissive: 0x7a1d00, emissiveIntensity: .9}));
    if (skin === "galaxy") return this.M.gal || (this.M.gal = new T.MeshLambertMaterial({map: this.noiseTex(T, "galaxy"), emissive: 0x2a0f5a, emissiveIntensity: .8}));
    return new T.MeshLambertMaterial({color: teamC}); },
  /* 🖌️ 근접 미술 도구 모양 (손잡이가 0, 날이 +y 쪽) */
  melee(T, k, teamC){ const g = new T.Group(), m = (c, o) => this.mat(T, c, o), wood = m(0x8b5a2b, {roughness: .7}), metal = m(0xdee2e6, {metalness: .6, roughness: .25}), dark = m(0x343a40);
    const bx = (w, h, d, mt, x, y, z, rz) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); if (rz) o.rotation.z = rz; g.add(o); return o; };
    const cy = (r1, r2, h, mt, x, y, z) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 10), mt); o.position.set(x, y, z); g.add(o); return o; };
    const cap = (r, h, mt, y) => { const o = new T.Mesh(new T.ConeGeometry(r, h, 10), mt); o.position.y = y; g.add(o); return o; };
    const brush = (len, hr, tuft, col) => { cy(hr*.8, hr, len, wood, 0, len/2, 0); cy(hr*1.05, hr*1.05, .08, metal, 0, len + .04, 0);
      cy(tuft, hr*1.05, .16, m(0xf8e7c4, {roughness: .9}), 0, len + .16, 0); cap(tuft, .12, m(col, {emissive: col, emissiveIntensity: .25}), len + .3); };
    if (k === "fish"){ const c = m(0xff6b6b); cy(.055, .055, .7, c, 0, .4, 0); cy(.057, .057, .3, m(0xffffff), 0, .3, 0); cap(.055, .12, c, .81); }   // 🖍️ 크레파스 (종이 띠)
    else if (k === "bat"){ bx(.1, 1, .02, m(0xffe066, {roughness: .5}), 0, .5, 0); for (let i = 0; i < 10; i++) bx(i % 5 ? .03 : .055, .008, .022, dark, -.035 + (i % 5 ? 0 : .012), .07 + i*.095, 0); }   // 📏 긴 자
    else if (k === "candy"){ const c = m(0x51cf66); const b = new T.Mesh(new T.CylinderGeometry(.04, .04, .7, 6), c); b.position.y = .38; g.add(b); cap(.04, .14, m(0xf1d4a8), .8); cap(.014, .05, c, .86); }   // ✏️ 색연필 (육각 몸통 + 깎은 끝)
    else if (k === "axe"){ cy(.025, .025, .45, wood, 0, .22, 0); const p = new T.Mesh(new T.CylinderGeometry(.26, .26, .03, 20), m(0xf1e3c8, {roughness: .7})); p.rotation.z = Math.PI/2; p.position.y = .66; g.add(p);
      [0xff6b6b, 0xffd43b, 0x51cf66, 0x4dabf7, 0xcc5de8].forEach((c, i) => { const a = i/5*Math.PI*2, d = new T.Mesh(new T.SphereGeometry(.045, 8, 6), m(c, {emissive: c, emissiveIntensity: .2})); d.scale.x = .4; d.position.set(.02, .66 + Math.sin(a)*.15, Math.cos(a)*.15); g.add(d); }); }   // 🎨 팔레트
    else if (k === "spear"){ cy(.025, .025, 1.2, wood, 0, .6, 0); bx(.02, .14, .02, metal, 0, 1.25, 0); const r = new T.Mesh(new T.CylinderGeometry(.08, .08, .34, 14), m(teamC, {emissive: teamC, emissiveIntensity: .25, roughness: .9})); r.rotation.z = Math.PI/2; r.position.y = 1.34; g.add(r); }   // 🧹 페인트 롤러
    else if (k === "hammer"){ cy(.02, .02, .55, metal, 0, .28, 0); cy(.17, .14, .3, m(0xadb5bd, {metalness: .5, roughness: .35}), 0, .72, 0); cy(.172, .172, .06, m(teamC, {emissive: teamC, emissiveIntensity: .3}), 0, .84, 0);
      const h = new T.Mesh(new T.TorusGeometry(.17, .012, 6, 16, Math.PI), metal); h.position.y = .87; g.add(h); }   // 🪣 물감 통
    else if (k === "katana"){ const c = m(0x339af0); cy(.045, .045, .8, m(0xf8f9fa), 0, .42, 0); cy(.05, .05, .26, c, 0, .7, 0); bx(.015, .2, .03, c, .05, .66, 0); cap(.03, .1, c, .87); }   // 🖊️ 사인펜
    else if (k === "saber"){ const y = 0xe9ff3b; bx(.1, .75, .06, m(y, {emissive: y, emissiveIntensity: .6}), 0, .42, 0); bx(.1, .12, .06, m(0x343a40), 0, .86, 0);
      const gl = new T.Mesh(new T.BoxGeometry(.16, .8, .12), new T.MeshBasicMaterial({color: y, transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false})); gl.position.y = .42; g.add(gl); }   // ✨ 형광펜
    else if (k === "scythe"){ cy(.03, .04, 1.1, wood, 0, .55, 0); cy(.05, .05, .12, metal, 0, 1.15, 0); [0xff6b6b, 0xffa94d, 0xffd43b, 0x51cf66, 0x4dabf7, 0x845ef7].forEach((c, i) => bx(.05, .32, .05, m(c, {emissive: c, emissiveIntensity: .3}), -.125 + i*.05, 1.36, 0)); }   // 🌈 무지개 큰 붓 (넓적)
    else brush(.6, .035, .06, teamC);   // 🖌️ 물감 붓 (끝이 팀 색)
    return g; },
  /* 🍭 줄무늬 · 🌋 용암 · 🌌 은하수 무늬 (한 번 만들어 같이 써요) */
  stripeTex(T, cols, diag){ const k = "st" + cols.join() + diag; if (this.M[k]) return this.M[k]; const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d");
    for (let i = -32; i < 64; i += 4){ x.fillStyle = cols[((i + 32)/4) % cols.length]; x.beginPath(); if (diag){ x.fillRect(0, i, 32, 4); } else { x.moveTo(i, 0); x.lineTo(i + 4, 0); x.lineTo(i + 36, 32); x.lineTo(i + 32, 32); x.closePath(); x.fill(); } }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; return (this.M[k] = t); },
  noiseTex(T, kind){ const k = "nz" + kind; if (this.M[k]) return this.M[k]; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); let sd = 7; const r = () => (sd = (sd*16807) % 2147483647)/2147483647;
    if (kind === "lava"){ x.fillStyle = "#2b0d06"; x.fillRect(0, 0, 64, 64); x.strokeStyle = "#ff7a1a"; x.lineWidth = 2; for (let i = 0; i < 14; i++){ x.beginPath(); let px = r()*64, py = r()*64; x.moveTo(px, py); for (let j = 0; j < 4; j++){ px += (r() - .5)*20; py += (r() - .5)*20; x.lineTo(px, py); } x.stroke(); } x.fillStyle = "#ffd43b"; for (let i = 0; i < 20; i++) x.fillRect(r()*64, r()*64, 2, 2); }
    else { const g = x.createLinearGradient(0, 0, 64, 64); g.addColorStop(0, "#1b0f3a"); g.addColorStop(.5, "#3b1f7a"); g.addColorStop(1, "#0f2a5a"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 50; i++){ x.fillStyle = ["#ffffff", "#ffd8f0", "#b8e0ff"][i % 3]; const s = r() < .15 ? 2 : 1; x.fillRect(r()*64, r()*64, s, s); } }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return (this.M[k] = t); },
  /* 🔫 블래스터 모양 (1인칭·3인칭 같이) — 총구 z 를 돌려줘요 */
  gun(T, k, gm, teamC, fp){ const g = new T.Group(), dark = this.mat(T, 0x2b2f33, {roughness: .6}), metal = this.mat(T, 0x6c7178, {metalness: .6, roughness: .45});
    const bx = (w, h, d, mt, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mt); b.position.set(x, y, z); g.add(b); return b; }, cy = (r, l, mt, x, y, z) => { const b = new T.Mesh(new T.CylinderGeometry(r, r, l, 10), mt); b.rotation.x = Math.PI/2; b.position.set(x, y, z); g.add(b); return b; };
    let mz = -.68;
    if (k === "sn"){ bx(.08, .1, .6, gm, 0, 0, -.12); cy(.024, .5, metal, 0, .01, -.66); cy(.035, .3, dark, 0, .11, -.18); bx(.08, .16, .08, dark, 0, -.12, .02); bx(.07, .12, .22, gm, 0, -.03, .26); mz = -.94; }
    else if (k === "sg"){ bx(.11, .12, .5, gm, 0, 0, -.12); cy(.026, .42, metal, -.03, .02, -.55); cy(.026, .42, metal, .03, .02, -.55); bx(.1, .08, .2, dark, 0, -.07, -.38); bx(.08, .16, .08, dark, 0, -.13, .04); mz = -.8; }
    else if (k === "lmg"){ bx(.13, .14, .62, gm, 0, 0, -.16); cy(.03, .36, metal, 0, .01, -.62); cy(.08, .12, dark, -.02, -.12, -.12); bx(.03, .18, .03, metal, -.04, -.12, -.64); bx(.03, .18, .03, metal, .04, -.12, -.64); bx(.08, .16, .08, dark, 0, -.13, .06); mz = -.84; }
    else if (k === "smg"){ bx(.1, .12, .38, gm, 0, 0, -.08); cy(.025, .2, metal, 0, .01, -.37); bx(.06, .22, .07, dark, 0, -.15, -.12); bx(.08, .14, .08, dark, 0, -.12, .06); mz = -.5; }
    else if (k === "rev"){ bx(.07, .1, .26, gm, 0, 0, -.05); cy(.022, .28, metal, 0, .02, -.3); const cl = cy(.05, .1, metal, 0, .0, -.06); cl.rotation.z = .5; bx(.06, .16, .07, dark, 0, -.11, .07); mz = -.46; }
    else if (k === "burst"){ bx(.1, .12, .5, gm, 0, 0, -.14); cy(.024, .26, metal, 0, .01, -.52); bx(.08, .05, .2, dark, 0, .1, -.12); bx(.03, .04, .04, this.mat(T, 0xff6b6b, {emissive: 0xff2222, emissiveIntensity: .6}), 0, .14, -.2); bx(.07, .18, .09, dark, 0, -.14, -.16); bx(.08, .15, .08, dark, 0, -.13, .06); mz = -.67; }
    else if (k === "dmr"){ bx(.09, .11, .62, gm, 0, 0, -.16); cy(.022, .38, metal, 0, .01, -.66); cy(.03, .24, dark, 0, .11, -.16); bx(.07, .16, .08, dark, 0, -.13, -.12); bx(.07, .12, .2, gm, 0, -.03, .22); mz = -.86; }
    else if (k === "mini"){ for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2; cy(.018, .5, metal, Math.cos(a)*.05, Math.sin(a)*.05, -.42); } cy(.075, .06, dark, 0, 0, -.62); cy(.08, .3, gm, 0, 0, -.06); bx(.1, .12, .14, dark, 0, -.12, .04); bx(.16, .18, .2, this.mat(T, teamC, {emissive: teamC, emissiveIntensity: .25}), -.1, -.06, .08); mz = -.7; }
    else if (k === "duo"){ [-.08, .08].forEach(x => { bx(.06, .09, .24, gm, x, 0, -.06); cy(.018, .16, metal, x, .02, -.26); bx(.05, .14, .06, dark, x, -.1, .03); }); mz = -.36; }
    else if (k === "lever"){ const wood = this.mat(T, 0x8b5a2b, {roughness: .7}); bx(.08, .1, .44, gm, 0, 0, -.12); cy(.022, .5, metal, 0, .02, -.56); cy(.018, .4, metal, 0, -.03, -.5); bx(.07, .13, .24, wood, 0, -.03, .22);
      const lv = new T.Mesh(new T.TorusGeometry(.05, .012, 6, 12), metal); lv.position.set(0, -.1, -.02); g.add(lv); mz = -.82; }
    else if (k === "xbow"){ const wood = this.mat(T, 0x6b4423, {roughness: .7}); bx(.07, .08, .62, wood, 0, 0, -.12); bx(.66, .035, .05, gm, 0, .02, -.4); bx(.6, .008, .008, this.mat(T, 0xf8f9fa), 0, .03, -.3); cy(.012, .4, this.mat(T, 0xffd43b, {emissive: 0x664400}), 0, .06, -.32); bx(.06, .14, .07, dark, 0, -.1, .04); mz = -.56; }
    else if (k === "flame"){ cy(.06, .42, gm, 0, 0, -.12); const n = new T.Mesh(new T.ConeGeometry(.06, .16, 10, 1, true), metal); n.rotation.x = -Math.PI/2; n.position.set(0, .01, -.4); g.add(n); cy(.07, .3, this.mat(T, 0xff6b00, {emissive: 0x7a2200}), 0, -.13, -.08); bx(.06, .14, .07, dark, 0, -.12, .1); mz = -.5; }
    else if (k === "dbl"){ const wood = this.mat(T, 0x7a4a24, {roughness: .7}); cy(.03, .58, metal, -.034, .02, -.42); cy(.03, .58, metal, .034, .02, -.42); bx(.12, .1, .3, gm, 0, -.01, -.06); bx(.09, .14, .28, wood, 0, -.06, .2); mz = -.72; }
    else if (k === "laser"){ const glow = this.mat(T, 0x66f0ff, {emissive: 0x22c8ff, emissiveIntensity: 1.2}); bx(.1, .12, .5, gm, 0, 0, -.12); cy(.03, .3, dark, 0, .01, -.5);
      [-.36, -.46, -.56].forEach(z => { const r = new T.Mesh(new T.TorusGeometry(.045, .012, 6, 14), glow); r.position.set(0, .01, z); g.add(r); }); bx(.03, .03, .4, glow, 0, .075, -.1); bx(.07, .16, .08, dark, 0, -.13, .06); mz = -.68; }
    else if (k === "bee"){ const yl = this.mat(T, 0xffd43b, {emissive: 0x4a3a00}); bx(.1, .12, .36, gm, 0, 0, -.08); cy(.024, .2, metal, 0, .01, -.35); const dr = cy(.08, .1, yl, 0, -.13, -.1); dr.rotation.set(0, 0, Math.PI/2);
      cy(.081, .025, dark, -.03, -.13, -.1).rotation.set(0, 0, Math.PI/2); cy(.081, .025, dark, .03, -.13, -.1).rotation.set(0, 0, Math.PI/2); bx(.08, .14, .08, dark, 0, -.12, .07); mz = -.48; }
    else if (k === "gl"){ cy(.06, .46, gm, 0, .02, -.24); cy(.045, .05, dark, 0, .02, -.5); const dr = cy(.1, .16, metal, 0, -.04, -.02); for (let i = 0; i < 4; i++){ const a = i/4*Math.PI*2; cy(.025, .17, dark, Math.cos(a)*.065, -.04 + Math.sin(a)*.065, -.02); }
      bx(.07, .16, .08, dark, 0, -.15, .12); bx(.06, .1, .22, gm, 0, -.02, .26); mz = -.52; }
    else if (k === "rpg"){ cy(.07, .9, gm, 0, .02, -.2); cy(.085, .08, dark, 0, .02, .26); const wh = new T.Mesh(new T.ConeGeometry(.075, .2, 10), this.mat(T, teamC, {emissive: teamC, emissiveIntensity: .35})); wh.rotation.x = -Math.PI/2; wh.position.set(0, .02, -.74); g.add(wh);
      bx(.05, .14, .06, dark, 0, -.12, -.1); bx(.05, .14, .06, dark, 0, -.12, .1); bx(.08, .06, .12, dark, .1, .08, -.05); mz = -.84; }
    else { bx(.1, .12, .52, gm, 0, 0, -.14); cy(.025, .26, metal, 0, .01, -.52); bx(.06, .06, .16, dark, 0, .1, -.1); bx(.07, .16, .09, dark, 0, -.13, -.18); bx(.08, .15, .08, dark, 0, -.13, .06);
      if (k === "rainbow"){ const rb = this.gunMat(T, "rainbow", teamC); bx(.105, .03, .5, rb, 0, .065, -.14); cy(.03, .06, this.mat(T, 0xffffff, {emissive: 0xffffff, emissiveIntensity: .6}), 0, .01, -.66); } }
    if (fp) bx(.08, .08, .1, this.mat(T, teamC, {emissive: teamC, emissiveIntensity: .35}), 0, .1, .05);   // 🎨 물감 통
    g.userData.mz = mz; return g; },
  /* 🪖 병사 한 명 (발 = 0, 얼굴 +z) */
  build(T, look, team, seed = 1){ const teamC = team ? 0x339af0 : 0xff4d4f, su = FPG.item("suit", look.suit), ar = look.armor || "vest";
    const suitM = su && su.pal ? new T.MeshLambertMaterial({map: this.camoTex(T, su.pal, 5 + seed, 32)}) : new T.MeshLambertMaterial({color: team ? 0x2a4a6e : 0x6e2a2a});
    const teamM = new T.MeshLambertMaterial({color: teamC, emissive: new T.Color(teamC).multiplyScalar(.25)}), dark = this.mat(T, 0x23272b), sp = this.SP((FPG.item("ani", look.ani) || FPG.ANI[0]).e), skin = this.mat(T, sp[0], {roughness: .85});
    const armM = {vest: this.mat(T, 0x3c4630), ninja: this.mat(T, 0x1b1e22, {roughness: .9}), light: this.mat(T, 0x495057, {roughness: .6}), heavy: this.mat(T, 0x3d4434, {roughness: .5}), plate: this.mat(T, 0xc0c6cc, {roughness: .28, metalness: .35}), goldarm: this.mat(T, 0xf2c94c, {roughness: .25, metalness: .35})}[ar] || this.mat(T, 0x3c4630);
    const g = new T.Group(), body = new T.Group(); g.add(body);
    const box = (w, h, d, m, x, y, z, par) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); par.add(b); return b; };
    const legL = new T.Group(), legR = new T.Group(); legL.position.set(-.13, .8, 0); legR.position.set(.13, .8, 0); body.add(legL, legR);
    [legL, legR].forEach(L => { box(.24, .62, .26, suitM, 0, -.31, 0, L); box(.26, .2, .32, dark, 0, -.7, .03, L); if (ar === "plate" || ar === "goldarm" || ar === "heavy") box(.27, .26, .29, armM, 0, -.32, .02, L); });
    const torso = new T.Group(); torso.position.y = .8; body.add(torso);
    box(.56, .66, .32, suitM, 0, .33, 0, torso);
    if (ar === "ninja"){ box(.6, .08, .36, teamM, 0, .1, 0, torso); box(.64, .06, .1, armM, 0, .45, 0, torso).rotation.z = .6; }
    else { box(ar === "heavy" ? .68 : .6, ar === "heavy" ? .52 : .44, ar === "heavy" ? .44 : .36, armM, 0, .4, 0, torso); box(.62, .07, .39, teamM, 0, .18, 0, torso);
      if (ar === "light" || ar === "heavy") [-.16, 0, .16].forEach(x => box(.1, .12, .06, dark, x, .32, .21, torso));
      if (ar === "heavy" || ar === "plate" || ar === "goldarm") [1, -1].forEach(sd => box(.26, .12, .36, armM, sd*.37, .66, 0, torso));
      if (ar === "plate" || ar === "goldarm") box(.2, .2, .04, teamM, 0, .42, .2, torso); }
    const bk = look.back || "tank", ticks = [];
    if (bk === "tank" || !FPG.item("back", bk)){ box(.36, .44, .2, teamM, 0, .38, -.27, torso); box(.3, .16, .14, dark, 0, .64, -.27, torso); }   // 🎨 물감 통 (등)
    else this.back(T, bk, torso, teamC, ticks);
    const armL = new T.Group(), armR = new T.Group(); armL.position.set(-.38, .62, 0); armR.position.set(.38, .62, 0); torso.add(armL, armR);
    [armL, armR].forEach(A => { box(.2, .58, .22, suitM, 0, -.27, 0, A); box(.16, .14, .18, skin, 0, -.58, 0, A); box(.22, .05, .24, teamM, 0, -.06, 0, A); });
    armR.rotation.x = -1.35; armL.rotation.x = -1.2; armL.rotation.z = -.45;
    const gun = this.gun(T, look.gun, this.gunMat(T, look.skin, teamC), teamC, false); gun.rotation.set(-Math.PI/2, 0, Math.PI); gun.position.set(0, -.62, 0); gun.scale.setScalar(.9); armR.add(gun);
    const mel = this.melee(T, FPG.item("mel", look.mel) ? look.mel : "knife", teamC); mel.rotation.set(Math.PI/2 + .4, 0, 0); mel.position.set(0, -.6, .02); mel.scale.setScalar(.95); armR.add(mel); mel.visible = !!look.showMel; gun.visible = !look.showMel;   // 손에 든 블래스터
    const head = new T.Group(); head.position.y = .72; torso.add(head); const hdm = this.head(T, (FPG.item("ani", look.ani) || FPG.ANI[0]).e); head.add(hdm);
    this.helm(T, look.helm || "basic", hdm, suitM, teamC); this.acc(T, look.acc || "none", hdm, teamC);
    if (look.fx && look.fx !== "none" && FPG.item("fx", look.fx)) this.aura(T, look.fx, g, ticks);
    if (look.helm === "fcrown") this.aura(T, "crownfire", head, ticks);
    const fx = ticks.length ? {tick: t => { for (const f of ticks) f(t); }} : null;
    return {g, body, torso, legL, legR, armL, armR, head, teamM, fx, gun, mel}; },
  /* ✨ 반짝이 그림 (이모지·빛 방울) — 한 번 만들어 같이 써요 */
  sprTex(T, e){ const k = "spr" + e; if (this.M[k]) return this.M[k]; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
    if (e === "glow" || e === "star"){ const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,255,255,.85)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      if (e === "star"){ x.fillStyle = "#fff"; x.beginPath(); for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2, r = i % 2 ? 8 : 30; x.lineTo(32 + Math.cos(a)*r, 32 + Math.sin(a)*r); } x.closePath(); x.fill(); } }
    else if (e === "bubble"){ x.strokeStyle = "rgba(200,240,255,.95)"; x.lineWidth = 4; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.stroke(); x.fillStyle = "rgba(180,230,255,.25)"; x.fill(); x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.ellipse(22, 20, 8, 5, -.6, 0, 7); x.fill(); }
    else { x.font = "52px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e, 32, 36); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return (this.M[k] = t); },
  /* ✨ 오라: 몸 둘레 작은 반짝이들 (한 묶음 Points · 그리기 1번) */
  AURA: {spark: ["star", 18, .22, "orbit", [0xfff3bf, 0xffffff, 0xffe066], 1], bubble: ["bubble", 12, .28, "rise", [0xffffff], 0], petal: ["🌸", 14, .26, "fall", [0xffffff], 0], snow: ["❄️", 14, .24, "fall", [0xffffff], 0],
    heart: ["💖", 10, .3, "rise", [0xffffff], 0], music: ["🎵", 9, .3, "spiral", [0xffffff], 0], fire: ["glow", 26, .34, "flame", [0xff6b00, 0xffa94d, 0xffd43b, 0xff3d00], 1], bolt: ["glow", 22, .2, "bolt", [0x9be7ff, 0xffffff, 0x74c0fc], 1],
    coin: ["🪙", 8, .26, "ring", [0xffffff], 0], rainbow: ["glow", 28, .22, "ring", [0xff6b6b, 0xffa94d, 0xffd43b, 0x69db7c, 0x4dabf7, 0x9775fa], 1], galaxy: ["glow", 34, .2, "vortex", [0xb197fc, 0x74c0fc, 0xffffff, 0xf783ac], 1],
    crownfire: ["glow", 10, .16, "crown", [0xff922b, 0xffd43b], 1], jetfire: ["glow", 16, .22, "jet", [0xff6b00, 0xffd43b, 0xffffff], 1], phoenix: ["glow", 16, .22, "embers", [0xff6b00, 0xffa94d, 0xffd43b], 1]},
  aura(T, k, par, ticks){ const A = this.AURA[k]; if (!A) return; const [tex, n, size, mo, cols, add] = A, pos = new Float32Array(n*3), col = new Float32Array(n*3), c = new T.Color();
    for (let i = 0; i < n; i++){ c.setHex(cols[i % cols.length]); col.set([c.r, c.g, c.b], i*3); }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(pos, 3)); geo.setAttribute("color", new T.BufferAttribute(col, 3));
    const mat = new T.PointsMaterial({map: this.sprTex(T, tex), size, vertexColors: true, transparent: true, depthWrite: false, alphaTest: add ? 0 : .15, blending: add ? T.AdditiveBlending : T.NormalBlending});
    const P = new T.Points(geo, mat); P.frustumCulled = false; par.add(P); const ph = Array.from({length: n}, (_, i) => [i/n, Math.random(), Math.random()*Math.PI*2]), base = col.slice();
    ticks.push(t => { for (let i = 0; i < n; i++){ const [o, r1, a0] = ph[i], u = (t*.012*(.6 + r1*.8) + o) % 1, a = a0 + t*.03; let x = 0, y = 0, z = 0, f = 1;
        if (mo === "orbit"){ const R = .55 + r1*.15; x = Math.cos(a + o*6.28)*R; z = Math.sin(a + o*6.28)*R; y = .3 + ((o*7 + r1) % 1)*1.6 + Math.sin(t*.05 + i)*.1; f = .4 + .6*Math.abs(Math.sin(t*.08 + i*1.7)); }
        else if (mo === "rise"){ x = Math.cos(a0)*(.35 + r1*.3) + Math.sin(t*.04 + i)*.08; z = Math.sin(a0)*(.35 + r1*.3); y = .2 + u*2.2; f = 1 - u*.6; }
        else if (mo === "fall"){ x = Math.cos(a0)*(.2 + r1*.55) + Math.sin(t*.03 + i)*.15; z = Math.sin(a0)*(.2 + r1*.55); y = 2.7 - u*2.6; f = 1; }
        else if (mo === "spiral"){ const R = .6; x = Math.cos(a*1.4 + o*6.28)*R; z = Math.sin(a*1.4 + o*6.28)*R; y = .4 + u*1.8; f = 1; }
        else if (mo === "flame"){ const R = .25 + r1*.25; x = Math.cos(a0 + u)*R*(1 - u*.6); z = Math.sin(a0 + u)*R*(1 - u*.6); y = u*u*1.9; f = (1 - u)*1.2; }
        else if (mo === "bolt"){ const j = Math.floor(t/3 + i*7) % 13; x = Math.cos(a0 + j)*(.4 + r1*.2); z = Math.sin(a0 + j*1.3)*(.4 + r1*.2); y = .2 + ((r1 + j*.37) % 1)*1.9; f = (t + i) % 9 < 4 ? 1.3 : .15; }
        else if (mo === "ring"){ const R = .6; x = Math.cos(a*1.2 + o*6.28)*R; z = Math.sin(a*1.2 + o*6.28)*R; y = .95 + Math.sin(a*2 + o*12.56)*.12; f = 1; }
        else if (mo === "vortex"){ const R = .25 + u*.6; x = Math.cos(a*2 + o*6.28 + u*4)*R; z = Math.sin(a*2 + o*6.28 + u*4)*R; y = .1 + u*2.3; f = Math.sin(u*Math.PI)*1.3; }
        else if (mo === "crown"){ const R = .17; x = Math.cos(o*6.28)*R; z = Math.sin(o*6.28)*R; y = .62 + u*.35; f = (1 - u)*1.4; }
        else if (mo === "jet"){ const side = i % 2 ? .12 : -.12; x = side + (r1 - .5)*.06; z = -.32 - u*.08; y = .12 - u*.75; f = (1 - u)*1.4; }
        else if (mo === "embers"){ x = (r1 - .5)*1.6*(1 - u*.3); z = -.35 - u*.3; y = .2 + u*1.1 + Math.sin(t*.1 + i)*.05; f = (1 - u)*1.2; }
        pos[i*3] = x; pos[i*3 + 1] = y; pos[i*3 + 2] = z;
        if (add){ col[i*3] = base[i*3]*f; col[i*3 + 1] = base[i*3 + 1]*f; col[i*3 + 2] = base[i*3 + 2]*f; } }
      geo.attributes.position.needsUpdate = true; if (add) geo.attributes.color.needsUpdate = true; }); },
  /* 🪽 등 장식: 날개는 파닥파닥 · 망토는 펄럭 · 제트팩은 불꽃 */
  back(T, k, torso, teamC, ticks){ const m = (c, o) => this.mat(T, c, o), mk = (geo, mt, x, y, z, par, rot, sc) => { const o = new T.Mesh(geo, mt); o.position.set(x, y, z); if (rot) o.rotation.set(...rot); if (sc) o.scale.set(...sc); par.add(o); return o; };
    if (k === "cape"){ const cp = new T.Group(); cp.position.set(0, .64, -.19); torso.add(cp); const cm = new T.MeshLambertMaterial({color: teamC, side: T.DoubleSide, emissive: new T.Color(teamC).multiplyScalar(.15)}); const pg = new T.PlaneGeometry(.62, 1.15, 1, 4); pg.translate(0, -.575, 0); mk(pg, cm, 0, 0, 0, cp);
      mk(new T.BoxGeometry(.66, .06, .06), m(0xffd43b, {metalness: .4, roughness: .3}), 0, 0, .02, cp); ticks.push(t => { cp.rotation.x = .2 + Math.sin(t*.07)*.08; }); return; }
    if (k === "jet"){ const metal = m(0xced4da, {metalness: .5, roughness: .35}); [-.12, .12].forEach(x => { mk(new T.CylinderGeometry(.09, .09, .5, 12), metal, x, .38, -.27, torso); mk(new T.ConeGeometry(.09, .14, 12), m(0xe03131), x, .7, -.27, torso); mk(new T.CylinderGeometry(.06, .08, .08, 10), m(0x343a40), x, .1, -.27, torso); });
      mk(new T.BoxGeometry(.2, .3, .1), m(0x495057), 0, .4, -.2, torso); this.aura(T, "jetfire", torso, ticks); return; }
    const W = {angel: [0xffffff, 7, .8, 1, 0], devil: [0x5f3dc4, 4, .55, 0, 1], bfly: [0, 2, .5, 0, 2], dragon: [0x2b8a3e, 4, .85, 0, 1], phoenix: [0xff922b, 6, .75, 1, 0]}[k]; if (!W) return;
    const [wc, nf, L, feather, kind] = W, mats = k === "bfly" ? [m(0xf783ac, {side: T.DoubleSide, emissive: 0x5a1030}), m(0x74c0fc, {side: T.DoubleSide, emissive: 0x10305a})] : [m(wc, {side: T.DoubleSide, emissive: k === "phoenix" ? 0xb33c00 : k === "angel" ? 0x333333 : 0x000000, emissiveIntensity: k === "phoenix" ? .9 : 1})];
    const wings = [1, -1].map(sd => { const w = new T.Group(); w.position.set(sd*.12, .5, -.2); torso.add(w);
      if (kind === 2){ const up = new T.CircleGeometry(.3, 16); up.scale(1, 1.25, 1); mk(up, mats[0], sd*.3, .18, -.02, w, [0, 0, sd*.3]); const lo = new T.CircleGeometry(.2, 14); mk(lo, mats[1], sd*.22, -.2, -.02, w, [0, 0, -sd*.4]);
        mk(new T.CircleGeometry(.08, 10), m(0xffffff, {side: T.DoubleSide}), sd*.32, .22, -.01, w); }
      else for (let i = 0; i < nf; i++){ const a = (i/(nf - 1) - .3)*1.1, l = L*(1 - i*.09);
        if (feather) mk(new T.BoxGeometry(l, .1, .03), mats[0], sd*(Math.cos(a)*l/2 + .04), Math.sin(a)*l/2 + .05, -.02 - i*.004, w, [0, 0, sd*a]);
        else { const g = new T.BufferGeometry(), tip = [sd*Math.cos(a)*l, Math.sin(a)*l + .1, -.03], nxt = [sd*Math.cos(a - .38)*l*.92, Math.sin(a - .38)*l*.92 - .02, -.03];
          g.setAttribute("position", new T.Float32BufferAttribute([0, 0, 0, ...tip, ...nxt], 3)); g.computeVertexNormals(); mk(g, mats[0], 0, 0, 0, w); mk(new T.CylinderGeometry(.018, .018, l, 5), m(0x212529), sd*Math.cos(a)*l/2, Math.sin(a)*l/2 + .05, -.03, w, [0, 0, sd*a - sd*Math.PI/2]); } }
      return {w, sd}; });
    if (k === "phoenix") this.aura(T, "phoenix", torso, ticks);
    ticks.push(t => { const f = Math.sin(t*(kind === 2 ? .16 : .1)); wings.forEach(({w, sd}) => { w.rotation.y = sd*(.35 + f*.3); w.rotation.z = sd*f*.08; }); }); }
};

/* 🔗 온라인 약속 번호: 맵·팀 정보 보내는 방법이 바뀌면 올려요 (방장·친구 번호가 다르면 같은 판을 못 해요) */
const FP_NET = 12;   // 2026.12.24h 🧟 좀비 막기 성장·새 블록 8가지 (블록 번호 39~43 · 소식 "p" 종류 · 덫 종류 · 레벨) · 11: 2026.12.24 🎄 산타 마을 트리에 사다리(맵 모양이 바뀌어요) · 10: 2026.12.24 🎄 크리스마스 맵 3곳(맵 수가 바뀌어요) · 9: 2026.12.11f 🔪 근접 무기 (휘두르기 소식 "s") · 8: 높은 건물 맵 6곳(맵 수가 바뀌어요)
// 예전:   // 2026.12.11b 좀비 막기: 캐기·벽 쌓기·가시 덫·보급 상자·새 좀비   // 2026.12.11 폭탄·새 총·꾸미기·여러 층 시가지 맵   // 2026.12.09 새 맵 10곳·사다리·아이템 (맵·온라인 소식 모양이 바뀌면 올려요)
NG.defs.fp = () => {
  /* ======================= 🧱 맵 ======================= */
  const SX = 84, SY = 16, SZ = 58, CX = SX/2, CZ = SZ/2;   // 🗺️ 넓은 맵 (예전보다 가로·세로 1.5배)
  const B = {AIR: 0, GRASS: 1, DIRT: 2, CONC: 3, SAND: 4, CRATE: 5, CONT: 6, RED: 7, BLUE: 8, LEAF: 9, LOG: 10, ROAD: 11, HAZ: 12, BARREL: 13, METAL: 14, RUST: 15, BRICK: 16, SNOW: 17, ICE: 18, SANDST: 19, DUNE: 20, MOSS: 21, PLANK: 22, PINE: 23, WALL: 24, TNT: 25,
    /* 🎄 크리스마스 */ CANDY: 26, GIFTR: 27, GIFTG: 28, GIFTB: 29, XPINE: 30, GINGER: 31, LAMP: 32, STAR: 33, BELT: 34, XRED: 35, XGRN: 36, SNOWB: 37, SNOWP: 38, /* 🧟 좀비 막기 새 블록 (번호는 온라인 약속: 순서를 바꾸지 않고 맨 뒤에만 더해요 · 48보다 작게) */ STONE: 39, WIN: 40, TUR: 41, HEAL: 42, DECOY: 43};   // 🧱 WALL = 아이들이 쌓은 벽 · 🛢️ TNT = 쏘면 터지는 빨간 드럼통 (좀비 막기)
  const CUS = b => b >= B.WIN && b <= B.DECOY;   // 따로 모형을 그리는 블록 (창문·포탑·치유·허수아비)
  const SEE = b => b === B.LEAF || b === B.PINE || b === B.XPINE || CUS(b);   // 나뭇잎은 뒤가 비쳐요
  const V = new Uint8Array(SX*SY*SZ);
  const idx = (x, y, z) => (y*SZ + z)*SX + x;
  const get = (x, y, z) => (x < 0 || z < 0 || x >= SX || z >= SZ || y < 0) ? B.CONC : y >= SY ? B.AIR : V[idx(x, y, z)];
  const solid = (x, y, z) => get(x, y, z) !== B.AIR;
  function put(x, y, z, t){ if (x >= 0 && z >= 0 && x < SX && z < SZ && y >= 0 && y < SY) V[idx(x, y, z)] = t; }
  function fill(x0, x1, y0, y1, z0, z1, t){ for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let y = y0; y <= y1; y++) for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) put(x, y, z, t); }
  const mx = x => SX - 1 - x, mz = z => SZ - 1 - z;
  /* 왼쪽(빨강)만 그리면 오른쪽(파랑)은 거울 → 두 팀 공평 · quad는 위아래(A↔C)도 거울 */
  function both(x0, x1, y0, y1, z0, z1, t){ fill(x0, x1, y0, y1, z0, z1, t); fill(mx(x0), mx(x1), y0, y1, z0, z1, t === B.RED ? B.BLUE : t); }
  function quad(x0, x1, y0, y1, z0, z1, t){ both(x0, x1, y0, y1, z0, z1, t); both(x0, x1, y0, y1, mz(z0), mz(z1), t); }
  const lane = (x0, z0, z1, t) => { fill(x0, mx(x0), 0, 0, z0, z1, t); fill(x0, mx(x0), 0, 0, mz(z0), mz(z1), t); };
  /* 🏠 기지 (모든 맵 같은 자리: 빨강 서쪽 · 파랑 동쪽 · 문 셋) */
  function base(floor, wall, deco){ both(1, 13, 0, 0, 1, SZ - 2, floor);
    both(15, 15, 1, 3, 1, SZ - 2, wall); both(15, 15, 1, 3, 6, 11, B.AIR); both(15, 15, 1, 3, 25, 32, B.AIR); both(15, 15, 1, 3, 46, 51, B.AIR);
    [[1, 5], [12, 24], [33, 45], [52, 56]].forEach(([a, b]) => both(15, 15, 3, 3, a, b, B.RED));
    both(13, 13, 1, 1, 17, 20, deco); both(13, 13, 1, 1, 37, 40, deco); both(3, 4, 1, 2, 2, 3, B.CRATE); both(3, 4, 1, 2, 54, 55, B.CRATE); both(2, 2, 1, 1, 10, 10, B.BARREL); both(2, 2, 1, 1, 47, 47, B.BARREL); }
  function border(m, top){ fill(0, SX - 1, 1, 4, 0, 0, m); fill(0, SX - 1, 1, 4, SZ - 1, SZ - 1, m); fill(0, 0, 1, 4, 0, SZ - 1, m); fill(SX - 1, SX - 1, 1, 4, 0, SZ - 1, m); if (top){ fill(0, SX - 1, 4, 4, 0, 0, top); fill(0, SX - 1, 4, 4, SZ - 1, SZ - 1, top); } }
  function tree(x, z, h = 3, leaf = B.LEAF){ both(x, x, 1, h, z, z, B.LOG); both(x - 1, x + 1, h + 1, h + 2, z - 1, z + 1, leaf); both(x, x, h + 3, h + 3, z, z, leaf); }
  /* 높은 곳 + 사방 계단 (가운데 B 고지에 써요) */
  function mesa(x0, x1, z0, z1, m, edge){ fill(x0, x1, 1, 2, z0, z1, m); if (edge){ fill(x0, x1, 2, 2, z0, z0, edge); fill(x0, x1, 2, 2, z1, z1, edge); fill(x0, x0, 2, 2, z0, z1, edge); fill(x1, x1, 2, 2, z0, z1, edge); }
    const cz = Math.floor((z0 + z1)/2), cx = Math.floor((x0 + x1)/2);
    fill(x0 - 2, x0 - 2, 1, 1, cz, cz + 1, m); fill(x0 - 1, x0 - 1, 1, 2, cz, cz + 1, m); fill(x1 + 2, x1 + 2, 1, 1, cz, cz + 1, m); fill(x1 + 1, x1 + 1, 1, 2, cz, cz + 1, m);
    fill(cx, cx + 1, 1, 1, z0 - 2, z0 - 2, m); fill(cx, cx + 1, 1, 2, z0 - 1, z0 - 1, m); fill(cx, cx + 1, 1, 1, z1 + 2, z1 + 2, m); fill(cx, cx + 1, 1, 2, z1 + 1, z1 + 1, m); }
  /* 🏢 2층 건물: 안쪽 계단으로 2층에 올라가 창문으로 내다봐요 (f = both · quad) */
  function house2(f, x0, x1, z0, z1, wall, slab){ const zm = Math.floor((z0 + z1)/2);
    f(x0, x1, 1, 6, z0, z1, wall); f(x0 + 1, x1 - 1, 1, 5, z0 + 1, z1 - 1, B.AIR); f(x0 + 1, x1 - 1, 3, 3, z0 + 1, z1 - 1, slab);
    f(x0 + 1, x0 + 1, 3, 3, z0 + 1, z0 + 2, B.AIR); f(x0 + 1, x0 + 1, 1, 1, z0 + 1, z0 + 1, slab); f(x0 + 1, x0 + 1, 1, 2, z0 + 2, z0 + 2, slab); f(x0 + 1, x0 + 1, 1, 3, z0 + 3, z0 + 3, slab);
    f(x1, x1, 1, 2, zm, zm + 1, B.AIR); f(x0, x0, 1, 2, z1 - 2, z1 - 1, B.AIR);   // 문 둘
    f(x0 + 3, x1 - 2, 2, 2, z0, z0, B.AIR); f(x0 + 3, x1 - 2, 2, 2, z1, z1, B.AIR);   // 1층 창
    f(x0 + 2, x1 - 1, 4, 4, z0, z0, B.AIR); f(x0 + 2, x1 - 1, 4, 4, z1, z1, B.AIR); f(x1, x1, 4, 4, z0 + 1, z1 - 1, B.AIR); f(x0, x0, 4, 4, z0 + 4, z1 - 1, B.AIR); }   // 2층 큰 창
  /* 🏠 단층집: 바깥 상자 계단으로 지붕에 올라가요 */
  function house1(f, x0, x1, z0, z1, wall){ f(x0, x1, 1, 3, z0, z1, wall); f(x0 + 1, x1 - 1, 1, 2, z0 + 1, z1 - 1, B.AIR);
    f(x0 + 2, x0 + 3, 1, 2, z1, z1, B.AIR); f(x1, x1, 2, 2, z0 + 2, z1 - 2, B.AIR); f(x0, x0, 2, 2, z0 + 2, z1 - 2, B.AIR);
    f(x1 + 1, x1 + 1, 1, 1, z0, z0, B.CRATE); f(x1 + 1, x1 + 1, 1, 2, z0 + 1, z0 + 1, B.CRATE); }
  /* 🗼 망루: 다리 넷 · 높은 발판 · 바깥 계단 */
  function tower(f, x, z, m, leg){ f(x, x, 1, 3, z, z, leg); f(x + 2, x + 2, 1, 3, z, z, leg); f(x, x, 1, 3, z + 2, z + 2, leg); f(x + 2, x + 2, 1, 3, z + 2, z + 2, leg);
    f(x, x + 2, 4, 4, z, z + 2, m); f(x, x + 2, 5, 5, z, z, m); f(x, x, 5, 5, z, z + 2, m); f(x + 2, x + 2, 5, 5, z, z + 2, m);
    f(x + 1, x + 1, 1, 3, z + 3, z + 3, m); f(x + 1, x + 1, 1, 2, z + 4, z + 4, m); f(x + 1, x + 1, 1, 1, z + 5, z + 5, m); }
  function car(f, x, z, c){ f(x, x + 3, 1, 1, z, z + 1, c); f(x + 1, x + 2, 2, 2, z, z + 1, B.METAL); }
  /* ---------- 🪖 군사 기지 ---------- */
  function buildBase(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.GRASS); lane(17, 4, 13, B.DIRT); fill(0, SX - 1, 0, 0, 27, 30, B.ROAD);
    border(B.CONC, B.HAZ); base(B.CONC, B.CONC, B.SAND);
    /* 🏢 긴 벙커 둘 (문 · 창 · 옥상: 바깥 상자 계단) */
    [[16, 21], [36, 41]].forEach(([z0, z1]) => { fill(20, mx(20), 1, 3, z0, z1, B.BRICK); fill(21, mx(21), 1, 3, z0 + 1, z1 - 1, B.AIR); fill(20, mx(20), 4, 4, z0, z1, B.CONC);
      both(24, 25, 1, 2, z0, z1, B.AIR); fill(40, 43, 1, 2, z0, z1, B.AIR); [30, 34].forEach(x => { both(x, x + 1, 2, 2, z0, z0, B.AIR); both(x, x + 1, 2, 2, z1, z1, B.AIR); }); });
    quad(22, 22, 1, 3, 22, 22, B.CRATE); quad(22, 22, 1, 2, 23, 23, B.CRATE); quad(22, 22, 1, 1, 24, 24, B.CRATE);   // 벙커 옥상 계단
    /* 🅱️ 가운데 고지 */
    mesa(37, 46, 24, 33, B.CONC, B.HAZ); quad(37, 38, 3, 3, 24, 24, B.SAND); quad(37, 37, 3, 3, 24, 25, B.SAND);
    /* 🅰️ · 🅲 점령지: 모래주머니 · 뒤쪽 2단 컨테이너 · 망루 */
    quad(39, 40, 1, 1, 5, 5, B.SAND); quad(36, 36, 1, 1, 7, 9, B.SAND); quad(39, 40, 1, 1, 12, 12, B.SAND);
    fill(35, 48, 1, 2, 1, 2, B.CONT); fill(37, 46, 3, 4, 1, 2, B.RUST); fill(35, 48, 1, 2, SZ - 3, SZ - 2, B.RUST); fill(37, 46, 3, 4, SZ - 3, SZ - 2, B.CONT);
    quad(33, 33, 1, 1, 2, 2, B.CRATE); quad(34, 34, 1, 2, 2, 2, B.CRATE); quad(36, 36, 3, 3, 1, 2, B.CRATE);
    tower(quad, 26, 1, B.PLANK, B.LOG);
    /* 📦 엄폐물 */
    quad(21, 22, 1, 2, 6, 7, B.CRATE); quad(20, 20, 1, 1, 7, 7, B.CRATE); quad(31, 31, 1, 1, 10, 11, B.BARREL); quad(27, 28, 1, 1, 12, 12, B.SAND);
    quad(27, 29, 1, 2, 23, 24, B.CONT); quad(32, 33, 1, 1, 24, 25, B.CRATE); quad(34, 34, 1, 1, 22, 22, B.BARREL); both(20, 20, 1, 1, 27, 28, B.SAND); both(24, 25, 1, 1, 30, 30, B.SAND);
    [[7, 12], [7, 45]].forEach(([x, z]) => tree(x, z)); }
  /* ---------- 🏜️ 사막 마을 ---------- */
  function buildDesert(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.DUNE); fill(0, SX - 1, 0, 0, 27, 30, B.DIRT); lane(18, 6, 10, B.DIRT);
    border(B.SANDST); base(B.PLANK, B.SANDST, B.BARREL);
    house2(quad, 19, 25, 13, 20, B.SANDST, B.PLANK); house1(quad, 29, 33, 14, 19, B.SANDST);
    /* 🌉 길 위 아치 (계단으로 올라가 위를 걸어요) */
    both(22, 23, 1, 3, 25, 25, B.SANDST); both(22, 23, 1, 3, 32, 32, B.SANDST); both(22, 23, 3, 3, 25, 32, B.SANDST); both(21, 21, 1, 2, 24, 24, B.CRATE); both(20, 20, 1, 1, 24, 24, B.CRATE);
    /* 🅱️ 2층 시장 광장 + 차양 */
    mesa(36, 47, 23, 34, B.SANDST, B.PLANK); quad(37, 37, 3, 4, 24, 24, B.LOG); quad(37, 39, 5, 5, 24, 25, B.PLANK); quad(36, 36, 3, 3, 27, 27, B.CRATE);
    /* 🅰️ · 🅲 시장 골목 */
    quad(38, 39, 1, 1, 5, 5, B.SANDST); quad(36, 36, 1, 1, 7, 9, B.SANDST); quad(38, 39, 1, 1, 12, 12, B.SANDST); quad(33, 34, 1, 2, 4, 5, B.CRATE); quad(35, 35, 1, 1, 11, 11, B.BARREL);
    quad(30, 30, 1, 2, 2, 2, B.LOG); quad(30, 33, 3, 3, 2, 3, B.PLANK);   // 노점 차양
    [[7, 8], [7, 49], [17, 24], [17, 33], [27, 11], [27, 46]].forEach(([x, z]) => tree(x, z, 4)); }
  /* ---------- ❄️ 설원 요새 ---------- */
  function buildSnow(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.SNOW); lane(27, 3, 14, B.ICE);
    border(B.CONC, B.SNOW); base(B.PLANK, B.CONC, B.SNOW);
    /* 🏰 가운데 요새: 성벽 고리(위를 걸어요) · 문 넷 · 네 귀퉁이 망루 · 안쪽 2층 막사 */
    fill(30, 53, 1, 3, 19, 38, B.CONC); fill(31, 52, 1, 3, 20, 37, B.AIR); fill(30, 53, 3, 3, 19, 19, B.SNOW); fill(30, 53, 3, 3, 38, 38, B.SNOW);
    fill(30, 30, 1, 2, 27, 30, B.AIR); fill(53, 53, 1, 2, 27, 30, B.AIR); fill(40, 43, 1, 2, 19, 19, B.AIR); fill(40, 43, 1, 2, 38, 38, B.AIR);
    [[30, 19], [30, 37], [52, 19], [52, 37]].forEach(([x, z]) => { fill(x, x + 1, 1, 3, z, z + 1, B.CONC); fill(x, x + 1, 4, 4, z, z + 1, B.SNOW); });
    quad(27, 27, 1, 1, 19, 19, B.CONC); quad(28, 28, 1, 2, 19, 19, B.CONC); quad(29, 29, 1, 3, 19, 19, B.CONC);
    house2(quad, 32, 37, 21, 26, B.CONC, B.PLANK); quad(39, 40, 1, 1, 23, 23, B.CRATE);
    /* 🅰️ · 🅲 얼음 호수 · 눈 더미 · 오두막 */
    quad(38, 39, 1, 1, 5, 5, B.SNOW); quad(36, 36, 1, 1, 7, 9, B.SNOW); quad(38, 39, 1, 1, 12, 12, B.SNOW); quad(32, 33, 1, 2, 4, 5, B.CRATE);
    house1(quad, 19, 24, 9, 14, B.PLANK);
    quad(18, 23, 1, 1, 22, 22, B.SNOW); quad(24, 24, 1, 1, 22, 24, B.SNOW);   // 눈 참호
    [[7, 8], [7, 49], [19, 4], [17, 18], [25, 26], [21, 31]].forEach(([x, z]) => tree(x, z, 3, B.PINE)); }
  /* ---------- 🌴 정글 유적 ---------- */
  function buildJungle(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.GRASS); lane(16, 6, 10, B.DIRT); fill(0, SX - 1, 0, 0, 27, 30, B.DIRT);
    border(B.MOSS); base(B.PLANK, B.MOSS, B.LEAF);
    /* 🅱️ 4층 계단 피라미드 (꼭대기에서 점령!) */
    fill(31, 52, 1, 1, 18, 39, B.MOSS); fill(33, 50, 2, 2, 20, 37, B.MOSS); fill(35, 48, 3, 3, 22, 35, B.MOSS); fill(37, 46, 4, 4, 24, 33, B.MOSS); quad(37, 37, 5, 6, 24, 24, B.MOSS);
    /* 🌳 나무 위 집 둘 + 흔들 다리 */
    [[18, 12], [26, 12]].forEach(([x, z]) => { quad(x + 2, x + 2, 1, 3, z, z, B.LOG); quad(x, x + 4, 4, 4, z - 2, z + 2, B.PLANK); quad(x, x + 4, 7, 8, z - 2, z + 2, B.LEAF); });
    quad(23, 25, 4, 4, 12, 12, B.PLANK); quad(20, 20, 1, 3, 15, 15, B.PLANK); quad(20, 20, 1, 2, 16, 16, B.PLANK); quad(20, 20, 1, 1, 17, 17, B.PLANK);
    /* 수풀 벽 (군데군데 뚫림) */
    quad(17, 29, 1, 2, 23, 24, B.LEAF); quad(20, 21, 1, 2, 23, 24, B.AIR); quad(26, 27, 1, 2, 23, 24, B.AIR);
    /* 🅰️ · 🅲 무너진 신전 */
    quad(38, 38, 1, 3, 5, 5, B.MOSS); quad(36, 36, 1, 2, 9, 9, B.MOSS); quad(39, 40, 1, 1, 12, 12, B.MOSS);
    quad(32, 32, 1, 3, 2, 2, B.MOSS); quad(32, 32, 1, 3, 6, 6, B.MOSS); quad(32, 34, 4, 4, 2, 6, B.MOSS); quad(16, 17, 1, 2, 15, 16, B.CRATE);
    [[7, 8], [7, 49], [13, 20], [13, 37]].forEach(([x, z]) => tree(x, z, 4)); }
  /* ---------- 🏙️ 블록 시가지 ---------- */
  function buildCity(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.CONC); fill(0, SX - 1, 0, 0, 26, 31, B.ROAD); lane(16, 6, 10, B.ROAD); both(30, 32, 0, 0, 1, SZ - 2, B.ROAD);
    border(B.BRICK, B.CONC); base(B.CONC, B.BRICK, B.BARREL);
    /* 🏢 2층 건물 넷 + 큰길 위 공중 다리 (2층끼리 이어져요) */
    house2(quad, 18, 27, 13, 21, B.BRICK, B.PLANK); both(22, 23, 3, 3, 21, 36, B.PLANK); both(22, 23, 4, 5, 21, 21, B.AIR); both(22, 23, 4, 5, 36, 36, B.AIR);
    house1(quad, 34, 38, 13, 18, B.BRICK);
    /* 🅱️ 가운데 광장 (한 칸 높아요) · 화단 */
    fill(36, 47, 1, 1, 23, 34, B.CONC); quad(36, 37, 2, 2, 23, 23, B.LEAF); quad(36, 36, 2, 2, 23, 24, B.LEAF); quad(39, 39, 2, 3, 23, 23, B.METAL);
    /* 🅰️ · 🅲 교차로: 세워 둔 차 · 버스 정류장 · 가로등 */
    car(quad, 35, 4, B.RUST); car(quad, 24, 7, B.CONT); car(quad, 27, 27, B.RUST);
    quad(37, 37, 1, 2, 12, 12, B.METAL); quad(37, 40, 3, 3, 11, 12, B.METAL); quad(28, 28, 1, 3, 12, 12, B.METAL); quad(33, 33, 1, 1, 9, 10, B.CRATE);
    [[28, 23], [28, 34], [8, 9], [8, 48]].forEach(([x, z]) => tree(x, z, 3)); }

  /* ======================= 🪜 사다리 (2026.12.09) =======================
     사다리 칸(빈칸) 옆에 벽이 있어요. 사다리 칸 안에서 벽 쪽으로 가면 올라가고, 반대로 가거나 앉으면 내려가고, 가만히 있으면 매달려요.
     꼭대기에 닿으면 저절로 벽 위로 올라서요. 🤖도 길찾기에서 사다리를 써요(꼭대기가 꽉 찬 블록일 때). */
  const LAD = [], LADM = new Map(), CLIMB = 3.4;
  function lad(m, x, z, top, dx, dz){ const add = (x_, z_, dx_, dz_) => LAD.push({x: x_, z: z_, top, dx: dx_, dz: dz_, y0: 1});
    add(x, z, dx, dz); if (m === "b" || m === "q") add(mx(x), z, -dx, dz); if (m === "q"){ add(x, mz(z), dx, -dz); add(mx(x), mz(z), -dx, -dz); } }
  function ladFix(){ LADM.clear(); for (const L of LAD){ let y = L.top - 1; while (y > 0 && !solid(L.x, y, L.z)) y--; L.y0 = y + 1; LADM.set(L.z*SX + L.x, L); } }
  const ladAt = a => { const L = LADM.get(Math.floor(a.z)*SX + Math.floor(a.x)); return L && a.y >= L.y0 - .1 && a.y < L.top + .05 ? L : null; };
  /* 높이를 정할 수 있는 도우미 */
  function hut(f, x0, x1, z0, z1, y, wall, roof){ f(x0, x1, y, y + 2, z0, z1, wall); f(x0 + 1, x1 - 1, y, y + 1, z0 + 1, z1 - 1, B.AIR); f(x0 + 1, x0 + 2, y, y + 1, z1, z1, B.AIR); f(x1, x1, y + 1, y + 1, z0 + 1, z1 - 1, B.AIR); if (roof) f(x0, x1, y + 3, y + 3, z0, z1, roof); }
  function treeY(x, z, y, h = 3, leaf = B.LEAF){ both(x, x, y, y + h - 1, z, z, B.LOG); both(x - 1, x + 1, y + h, y + h + 1, z - 1, z + 1, leaf); both(x, x, y + h + 2, y + h + 2, z, z, leaf); }
  /* ---------- 🏭 공장 지대 ---------- */
  function buildFactory(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.CONC); fill(0, SX - 1, 0, 0, 27, 30, B.ROAD); lane(17, 4, 13, B.ROAD);
    border(B.BRICK, B.HAZ); base(B.CONC, B.METAL, B.BARREL);
    mesa(36, 47, 24, 33, B.METAL, B.HAZ); fill(38, 45, 3, 3, 26, 31, B.RUST); lad("q", 35, 25, 3, 1, 0);   // 🔥 가운데 용광로 2단
    quad(22, 24, 1, 5, 8, 10, B.METAL); lad("q", 25, 9, 6, -1, 0);                                             // 🛢️ 높은 탱크 (사다리로만)
    house2(quad, 27, 33, 15, 21, B.BRICK, B.PLANK);                                                            // 🏭 2층 창고
    quad(34, 38, 1, 2, 2, 3, B.CONT); quad(35, 37, 3, 4, 2, 3, B.RUST); lad("q", 36, 4, 5, 0, -1);             // 📦 컨테이너 2단
    quad(29, 30, 1, 1, 10, 11, B.CRATE); quad(30, 30, 2, 2, 10, 10, B.CRATE); quad(19, 20, 1, 2, 24, 25, B.BARREL); both(26, 26, 1, 1, 26, 31, B.HAZ);
    quad(18, 18, 1, 1, 15, 16, B.BARREL); quad(35, 35, 1, 1, 12, 12, B.CRATE); }
  /* ---------- ⚓ 항구 ---------- */
  function buildPort(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.CONC); fill(0, SX - 1, 0, 0, 26, 31, B.PLANK); lane(17, 4, 13, B.ROAD);
    border(B.METAL, B.HAZ); base(B.CONC, B.CONT, B.BARREL);
    mesa(38, 45, 25, 32, B.CONT, null); fill(40, 43, 3, 3, 27, 30, B.RUST);                                    // 📦 가운데 컨테이너 산
    quad(20, 23, 1, 2, 6, 7, B.CONT); quad(20, 23, 3, 4, 6, 7, B.RUST); lad("q", 21, 8, 5, 0, -1);
    quad(26, 27, 1, 2, 14, 19, B.RUST); lad("q", 28, 16, 3, -1, 0);
    quad(30, 34, 1, 2, 19, 20, B.CONT); quad(31, 33, 3, 4, 19, 20, B.CONT); lad("q", 32, 21, 5, 0, -1);
    tower(quad, 24, 22, B.METAL, B.METAL);                                                                      // 🏗️ 크레인 망루
    quad(35, 35, 1, 1, 10, 10, B.BARREL); quad(18, 18, 1, 1, 15, 16, B.BARREL); quad(33, 34, 1, 1, 5, 5, B.CRATE); quad(29, 29, 1, 1, 10, 11, B.CRATE); }
  /* ---------- 🏰 성채 ---------- */
  function buildCastle(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.GRASS); fill(0, SX - 1, 0, 0, 27, 30, B.DIRT); lane(16, 6, 10, B.DIRT);
    border(B.BRICK, B.BRICK); base(B.PLANK, B.BRICK, B.CRATE);
    fill(28, mx(28), 1, 3, 15, 42, B.BRICK); fill(30, mx(30), 1, 3, 17, 40, B.AIR);                           // 🧱 두 칸 두께 성벽 (위를 걸어요)
    both(28, 29, 1, 2, 26, 31, B.AIR); fill(39, 44, 1, 2, 15, 16, B.AIR); fill(39, 44, 1, 2, 41, 42, B.AIR);   // 문 넷
    quad(27, 30, 1, 5, 14, 18, B.BRICK); lad("q", 30, 19, 6, 0, -1);                                            // 🗼 모서리 탑
    lad("q", 30, 23, 4, -1, 0); lad("q", 27, 22, 4, 1, 0); lad("q", 36, 17, 4, 0, -1); lad("q", 36, 14, 4, 0, 1);   // 성벽 안팎 사다리
    house1(quad, 32, 36, 19, 23, B.BRICK); fill(40, 43, 1, 1, 27, 30, B.CONC); fill(41, 42, 1, 1, 28, 29, B.AIR);   // 안뜰 우물
    quad(36, 37, 1, 1, 6, 7, B.CRATE); quad(38, 39, 1, 1, 11, 11, B.LOG); quad(22, 23, 1, 1, 21, 22, B.CRATE);
    [[20, 6], [22, 50], [24, 12]].forEach(([x, z]) => tree(x, z)); }
  /* ---------- 🌋 화산 섬 ---------- */
  function buildVolcano(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.DIRT); fill(0, SX - 1, 0, 0, 1, 12, B.GRASS); fill(0, SX - 1, 0, 0, 45, 56, B.GRASS);
    border(B.CONC); base(B.CONC, B.CONC, B.BARREL);
    fill(26, mx(26), 1, 1, 15, 42, B.MOSS); fill(29, mx(29), 2, 3, 18, 39, B.CONC); fill(33, mx(33), 4, 4, 21, 36, B.RUST); fill(37, mx(37), 5, 5, 24, 33, B.BRICK);   // 계단식 화산
    fill(40, 43, 5, 5, 27, 30, B.AIR);                                                                          // 분화구
    both(28, 28, 2, 2, 27, 30, B.CONC); fill(39, 44, 2, 2, 17, 17, B.CONC); fill(39, 44, 2, 2, 40, 40, B.CONC);   // 비탈 계단
    lad("q", 32, 17, 4, 0, 1); lad("q", 28, 21, 4, 1, 0);                                                       // 절벽 사다리
    quad(20, 21, 1, 2, 8, 9, B.CONC); quad(23, 23, 1, 1, 20, 21, B.CONC); quad(33, 34, 1, 1, 4, 5, B.CONC); quad(36, 36, 1, 2, 11, 11, B.CONC);
    [[18, 12], [24, 4]].forEach(([x, z]) => tree(x, z, 4)); }
  /* ---------- 🏫 학교 운동장 ---------- */
  function buildSchool(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.GRASS); fill(22, mx(22), 0, 0, 14, 43, B.DIRT); lane(16, 6, 10, B.ROAD);
    border(B.BRICK, B.CONC); base(B.CONC, B.BRICK, B.LEAF);
    house2(quad, 18, 26, 3, 10, B.BRICK, B.PLANK); lad("q", 27, 5, 7, -1, 0);                                   // 🏫 2층 교실 (사다리로 옥상 벽)
    fill(38, 45, 3, 3, 25, 32, B.PLANK); quad(38, 38, 1, 2, 25, 25, B.LOG); lad("q", 39, 24, 4, 0, 1);         // 🛝 정글짐
    both(34, 35, 1, 1, 28, 29, B.PLANK); both(36, 37, 1, 2, 28, 29, B.PLANK);                                   // 미끄럼틀 계단
    quad(30, 31, 1, 1, 20, 21, B.LEAF); quad(33, 34, 1, 1, 14, 14, B.PLANK); quad(28, 28, 1, 2, 24, 25, B.METAL); quad(36, 36, 1, 1, 18, 19, B.CRATE);
    [[20, 20], [30, 12], [20, 26]].forEach(([x, z]) => tree(x, z)); }
  /* ---------- 🛸 우주 기지 ---------- */
  function buildSpace(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.METAL); fill(0, SX - 1, 0, 0, 27, 30, B.CONC); lane(17, 4, 13, B.CONC);
    border(B.METAL, B.HAZ); base(B.METAL, B.CONC, B.HAZ);
    mesa(36, 47, 23, 34, B.CONC, B.HAZ);                                                                        // 🛸 착륙장
    quad(24, 26, 1, 4, 12, 14, B.METAL); lad("q", 27, 13, 5, -1, 0);                                            // 🗼 기둥 플랫폼
    quad(30, 32, 1, 3, 20, 21, B.CONC); lad("q", 31, 22, 4, 0, -1);
    house1(quad, 18, 23, 19, 24, B.CONC); quad(35, 35, 1, 5, 4, 4, B.METAL); quad(28, 29, 1, 1, 6, 7, B.CRATE); quad(34, 35, 1, 2, 11, 11, B.CONT); quad(20, 20, 1, 2, 9, 9, B.METAL); }
  /* ---------- 🏜️ 붉은 협곡 ---------- */
  function buildCanyon(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.DUNE); fill(0, SX - 1, 0, 0, 26, 31, B.DIRT); lane(16, 6, 10, B.DIRT);
    border(B.SANDST); base(B.PLANK, B.SANDST, B.BARREL);
    both(23, 28, 1, 3, 3, 54, B.SANDST); both(23, 28, 1, 3, 13, 16, B.AIR); both(23, 28, 1, 3, 26, 31, B.AIR); both(23, 28, 1, 3, 41, 44, B.AIR);   // 양쪽 절벽
    quad(20, 20, 1, 1, 20, 22, B.SANDST); quad(21, 21, 1, 2, 20, 22, B.SANDST); quad(22, 22, 1, 3, 20, 22, B.SANDST);   // 비탈길
    lad("q", 29, 8, 4, -1, 0); lad("q", 22, 9, 4, 1, 0); lad("q", 29, 21, 4, -1, 0);                           // 절벽 사다리
    quad(36, 37, 1, 2, 20, 21, B.SANDST); quad(39, 39, 1, 1, 24, 24, B.SANDST); quad(33, 34, 1, 1, 4, 5, B.SANDST); quad(31, 31, 1, 2, 11, 12, B.SANDST); }
  /* ---------- 🌉 강 마을 ---------- */
  function buildRiver(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.GRASS); fill(36, mx(36), 0, 0, 1, SZ - 2, B.ICE); lane(16, 6, 10, B.DIRT);
    border(B.PLANK, B.LOG); base(B.PLANK, B.LOG, B.LEAF);
    mesa(36, 47, 25, 32, B.PLANK, B.LOG);                                                                       // 🌉 가운데 큰 다리
    fill(34, mx(34), 1, 1, 16, 17, B.PLANK); fill(34, mx(34), 1, 1, 40, 41, B.PLANK);                           // 작은 다리 둘
    tower(quad, 22, 18, B.PLANK, B.LOG); house1(quad, 19, 24, 5, 10, B.PLANK);
    quad(26, 28, 1, 4, 22, 24, B.BRICK); lad("q", 29, 23, 5, -1, 0);                                            // 🌾 풍차 방앗간
    quad(38, 39, 1, 1, 20, 22, B.PLANK); [[18, 26], [30, 10], [31, 20]].forEach(([x, z]) => tree(x, z)); }
  /* ---------- 🎡 놀이공원 ---------- */
  function buildPark(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.ROAD); fill(0, SX - 1, 0, 0, 26, 31, B.SAND); lane(17, 4, 13, B.CONC);
    border(B.BRICK, B.HAZ); base(B.CONC, B.BRICK, B.LEAF);
    fill(37, 46, 1, 1, 24, 33, B.PLANK); fill(41, 42, 2, 5, 28, 29, B.METAL); fill(38, 45, 6, 6, 25, 32, B.HAZ);   // 🎠 회전목마
    quad(22, 24, 1, 6, 10, 12, B.METAL); lad("q", 25, 11, 7, -1, 0);                                            // 🎡 관람차 탑
    both(27, 28, 4, 4, 13, 44, B.PLANK); both(27, 27, 1, 3, 20, 20, B.LOG); both(27, 27, 1, 3, 37, 37, B.LOG); lad("q", 29, 16, 5, -1, 0);   // 🎢 공중 코스터 길
    house1(quad, 31, 35, 14, 19, B.SANDST); quad(19, 20, 1, 2, 20, 21, B.CONT); quad(33, 33, 1, 1, 6, 7, B.BARREL); quad(36, 36, 1, 1, 11, 11, B.CRATE);
    [[20, 4], [32, 23]].forEach(([x, z]) => tree(x, z)); }
  /* ---------- ⛰️ 산골 마을 ---------- */
  function buildHills(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.GRASS); lane(16, 6, 10, B.DIRT);
    border(B.LOG, B.PLANK); base(B.PLANK, B.LOG, B.LEAF);
    fill(20, mx(20), 1, 1, 1, SZ - 2, B.GRASS); fill(26, mx(26), 2, 2, 1, SZ - 2, B.GRASS); fill(32, mx(32), 3, 3, 1, SZ - 2, B.GRASS); fill(38, mx(38), 4, 4, 1, SZ - 2, B.GRASS);   // 계단 논밭
    fill(39, 44, 5, 5, 26, 31, B.PLANK);                                                                         // ⛩️ 꼭대기 정자 마당
    hut(quad, 27, 31, 7, 11, 3, B.PLANK, B.LOG); hut(quad, 21, 24, 18, 22, 2, B.LOG, B.PLANK);
    quad(33, 34, 4, 6, 16, 17, B.LOG); lad("q", 35, 16, 7, -1, 0);                                               // 🗼 망루
    quad(29, 29, 3, 3, 20, 21, B.CRATE); quad(35, 36, 4, 4, 24, 24, B.CRATE); quad(23, 23, 2, 2, 12, 12, B.BARREL);
    [[22, 4, 2], [34, 10, 4], [28, 25, 3]].forEach(([x, z, y]) => treeY(x, z, y)); }
  /* ======================= 🏙️ 여러 층 빌딩 (2026.12.11 시가지전) =======================
     층마다 3칸(방 2칸 + 바닥 1칸) · 안쪽 계단이 층마다 반대편으로 꺾여 올라가요 · 맨 위는 옥상(낮은 난간 뒤에 숨을 수 있어요)
     o.win 창문(기본) · o.balc 발코니(z1 쪽) · o.pil 1층이 기둥만 있는 열린 공간 */
  function house3(f, x0, x1, z0, z1, wall, slab, F = 3, o = {}){ const top = 3*F, zm = Math.floor((z0 + z1)/2), xm = Math.floor((x0 + x1)/2);
    f(x0, x1, 1, top, z0, z1, wall); f(x0 + 1, x1 - 1, 1, top - 1, z0 + 1, z1 - 1, B.AIR);
    for (let i = 1; i < F; i++) f(x0 + 1, x1 - 1, 3*i, 3*i, z0 + 1, z1 - 1, slab);
    f(x0, x1, top + 1, top + 1, z0, z0, wall); f(x0, x1, top + 1, top + 1, z1, z1, wall); f(x0, x0, top + 1, top + 1, z0, z1, wall); f(x1, x1, top + 1, top + 1, z0, z1, wall);   // 옥상 난간
    if (o.win !== false) for (let i = 0; i < F; i++){ const y = 2 + 3*i;   // 🪟 층마다 창문
      for (let x = x0 + 2; x <= x1 - 3; x += 3){ f(x, x + 1, y, y, z0, z0, B.AIR); f(x, x + 1, y, y, z1, z1, B.AIR); }
      for (let z = z0 + 2; z <= z1 - 3; z += 3){ f(x0, x0, y, y, z, z + 1, B.AIR); f(x1, x1, y, y, z, z + 1, B.AIR); } }
    f(x1, x1, 1, 2, zm, zm + 1, B.AIR); f(x0, x0, 1, 2, zm, zm + 1, B.AIR); f(xm, xm + 1, 1, 2, z0, z0, B.AIR); f(xm, xm + 1, 1, 2, z1, z1, B.AIR);   // 🚪 문 넷
    if (o.pil){ f(x0, x1, 1, 2, z0, z1, B.AIR); [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [xm, z0], [xm, z1], [x0, zm], [x1, zm]].forEach(([x, z]) => f(x, x, 1, 2, z, z, wall)); }   // 🏛️ 1층 기둥
    for (let i = 0; i < F; i++){ const yb = 1 + 3*i, west = i % 2 === 0, za = west ? z0 + 1 : z1 - 2, zb = za + 1;   // 🪜 계단 (층마다 반대편)
      /* 방 쪽(x0+4)에서 벽 쪽으로 한 칸씩 올라가요 · 올라가는 동안 머리가 닿지 않게 위층 바닥을 3칸 뚫어요 */
      if (west){ f(x0 + 3, x0 + 3, yb, yb, za, zb, slab); f(x0 + 2, x0 + 2, yb, yb + 1, za, zb, slab); f(x0 + 1, x0 + 1, yb, yb + 2, za, zb, slab); f(x0 + 2, x0 + 4, yb + 2, yb + 2, za, zb, B.AIR); }
      else { f(x1 - 3, x1 - 3, yb, yb, za, zb, slab); f(x1 - 2, x1 - 2, yb, yb + 1, za, zb, slab); f(x1 - 1, x1 - 1, yb, yb + 2, za, zb, slab); f(x1 - 4, x1 - 2, yb + 2, yb + 2, za, zb, B.AIR); } }
    if (o.balc) for (let i = 1; i < F; i++){ const y = 3*i;   // 🌇 발코니 + 난간 + 나가는 문
      f(x0 + 1, x1 - 1, y, y, z1 + 1, z1 + 2, slab); f(x0 + 1, x1 - 1, y + 1, y + 1, z1 + 2, z1 + 2, B.METAL); f(x0 + 1, x0 + 1, y + 1, y + 1, z1 + 1, z1 + 2, B.METAL); f(x1 - 1, x1 - 1, y + 1, y + 1, z1 + 1, z1 + 2, B.METAL);
      f(x0 + 4, x0 + 5, y + 1, y + 2, z1, z1, B.AIR); f(x1 - 5, x1 - 4, y + 1, y + 2, z1, z1, B.AIR); } }
  /* 🌉 공중 다리 (양쪽 빌딩 사이 · 난간 · 빌딩 벽에 문) */
  function skyBridge(x0, x1, z0, z1, y, m){ fill(x0, x1, y, y, z0, z1, m); fill(x0, x1, y + 1, y + 1, z0, z0, B.METAL); fill(x0, x1, y + 1, y + 1, z1, z1, B.METAL); fill(x0 - 1, x1 + 1, y + 1, y + 2, z0 + 1, z1 - 1, B.AIR); }
  /* ---------- 🌆 도심 빌딩가 (3층 빌딩 · 공중 다리 · 옥상) ---------- */
  function buildDowntown(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.CONC); fill(0, SX - 1, 0, 0, 26, 31, B.ROAD); lane(16, 13, 16, B.ROAD); both(29, 30, 0, 0, 1, SZ - 2, B.ROAD);
    border(B.BRICK, B.CONC); base(B.CONC, B.BRICK, B.BARREL);
    house3(quad, 18, 27, 2, 11, B.BRICK, B.PLANK, 3);                                                          // 🏢 3층 빌딩 넷
    skyBridge(28, mx(28), 3, 6, 6, B.PLANK); skyBridge(28, mx(28), mz(6), mz(3), 6, B.PLANK);                  // 🌉 3층끼리 잇는 공중 다리 (A·C 점령지 위)
    house3(quad, 31, 37, 17, 23, B.CONC, B.PLANK, 2);                                                          // 🏬 2층 상가 넷
    quad(37, 37, 7, 7, 19, 19, B.AIR); lad("q", 38, 19, 7, -1, 0);                                             // 상가 옥상 사다리
    fill(39, 44, 1, 1, 26, 31, B.CONC); fill(40, 43, 1, 1, 27, 30, B.ICE); both(37, 37, 1, 2, 28, 29, B.CONC);  // ⛲ 가운데 분수 광장 (가운데는 비워서 점령하러 올라설 수 있게)
    car(quad, 32, 5, B.RUST); car(quad, 21, 14, B.CONT); car(both, 33, 27, B.RUST); quad(36, 37, 1, 1, 12, 12, B.CONC); quad(39, 39, 1, 1, 14, 16, B.SAND); both(25, 26, 1, 1, 24, 24, B.SAND);
    quad(28, 28, 1, 2, 13, 13, B.METAL); quad(17, 17, 1, 1, 19, 20, B.CRATE); both(20, 20, 1, 2, 28, 29, B.CONT); }
  /* ---------- 🏚️ 폐허 도시 (무너진 빌딩 · 잔해 언덕으로 2층 구멍 들어가기) ---------- */
  function buildRuins(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.DIRT); fill(0, SX - 1, 0, 0, 26, 31, B.ROAD); lane(16, 6, 10, B.DIRT);
    border(B.CONC, B.BRICK); base(B.CONC, B.CONC, B.CRATE);
    house3(quad, 19, 28, 3, 12, B.BRICK, B.PLANK, 3);
    quad(23, 28, 9, 10, 3, 12, B.AIR); quad(28, 28, 4, 8, 6, 9, B.AIR); quad(22, 25, 1, 2, 3, 3, B.AIR); quad(25, 27, 6, 6, 9, 11, B.AIR); quad(19, 19, 5, 7, 6, 8, B.AIR);   // 💥 무너진 지붕·벽·바닥
    quad(29, 31, 1, 1, 6, 9, B.CONC); quad(29, 30, 2, 2, 6, 9, B.CONC); quad(29, 29, 3, 3, 6, 9, B.CONC);       // 🪨 잔해 언덕 → 2층 구멍
    house3(both, 30, 36, 21, 36, B.CONC, B.PLANK, 2); both(33, 36, 6, 7, 21, 27, B.AIR); both(36, 36, 1, 5, 30, 33, B.AIR); both(30, 30, 4, 5, 23, 25, B.AIR);   // 반쯤 무너진 2층 건물
    mesa(39, 44, 26, 31, B.CONC, B.BRICK);                                                                      // 🅱️ 가운데 잔해 더미 (위에서 점령)
    car(quad, 33, 4, B.RUST); car(quad, 24, 15, B.RUST); fill(37, 46, 1, 2, 16, 17, B.RUST); fill(38, 45, 3, 3, 16, 17, B.METAL); fill(37, 46, 1, 2, mz(17), mz(16), B.RUST);   // 🚌 불탄 버스
    quad(35, 36, 1, 1, 10, 10, B.SAND); quad(17, 18, 1, 1, 18, 19, B.CRATE); quad(26, 26, 1, 2, 18, 18, B.CONC); quad(27, 27, 1, 1, 19, 20, B.CONC); both(23, 24, 1, 1, 27, 27, B.SAND); }
  /* ---------- 🏢 아파트 단지 (3층 아파트 · 발코니 · 기둥 아래 빈터 · 가운데 공중 다리) ---------- */
  function buildApart(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.GRASS); fill(0, SX - 1, 0, 0, 26, 31, B.ROAD); lane(16, 13, 15, B.ROAD); both(16, 17, 0, 0, 1, SZ - 2, B.ROAD);
    border(B.CONC, B.CONC); base(B.CONC, B.CONC, B.LEAF);
    house3(quad, 19, 32, 2, 8, B.CONC, B.PLANK, 3, {balc: 1});                                                  // 🏢 긴 3층 아파트 넷 (발코니가 길 쪽)
    house3(both, 32, 38, 19, 38, B.BRICK, B.PLANK, 3, {pil: 1});                                                // 🏛️ 가운데 3층 동 (1층은 기둥만)
    skyBridge(39, mx(39), 27, 30, 6, B.PLANK);                                                                  // 🌉 3층 공중 다리 (B 점령지 위)
    fill(40, 43, 1, 1, 23, 24, B.PLANK); fill(41, 42, 2, 2, 23, 23, B.PLANK); quad(39, 40, 1, 1, 33, 34, B.SAND); // 🛝 놀이터
    car(quad, 34, 13, B.CONT); car(quad, 22, 13, B.RUST); quad(28, 29, 1, 1, 14, 14, B.LEAF); quad(37, 37, 1, 2, 6, 7, B.CRATE); quad(35, 36, 1, 1, 10, 10, B.BARREL);
    [[22, 21], [26, 23], [18, 34]].forEach(([x, z]) => tree(x, z)); }
  /* ======================= 🏙️ 높은 건물 맵 6곳 (2026.12.11 효석쌤 요청: 3층 넘는 건물 · 숨을 곳 · 건물 안 점령지) =======================
     층마다 3칸 · 4층 건물은 옥상까지 다섯 높이 · 🤖는 1층·계단 언덕·사다리로 다니고, 위층·옥상은 아이들이 숨어서 노리는 자리예요 */
  /* 🏢 가운데 건물: 빨강·파랑 똑같이(가운데 줄 기준 거울) · 양쪽 계단 · o.zs 위(A)·아래(C) 한 쌍 · o.atr 가운데 뚫린 홀 · o.shelf 선반(1=낮은 1칸 · 2=2칸 진열대) · o.part 방 칸막이 */
  function cHall(x0, z0, z1, F, wall, slab, o = {}){ const x1 = mx(x0), top = 3*F, zm = Math.floor((z0 + z1)/2), A_ = B.AIR;
    const f = o.zs ? (a, b, c, d, e, g, t) => { fill(a, b, c, d, e, g, t); fill(a, b, c, d, mz(e), mz(g), t); } : fill, fb = (a, b, c, d, e, g, t) => { f(a, b, c, d, e, g, t); f(mx(b), mx(a), c, d, e, g, t); };
    f(x0, x1, 1, top, z0, z1, wall); f(x0 + 1, x1 - 1, 1, top - 1, z0 + 1, z1 - 1, A_); f(x0 + 1, x1 - 1, 0, 0, z0 + 1, z1 - 1, slab);   // 1층 바닥도 마루
    for (let i = 1; i < F; i++) f(x0 + 1, x1 - 1, 3*i, 3*i, z0 + 1, z1 - 1, slab);
    f(x0, x1, top + 1, top + 1, z0, z0, wall); f(x0, x1, top + 1, top + 1, z1, z1, wall); f(x0, x0, top + 1, top + 1, z0, z1, wall); f(x1, x1, top + 1, top + 1, z0, z1, wall);   // 옥상 난간
    for (let i = 0; i < F; i++){ const y = 2 + 3*i;   // 🪟 창문
      for (let x = x0 + 2; x + 1 <= CX - 2; x += 3){ fb(x, x + 1, y, y, z0, z0, A_); fb(x, x + 1, y, y, z1, z1, A_); }
      for (let z = z0 + 2; z <= z1 - 3; z += 3) fb(x0, x0, y, y, z, z + 1, A_); }
    fb(x0, x0, 1, 2, zm, zm + 1, A_); f(CX - 1, CX, 1, 2, z0, z0, A_); f(CX - 1, CX, 1, 2, z1, z1, A_);   // 🚪 문 넷
    if (o.part) for (let i = 0; i < F; i++){ const yb = 1 + 3*i; o.part.forEach(px => { fb(px, px, yb, yb + 1, z0 + 3, z1 - 3, wall); fb(px, px, yb, yb + 1, zm, zm + 1, A_); fb(px, px, yb, yb + 1, z0 + 4, z0 + 4, A_); }); }   // 🚪 방 칸막이 (문 둘)
    if (o.shelf) for (let i = 0; i < F; i++){ const yb = 1 + 3*i, h = o.shelf === 2 ? 1 : 0, m = o.sm || B.CRATE;
      for (let x = x0 + 5; x + 1 <= CX - 3; x += 4){ fb(x, x + 1, yb, yb + h, z0 + 3, z0 + 3, m); fb(x, x + 1, yb, yb + h, z1 - 3, z1 - 3, m); } }
    if (o.atr) for (let i = 1; i < F; i++){ const y = 3*i;   // 🕳️ 가운데 뚫린 홀 + 난간
      f(x0 + 5, x1 - 5, y, y, zm - 1, zm + 2, A_); f(x0 + 4, x1 - 4, y + 1, y + 1, zm - 2, zm - 2, B.METAL); f(x0 + 4, x1 - 4, y + 1, y + 1, zm + 3, zm + 3, B.METAL); fb(x0 + 4, x0 + 4, y + 1, y + 1, zm - 2, zm + 3, B.METAL); }
    for (let i = 0; i < F; i++){ const yb = 1 + 3*i, za = i % 2 === 0 ? z0 + 1 : z1 - 2;   // 🪜 계단 (양쪽 똑같이 · 층마다 위아래로 꺾여요 · 맨 위는 옥상으로)
      fb(x0 + 3, x0 + 3, yb, yb, za, za + 1, slab); fb(x0 + 2, x0 + 2, yb, yb + 1, za, za + 1, slab); fb(x0 + 1, x0 + 1, yb, yb + 2, za, za + 1, slab); fb(x0 + 2, x0 + 4, yb + 2, yb + 2, za, za + 1, A_); } }
  /* 🔺 계단 언덕(전망대): 한 칸씩 올라가는 단 · 🤖도 걸어 올라가요 */
  function zig(x0, z0, z1, lv, m, edge){ const x1 = mx(x0); for (let k = 0; k < lv; k++) fill(x0 + 2*k, x1 - 2*k, 1, k + 1, z0 + 2*k, z1 - 2*k, k === lv - 1 && edge ? edge : m); }
  /* 🅿️ 주차 타워: 기둥 · 층마다 낮은 벽 · 계단 · 층마다 차 (f = both · quad) */
  function garage(f, x0, x1, z0, z1, F, m, slab){ const top = 3*F;
    for (let i = 1; i <= F; i++){ const y = 3*i; f(x0, x1, y, y, z0, z1, slab); if (i < F || true){ f(x0, x1, y + 1, y + 1, z0, z0, m); f(x0, x1, y + 1, y + 1, z1, z1, m); f(x0, x0, y + 1, y + 1, z0, z1, m); f(x1, x1, y + 1, y + 1, z0, z1, m); } }
    for (let x = x0; x <= x1; x += 4) for (const z of [z0, z1]) f(x, x, 1, top, z, z, m); for (let z = z0; z <= z1; z += 4) for (const x of [x0, x1]) f(x, x, 1, top, z, z, m);
    for (let i = 0; i < F; i++){ const yb = 1 + 3*i, za = i % 2 ? z1 - 2 : z0 + 1;   // 🪜 바깥쪽 계단
      f(x0 + 3, x0 + 3, yb, yb, za, za + 1, slab); f(x0 + 2, x0 + 2, yb, yb + 1, za, za + 1, slab); f(x0 + 1, x0 + 1, yb, yb + 2, za, za + 1, slab); f(x0 + 2, x0 + 4, yb + 2, yb + 2, za, za + 1, B.AIR);
      if (i < F - 1 || true){ const cx = x0 + 6 + (i % 2)*2; if (cx + 3 < x1) car(f, cx, Math.floor((z0 + z1)/2) - 1, i % 2 ? B.RUST : B.CONT); if (i > 0) f(cx, cx + 3, yb, yb, Math.floor((z0 + z1)/2) - 1, Math.floor((z0 + z1)/2), B.AIR); } }
    for (let i = 1; i < F; i++){ const cx = x0 + 6 + (i % 2)*2, zz = Math.floor((z0 + z1)/2) - 1; if (cx + 3 < x1){ f(cx, cx + 3, 3*i + 1, 3*i + 1, zz, zz + 1, i % 2 ? B.RUST : B.CONT); f(cx + 1, cx + 2, 3*i + 2, 3*i + 2, zz, zz + 1, B.METAL); } } }
  const Z3 = (ya, yb, yc, ia, ib, ic, r = 3.4) => [{n: "A", x: CX, y: ya, z: 8.5, r, in: ia}, {n: "B", x: CX, y: yb, z: CZ, r, in: ib}, {n: "C", x: CX, y: yc, z: SZ - 8.5, r, in: ic}];
  /* ---------- 🏬 백화점 (가운데 3층 백화점 · 홀 · 진열대 사이에 숨기 · B는 백화점 1층 홀 안) ---------- */
  function buildMall(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.CONC); fill(0, SX - 1, 0, 0, 15, 17, B.ROAD); fill(0, SX - 1, 0, 0, SZ - 18, SZ - 16, B.ROAD); lane(16, 13, 16, B.ROAD);
    border(B.BRICK, B.CONC); base(B.CONC, B.BRICK, B.LEAF);
    cHall(31, 19, 38, 3, B.SANDST, B.PLANK, {atr: 1, shelf: 2});                                                 // 🏬 3층 백화점 (가운데 뚫린 홀 · 층마다 진열대)
    fill(39, 44, 1, 1, 26, 31, B.LEAF); fill(40, 43, 1, 1, 27, 30, B.AIR); both(36, 36, 1, 1, 22, 23, B.CRATE); both(36, 36, 1, 1, 34, 35, B.CRATE);   // 🌿 홀 화단 (가운데는 점령하러 들어갈 수 있게)
    cHall(35, 2, 13, 2, B.CONC, B.PLANK, {zs: 1, shelf: 1, sm: B.PLANK});                                       // 🛒 A·C 마트 (안에서 점령)
    house3(quad, 18, 25, 2, 10, B.BRICK, B.PLANK, 4, {balc: 1});                                               // 🏢 4층 오피스텔 넷
    skyBridge(26, mx(26), 4, 6, 9, B.PLANK); skyBridge(26, mx(26), mz(6), mz(4), 9, B.PLANK);                    // 🌉 4층 공중 다리 (마트 위)
    quad(27, 29, 1, 1, 20, 20, B.LEAF); car(quad, 18, 13, B.RUST); car(quad, 25, 13, B.CONT); car(both, 21, 27, B.METAL); quad(29, 29, 1, 2, 23, 23, B.CONC); both(24, 25, 1, 1, 29, 29, B.SAND);
    [[19, 20], [19, 37]].forEach(([x, z]) => tree(x, z)); }
  /* ---------- 🏨 호텔 거리 (4층 호텔 · 발코니 · 옥상 다리 · B는 계단 전망대 꼭대기) ---------- */
  function buildHotel(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.SAND); fill(0, SX - 1, 0, 0, 26, 31, B.ROAD); lane(16, 13, 15, B.ROAD); both(29, 30, 0, 0, 1, SZ - 2, B.PLANK);
    border(B.SANDST, B.PLANK); base(B.PLANK, B.SANDST, B.BARREL);
    house3(quad, 18, 27, 2, 11, B.SANDST, B.PLANK, 4, {balc: 1});                                                // 🏨 4층 호텔 넷
    house3(quad, 19, 26, 17, 23, B.BRICK, B.PLANK, 3);                                                         // 🏠 3층 여관 넷
    cHall(36, 3, 12, 2, B.BRICK, B.PLANK, {zs: 1, shelf: 1, sm: B.PLANK});                                      // 🛎️ A·C 호텔 로비 (안에서 점령)
    skyBridge(28, mx(28), 6, 8, 12, B.PLANK); skyBridge(28, mx(28), mz(8), mz(6), 12, B.PLANK);                  // 🌉 옥상 다리 (호텔 옥상끼리)
    zig(32, 21, 36, 4, B.SANDST, B.PLANK);                                                                     // 🔺 B 전망대 (꼭대기에서 점령)
    both(34, 34, 2, 3, 23, 23, B.LOG); both(34, 34, 2, 3, 34, 34, B.LOG); fill(39, 44, 6, 6, 27, 30, B.AIR);   // 전망대 기둥
    quad(29, 30, 1, 1, 14, 14, B.LEAF); car(quad, 30, 18, B.RUST); quad(28, 28, 1, 2, 24, 24, B.BARREL); both(20, 21, 1, 1, 27, 27, B.SAND); both(24, 24, 1, 2, 30, 30, B.CRATE);
    [[29, 9]].forEach(([x, z]) => { tree(x, z); tree(x, mz(z)); }); }
  /* ---------- 🅿️ 주차 타워 (4층 주차장 · 층마다 차 뒤에 숨기 · A·C는 가운데 주차장 1층 안) ---------- */
  function buildParking(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.ROAD); fill(0, SX - 1, 0, 0, 26, 31, B.CONC); lane(16, 4, 13, B.CONC);
    border(B.CONC, B.HAZ); base(B.CONC, B.CONC, B.BARREL);
    garage(quad, 18, 29, 2, 13, 4, B.CONC, B.CONC);                                                            // 🅿️ 4층 주차 타워 넷
    cHall(35, 3, 13, 2, B.CONC, B.CONC, {zs: 1}); car(fill, 37, 7, B.RUST); car(fill, 43, 7, B.CONT); car(fill, 37, mz(8), B.CONT); car(fill, 43, mz(8), B.RUST);   // 🚗 A·C 지하 주차장 느낌 (안에서 점령)
    fill(37, 39, 4, 4, 5, 5, B.CRATE); fill(44, 46, 4, 4, mz(5), mz(5), B.CRATE);
    fill(37, 46, 1, 2, 22, 23, B.CONT); fill(37, 46, 1, 2, mz(23), mz(22), B.RUST); fill(38, 45, 3, 3, 22, 23, B.METAL); fill(38, 45, 3, 3, mz(23), mz(22), B.METAL);   // 🚌 B 옆 버스 두 대
    both(36, 36, 1, 2, 27, 28, B.CONT); car(both, 31, 25, B.RUST); quad(32, 33, 1, 1, 17, 17, B.HAZ); lad("q", 39, 21, 3, 0, 1);
    tower(quad, 30, 18, B.METAL, B.METAL); quad(24, 25, 1, 1, 19, 19, B.SAND); quad(19, 19, 1, 2, 22, 22, B.BARREL); }
  /* ---------- 🏫 3층 학교 (교실 · 복도 · 책상 · B는 체육관 안 · 2층 관람석) ---------- */
  function buildSchoolHall(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.DIRT); fill(0, SX - 1, 0, 0, 0, 15, B.GRASS); fill(0, SX - 1, 0, 0, SZ - 16, SZ - 1, B.GRASS); lane(16, 13, 16, B.CONC);
    border(B.BRICK, B.CONC); base(B.CONC, B.BRICK, B.LEAF);
    cHall(26, 2, 13, 3, B.BRICK, B.PLANK, {zs: 1, part: [32, 37], shelf: 1, sm: B.PLANK});                     // 🏫 3층 본관 (교실 칸막이 · 책상)
    /* 🏀 가운데 체육관: 높은 천장 · 둘레 2층 관람석(계단으로) · 바닥에서 점령 */
    const x0 = 31, x1 = mx(31), z0 = 20, z1 = 37; fill(x0, x1, 1, 7, z0, z1, B.BRICK); fill(x0 + 1, x1 - 1, 1, 6, z0 + 1, z1 - 1, B.AIR); fill(x0, x1, 8, 8, z0, z0, B.BRICK); fill(x0, x1, 8, 8, z1, z1, B.BRICK);
    fill(x0 + 1, x1 - 1, 3, 3, z0 + 1, z0 + 2, B.PLANK); fill(x0 + 1, x1 - 1, 3, 3, z1 - 2, z1 - 1, B.PLANK); fill(x0 + 3, x1 - 3, 4, 4, z0 + 3, z0 + 3, B.METAL); fill(x0 + 3, x1 - 3, 4, 4, z1 - 3, z1 - 3, B.METAL);   // 관람석 + 난간
    both(x0 + 1, x0 + 2, 3, 3, z0 + 3, z1 - 3, B.PLANK); both(x0 + 3, x0 + 3, 4, 4, z0 + 3, z1 - 3, B.METAL); both(x0 + 3, x0 + 3, 4, 4, 27, 30, B.AIR);
    both(x0 + 3, x0 + 3, 1, 1, 26, 27, B.PLANK); both(x0 + 2, x0 + 2, 1, 2, 26, 27, B.PLANK); both(x0 + 1, x0 + 1, 1, 2, 26, 27, B.PLANK);   // 관람석 계단
    both(x0, x0, 1, 2, 30, 31, B.AIR); fill(CX - 1, CX, 1, 2, z0, z0, B.AIR); fill(CX - 1, CX, 1, 2, z1, z1, B.AIR); both(x0, x0, 5, 5, 23, 34, B.AIR); fill(x0 + 2, x1 - 2, 5, 5, z0, z0, B.AIR); fill(x0 + 2, x1 - 2, 5, 5, z1, z1, B.AIR);   // 문·높은 창
    both(37, 37, 2, 4, 28, 29, B.METAL); both(38, 38, 4, 4, 28, 29, B.HAZ); fill(x0 + 1, x1 - 1, 7, 7, z0 + 1, z1 - 1, B.PLANK);   // 🏀 골대 · 지붕
    quad(36, 37, 1, 1, 23, 23, B.CRATE); quad(38, 38, 1, 2, 24, 24, B.CRATE);                                   // 뜀틀·매트
    house3(quad, 17, 23, 18, 24, B.CONC, B.PLANK, 3);                                                          // 🏢 3층 별관 넷
    tree(19, 14); tree(25, 16); quad(28, 29, 1, 1, 16, 16, B.SAND); car(both, 24, 27, B.CONT); both(21, 21, 1, 2, 30, 31, B.CRATE); }
  /* ---------- 🌃 밤의 고층가 (4층 빌딩 숲 · 옥상끼리 잇는 다리 · 어두운 골목) ---------- */
  function buildNight(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.ROAD); fill(0, SX - 1, 0, 0, 26, 31, B.CONC); lane(16, 13, 16, B.CONC); both(30, 31, 0, 0, 1, SZ - 2, B.CONC);
    border(B.METAL, B.HAZ); base(B.CONC, B.METAL, B.BARREL);
    house3(quad, 17, 25, 2, 10, B.METAL, B.CONC, 4);                                                           // 🌃 4층 빌딩 넷
    house3(quad, 20, 27, 17, 23, B.BRICK, B.PLANK, 3, {pil: 1});                                               // 🏢 1층이 기둥인 3층 빌딩 넷
    cHall(34, 2, 11, 4, B.CONC, B.PLANK, {zs: 1, shelf: 2, sm: B.CONT});                                       // 🏙️ A·C 가운데 4층 빌딩 (1층 로비에서 점령)
    skyBridge(26, 33, 5, 7, 12, B.PLANK); skyBridge(mx(33), mx(26), 5, 7, 12, B.PLANK); skyBridge(26, 33, mz(7), mz(5), 12, B.PLANK); skyBridge(mx(33), mx(26), mz(7), mz(5), 12, B.PLANK);   // 🌉 옥상 다리
    mesa(37, 46, 24, 33, B.CONC, B.HAZ); [[38, 25], [38, 32]].forEach(([x, z]) => both(x, x, 3, 6, z, z, B.METAL)); fill(38, 45, 7, 7, 25, 25, B.METAL); fill(38, 45, 7, 7, 32, 32, B.METAL); both(38, 38, 7, 7, 25, 32, B.METAL);   // 🗼 B 광장 (네 기둥 철탑 아래에서 점령)
    car(quad, 29, 14, B.RUST); car(both, 22, 27, B.CONT); quad(32, 33, 1, 1, 17, 17, B.BARREL); quad(28, 28, 1, 2, 12, 12, B.CRATE); both(34, 34, 1, 1, 22, 23, B.SAND); both(34, 34, 1, 1, 34, 35, B.SAND); }
  /* ---------- 🏘️ 골목 마을 (빽빽한 3층 집 · 좁은 골목 · 숨을 곳 가득 · A·C는 가운데 시장 안) ---------- */
  function buildAlley(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.DIRT); fill(0, SX - 1, 0, 0, 27, 30, B.PLANK); lane(16, 6, 10, B.DIRT);
    border(B.BRICK, B.PLANK); base(B.PLANK, B.BRICK, B.CRATE);
    house3(quad, 17, 21, 2, 7, B.BRICK, B.PLANK, 3); house3(quad, 24, 30, 2, 8, B.SANDST, B.PLANK, 4, {balc: 1}); house3(quad, 17, 22, 10, 16, B.MOSS, B.PLANK, 3);
    house3(quad, 25, 30, 11, 17, B.PLANK, B.PLANK, 3); house3(quad, 17, 23, 19, 24, B.CONC, B.PLANK, 2); house3(quad, 26, 32, 20, 24, B.BRICK, B.PLANK, 3, {pil: 1});
    cHall(34, 3, 14, 3, B.SANDST, B.PLANK, {zs: 1, atr: 1});                                                    // 🏪 A·C 3층 시장 (가운데 뚫린 홀 · 1층에서 점령)
    fill(35, 48, 1, 1, 25, 25, B.BRICK); fill(35, 48, 1, 1, 32, 32, B.BRICK); both(37, 37, 1, 2, 28, 29, B.LOG); both(36, 38, 3, 3, 27, 30, B.LEAF); fill(41, 42, 1, 1, 25, 25, B.AIR); fill(41, 42, 1, 1, 32, 32, B.AIR);   // 🌳 B 마을 마당 (낮은 담 · 양쪽 큰 나무)
    lad("q", 23, 4, 10, -1, 0); lad("q", 23, 13, 10, -1, 0);                                                     // 🪜 집 사이 사다리 (지붕 위로)
    quad(31, 31, 1, 1, 9, 10, B.BARREL); quad(23, 23, 1, 1, 17, 18, B.CRATE); quad(33, 33, 1, 2, 18, 18, B.CRATE); both(20, 20, 1, 1, 27, 28, B.CRATE); both(25, 26, 1, 1, 30, 30, B.SAND); }
  /* ======================= 🎄 크리스마스 맵 3곳 (2026.12.24 효석쌤 요청) =======================
     XL = 꼬마전구 [x, y, z, 색 번호] (한 번에 묶어 그려요) */
  const XL = [];
  const xlq = (x, y, z, c, m = "q") => { XL.push([x, y, z, c]); if (m !== "1") XL.push([SX - x, y, z, c]); if (m === "q"){ XL.push([x, y, SZ - z, c]); XL.push([SX - x, y, SZ - z, c]); } };
  /* 🎇 줄 전구: 두 점 사이에 살짝 늘어지게 */
  function garl(x0, y0, z0, x1, y1, z1, m = "q", sag = .7){ const n = Math.max(3, Math.round(Math.hypot(x1 - x0, z1 - z0)/.8)); for (let i = 0; i <= n; i++){ const k = i/n; xlq(x0 + (x1 - x0)*k, y0 + (y1 - y0)*k - Math.sin(k*Math.PI)*sag, z0 + (z1 - z0)*k, i, m); } }
  /* 🍭 사탕 지팡이 가로등 */
  function cane(f, x, z, y = 1, h = 4){ f(x, x, y, y + h - 1, z, z, B.CANDY); f(x, x, y + h, y + h, z, z, B.LAMP); }
  /* ⛄ 눈사람 (숨을 수 있는 두 칸 높이) */
  function snowman(f, x, z, y = 1){ f(x, x + 1, y, y, z, z + 1, B.SNOWB); f(x, x, y + 1, y + 1, z, z, B.SNOWB); f(x, x, y + 2, y + 2, z, z, B.BARREL); }
  function xtree(x, z, y = 1, h = 2){ quad(x, x, y, y + h - 1, z, z, B.LOG); quad(x - 1, x + 1, y + h, y + h + 1, z - 1, z + 1, B.XPINE); quad(x, x, y + h + 2, y + h + 3, z, z, B.XPINE); quad(x, x, y + h + 4, y + h + 4, z, z, B.STAR); }
  /* ---------- 🎄 산타 마을 (거대한 트리 아래가 B 점령지 · 진저브레드 2층집 · 얼음 썰매장) ---------- */
  function buildXVillage(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.SNOWP); fill(0, SX - 1, 0, 0, 27, 30, B.SNOWB); lane(17, 7, 10, B.SNOWB);
    border(B.SNOWB, B.CANDY); base(B.PLANK, B.GINGER, B.GIFTG);
    /* 🎄 가운데 광장 + 아주 큰 트리 (네 기둥 위로 가지가 층층이 · 사다리를 이어 타고 꼭대기 별까지) */
    fill(36, mx(36), 1, 1, 23, 34, B.SNOWB); quad(37, 37, 2, 5, 24, 24, B.LOG); quad(36, 36, 2, 5, 26, 26, B.LOG);
    [6, 5, 4, 5, 4, 3, 3, 2, 1].forEach((h, i) => fill(CX - h, CX + h - 1, 6 + i, 6 + i, CZ - h, CZ + h - 1, B.XPINE)); fill(CX - 1, CX, 15, 15, CZ - 1, CZ, B.STAR);
    lad("q", 35, 26, 7, 1, 0);
    /* 🪜 꼭대기까지: 첫 가지를 돌아 가운데로 → 가지 사이 틈의 사다리 → 둘째 사다리 → 별 위 (왼쪽·오른쪽 똑같이 · 2026.12.24) */
    quad(37, 37, 9, 9, 28, 28, B.AIR); lad("q", 37, 28, 11, 1, 0); lad("q", 38, 28, 13, 1, 0); lad("q", 40, 28, 16, 1, 0);
    quad(38, 39, 2, 2, 23, 23, B.GIFTR); quad(36, 36, 2, 2, 24, 24, B.GIFTB);
    /* 🏠 진저브레드 2층집 넷 (눈 지붕) · 빨간 오두막 넷 */
    house2(quad, 19, 25, 13, 20, B.GINGER, B.PLANK); quad(19, 25, 7, 7, 13, 20, B.SNOWP); quad(20, 24, 8, 8, 14, 19, B.SNOWP); quad(21, 23, 9, 9, 15, 18, B.SNOWP); quad(20, 20, 8, 10, 18, 18, B.BRICK);
    house1(quad, 29, 33, 14, 19, B.XRED); quad(29, 33, 3, 3, 14, 19, B.SNOWP);
    /* ⛸️ A·C 얼음 썰매장: 선물 상자·눈사람 뒤에 숨어요 */
    fill(33, mx(33), 0, 0, 3, 14, B.ICE); fill(33, mx(33), 0, 0, mz(14), mz(3), B.ICE);
    quad(38, 39, 1, 1, 5, 5, B.GIFTR); quad(36, 36, 1, 1, 7, 9, B.GIFTG); quad(38, 39, 1, 1, 12, 12, B.GIFTB); quad(31, 32, 1, 2, 4, 5, B.GIFTR); quad(31, 31, 1, 1, 6, 6, B.GIFTG); quad(35, 48, 1, 1, 2, 2, B.SNOWB);
    snowman(quad, 28, 9); snowman(quad, 21, 24);
    /* 🛷 큰길: 선물 실은 썰매 · 사탕 지팡이 가로등 */
    both(24, 28, 1, 1, 28, 29, B.XRED); both(24, 24, 2, 2, 28, 29, B.XRED); both(25, 26, 2, 2, 28, 29, B.GIFTG); both(19, 19, 1, 1, 27, 28, B.GIFTB); both(32, 32, 1, 1, 29, 30, B.SNOWB);
    [[27, 23], [34, 22], [18, 11], [27, 5]].forEach(([x, z]) => cane(quad, x, z)); [[7, 8], [18, 4], [23, 9]].forEach(([x, z]) => xtree(x, z));
    garl(27.5, 5.2, 23.5, 34.5, 5.2, 22.5); garl(34.5, 5.2, 22.5, 37.5, 6.4, 24.5); garl(18.5, 5.2, 11.5, 27.5, 5.2, 5.5); garl(19, 6.9, 12.9, 26, 6.9, 12.9, "q", 0); garl(26.1, 6.9, 13, 26.1, 6.9, 21, "q", 0); garl(27.5, 5.2, 23.5, 27.5, 5.2, 34.5, "b", 1.2); }
  /* ---------- 🎁 산타의 장난감 공장 (커다란 공장 안 2층 난간길 · 컨베이어 벨트 · 옥상 채광창 · 선물 기차) ---------- */
  function buildXToy(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.SNOWP); lane(16, 6, 11, B.SNOWB); both(16, 25, 0, 0, 27, 30, B.PLANK);
    border(B.BRICK, B.SNOWP); base(B.PLANK, B.XGRN, B.GIFTR);
    const x0 = 26, x1 = mx(26), z0 = 17, z1 = 40;
    fill(x0, x1, 1, 10, z0, z1, B.BRICK); fill(x0 + 1, x1 - 1, 1, 9, z0 + 1, z1 - 1, B.AIR); fill(x0 + 1, x1 - 1, 0, 0, z0 + 1, z1 - 1, B.PLANK); fill(x0, x1, 10, 10, z0, z1, B.SNOWP); fill(x0, x1, 9, 9, z0, z0, B.CANDY); fill(x0, x1, 9, 9, z1, z1, B.CANDY); both(x0, x0, 9, 9, z0, z1, B.CANDY);
    fill(36, 47, 10, 10, 25, 32, B.AIR); fill(35, 48, 11, 11, 24, 24, B.METAL); fill(35, 48, 11, 11, 33, 33, B.METAL); both(35, 35, 11, 11, 24, 33, B.METAL);   // 🪟 옥상 채광창 (난간에 숨어 아래를 봐요)
    /* 🚪 문: 양옆 큰 문 · 위아래 큰 문 · 작은 문 */
    both(x0, x0, 1, 3, 27, 30, B.AIR); quad(x0, x0, 1, 2, 20, 21, B.AIR); fill(40, 43, 1, 3, z0, z0, B.AIR); fill(40, 43, 1, 3, z1, z1, B.AIR); quad(31, 32, 1, 2, z0, z0, B.AIR);
    for (let x = 28; x <= 38; x += 4) quad(x, x + 1, 6, 7, z0, z0, B.AIR); quad(x0, x0, 6, 7, 23, 25, B.AIR);                                                                  // 창문
    /* 🪜 2층 난간길 (계단 넷) */
    fill(x0 + 1, x1 - 1, 4, 4, z0 + 1, z0 + 3, B.PLANK); fill(x0 + 1, x1 - 1, 4, 4, z1 - 3, z1 - 1, B.PLANK); both(x0 + 1, x0 + 2, 4, 4, z0 + 1, z1 - 1, B.PLANK);
    quad(32, 41, 5, 5, z0 + 3, z0 + 3, B.CANDY); both(x0 + 2, x0 + 2, 5, 5, 23, 34, B.CANDY);
    for (let i = 0; i < 4; i++) quad(33 - i, 33 - i, 1, i + 1, 21, 22, B.XGRN);
    /* 🧸 컨베이어 벨트 두 줄 + 선물 · 사탕 기둥 · 큰 선물 상자 */
    quad(35, 41, 1, 1, 23, 24, B.BELT); quad(36, 36, 2, 2, 23, 24, B.GIFTR); quad(39, 39, 2, 2, 23, 24, B.GIFTB); quad(35, 35, 1, 9, 26, 26, B.CANDY); both(32, 34, 1, 2, 28, 29, B.GIFTG); both(33, 33, 3, 3, 28, 29, B.GIFTR); quad(30, 30, 1, 1, 25, 26, B.CRATE); quad(28, 28, 1, 2, 24, 24, B.GIFTB);
    lad("q", 25, 18, 11, 1, 0); quad(29, 30, 11, 13, 21, 22, B.BRICK); quad(33, 33, 11, 11, 18, 20, B.GIFTG);                                                                    // 옥상 사다리 · 굴뚝
    /* 🚂 A·C 선물 기차 */
    lane(18, 3, 4, B.METAL); quad(38, 41, 1, 2, 3, 4, B.XGRN); quad(33, 36, 1, 2, 3, 4, B.XRED); quad(37, 37, 1, 1, 3, 4, B.METAL); quad(34, 35, 3, 3, 3, 4, B.GIFTB); quad(39, 40, 3, 3, 3, 4, B.GIFTR); quad(28, 31, 1, 2, 3, 4, B.XGRN); quad(28, 28, 3, 3, 3, 4, B.XGRN); quad(32, 32, 1, 1, 3, 4, B.METAL); quad(27, 27, 1, 1, 3, 4, B.METAL); quad(26, 26, 1, 1, 3, 3, B.GIFTG);
    quad(36, 36, 1, 1, 8, 10, B.GIFTR); quad(39, 40, 1, 1, 13, 13, B.GIFTG); quad(32, 33, 1, 2, 11, 12, B.GIFTB); quad(28, 29, 1, 1, 9, 9, B.CRATE);
    /* 📦 바깥 선물 산 (사다리로 꼭대기) */
    quad(19, 21, 1, 3, 12, 14, B.GIFTR); quad(20, 20, 4, 4, 13, 13, B.GIFTG); lad("q", 22, 13, 4, -1, 0); quad(18, 18, 1, 1, 13, 14, B.GIFTB); quad(21, 22, 1, 1, 21, 22, B.GIFTG); both(20, 21, 1, 2, 28, 29, B.GIFTB); snowman(quad, 23, 8);
    [[18, 24], [24, 25]].forEach(([x, z]) => cane(quad, x, z)); [[7, 8], [18, 9]].forEach(([x, z]) => xtree(x, z));
    garl(26, 9, 16.9, 42, 9, 16.9, "q", 0); garl(25.9, 9, 17, 25.9, 9, 29, "q", 0); garl(18.5, 5.2, 24.5, 24.5, 5.2, 25.5); garl(24.5, 5.2, 25.5, 24.5, 5.2, 32.5, "b", 1); garl(29, 7.2, 21, 42, 7.2, 21, "q", .8); garl(29, 7.6, 21, 35.5, 8.6, 26.5, "q", .9); }
  /* ---------- 🌙 크리스마스 이브 (밤 · 층층이 눈 언덕 · 꼭대기 얼음 궁전 · 이글루 · 하늘을 나는 썰매) ---------- */
  function buildXEve(){ V.fill(0); fill(0, SX - 1, 0, 0, 0, SZ - 1, B.SNOWP); lane(16, 6, 10, B.SNOWB);
    border(B.SNOWB, B.SNOWB); base(B.PLANK, B.LOG, B.GIFTR); fill(20, mx(20), 5, 6, 0, 0, B.SNOWB); fill(20, mx(20), 5, 6, SZ - 1, SZ - 1, B.SNOWB);
    [20, 25, 30].forEach((x, i) => fill(x, mx(x), 1 + i, 1 + i, 1, SZ - 2, B.SNOWP)); [20, 25, 30].forEach((x, i) => { both(x, x + 4, 1 + i, 1 + i, 27, 30, B.ICE); });                 // 눈 언덕 세 단 + 얼음길
    /* 🏰 얼음 궁전: 문 넷 · 모서리 탑 넷(안쪽 사다리) · 안에서 B 점령 */
    fill(33, 50, 4, 7, 19, 38, B.ICE); fill(34, 49, 4, 7, 20, 37, B.AIR); fill(34, 49, 3, 3, 20, 37, B.SNOWB); both(33, 33, 4, 6, 27, 30, B.AIR); fill(40, 43, 4, 6, 19, 19, B.AIR); fill(40, 43, 4, 6, 38, 38, B.AIR); fill(33, 50, 8, 8, 19, 19, B.SNOWP); fill(33, 50, 8, 8, 38, 38, B.SNOWP); both(33, 33, 8, 8, 19, 38, B.SNOWP);
    quad(36, 37, 6, 6, 19, 19, B.AIR); quad(33, 33, 6, 6, 24, 25, B.AIR);
    quad(32, 35, 4, 9, 18, 21, B.SNOWB); quad(32, 35, 10, 10, 18, 18, B.ICE); quad(32, 32, 10, 10, 18, 21, B.ICE); quad(35, 35, 10, 10, 18, 19, B.ICE); lad("q", 36, 21, 10, -1, 0);
    quad(33, 33, 11, 12, 18, 18, B.CANDY); quad(33, 33, 13, 13, 18, 18, B.STAR);
    quad(37, 37, 4, 7, 24, 24, B.CANDY); quad(37, 37, 8, 8, 24, 24, B.LAMP); quad(36, 36, 4, 4, 26, 26, B.GIFTR); quad(39, 40, 4, 4, 22, 22, B.GIFTB); both(35, 35, 4, 5, 28, 29, B.XRED);
    /* 🛖 이글루 · 진저브레드 오두막 */
    hut(quad, 25, 29, 9, 13, 3, B.SNOWB, B.SNOWP); quad(26, 28, 7, 7, 10, 12, B.SNOWB); hut(quad, 21, 24, 18, 22, 2, B.GINGER, B.SNOWP);
    /* 🎁 A·C 언덕 위 선물 밭 */
    quad(36, 36, 4, 4, 7, 9, B.GIFTG); quad(38, 39, 4, 4, 5, 5, B.GIFTR); quad(38, 39, 4, 4, 12, 12, B.GIFTB); quad(32, 32, 4, 5, 5, 6, B.GIFTR); quad(34, 35, 4, 4, 14, 14, B.SNOWB); quad(27, 28, 3, 3, 22, 22, B.GIFTG); quad(17, 18, 1, 1, 14, 15, B.GIFTB); both(22, 22, 2, 2, 27, 28, B.GIFTR); both(28, 28, 3, 3, 29, 30, B.GIFTB);
    snowman(quad, 22, 11, 2); [[23, 4, 2], [31, 11, 4], [27, 16, 3], [7, 8, 1]].forEach(([x, z, y]) => xtree(x, z, y)); cane(quad, 31, 25, 4, 3); cane(quad, 24, 25, 2, 3); cane(quad, 18, 25, 1, 4);
    /* 🛷 밤하늘을 나는 산타 썰매와 루돌프 (닿을 수 없는 장식) */
    fill(44, 47, 13, 13, 28, 29, B.XRED); fill(47, 47, 14, 14, 28, 29, B.XRED); fill(45, 46, 14, 14, 28, 29, B.GIFTG); fill(39, 40, 13, 13, 28, 28, B.LOG); fill(39, 39, 14, 14, 28, 28, B.LOG); fill(35, 36, 13, 13, 28, 28, B.LOG); fill(35, 35, 14, 14, 28, 28, B.LOG); fill(34, 34, 14, 14, 28, 28, B.XRED);
    garl(18.5, 5.2, 25.5, 24.5, 5.4, 25.5); garl(24.5, 5.4, 25.5, 31.5, 7.4, 25.5); garl(18.5, 5.2, 25.5, 18.5, 5.2, 32.5, "b", 1); garl(24.5, 5.4, 25.5, 24.5, 5.4, 32.5, "b", 1); garl(31.5, 7.4, 25.5, 31.5, 7.4, 32.5, "b", 1); garl(36, 8.1, 18.9, 42, 8.1, 18.9, "q", 0); garl(37.5, 8.6, 24.5, 46.5, 8.6, 24.5, "q", 1); garl(37.5, 8.6, 24.5, 37.5, 8.6, 33.5, "b", 1); garl(34.5, 14.2, 28.6, 44.5, 13.8, 28.6, "1", .3); }
  function buildMap(){ LAD.length = 0; XL.length = 0; (MAPS[mapI] || MAPS[0]).build(); ladFix(); V0 = V.slice(); EDM.clear(); WHP.clear(); BHP.clear(); bkVer++; }
  /* 🗺️ 맵 다섯 곳 — 하늘·안개 색, 점령지 높이가 달라요 */
  const ZABC = yb => [{n: "A", x: CX, y: 1, z: 8.5, r: 3.6}, {n: "B", x: CX, y: yb, z: CZ, r: 3.6}, {n: "C", x: CX, y: 1, z: SZ - 8.5, r: 3.6}];
  const MAPS = [
    {k: "base", e: "🪖", n: "군사 기지", build: () => buildBase(), zones: ZABC(3), sky: [0x4f6f96, 0xb9c6cf, 0xf0cf9c], fog: 0xd8c7a6, gr: 0x5a4a32, sun: 0xffe2b8},
    {k: "desert", e: "🏜️", n: "사막 마을", build: () => buildDesert(), zones: ZABC(3), sky: [0x3b78c2, 0x9cc6e8, 0xffe0a8], fog: 0xf0d9a8, gr: 0x8a6a3a, sun: 0xfff0c8},
    {k: "snow", e: "❄️", n: "설원 요새", build: () => buildSnow(), zones: ZABC(1), sky: [0x6d86a8, 0xc8d6e5, 0xeef3f8], fog: 0xdde6ef, gr: 0xb0bcc8, sun: 0xeaf2ff},
    {k: "jungle", e: "🌴", n: "정글 유적", build: () => buildJungle(), zones: ZABC(5), sky: [0x3f7fa8, 0x9fd0c8, 0xe8f0c8], fog: 0xb8cfa8, gr: 0x3a5a2a, sun: 0xfff2cc},
    {k: "city", e: "🏙️", n: "블록 시가지", build: () => buildCity(), zones: ZABC(2), sky: [0x52708f, 0xb4c3d1, 0xf2d6b3], fog: 0xcfd4d8, gr: 0x4a4a4a, sun: 0xffe8c8},
    {k: "factory", e: "🏭", n: "공장 지대", build: () => buildFactory(), zones: ZABC(4), sky: [0x5a5f6e, 0xb8a58c, 0xf0b070], fog: 0xc9b49a, gr: 0x4a4038, sun: 0xffd2a0},
    {k: "port", e: "⚓", n: "항구 컨테이너", build: () => buildPort(), zones: ZABC(3), sky: [0x2f6fb0, 0x9cc8ec, 0xe8f2fa], fog: 0xcfe2ef, gr: 0x48525a, sun: 0xfff4e0},
    {k: "castle", e: "🏰", n: "성채", build: () => buildCastle(), zones: ZABC(1), sky: [0x4a6fa5, 0xa9c4de, 0xf3e0c0], fog: 0xd6dccf, gr: 0x4a5a32, sun: 0xffecc8},
    {k: "volcano", e: "🌋", n: "화산 섬", build: () => buildVolcano(), zones: ZABC(6), sky: [0x3a2a3a, 0x8a5a4a, 0xf09050], fog: 0xb08070, gr: 0x3a2a22, sun: 0xffb080},
    {k: "school", e: "🏫", n: "학교 운동장", build: () => buildSchool(), zones: ZABC(1), sky: [0x3b82d0, 0xa6d0f2, 0xfff0d0], fog: 0xd8e6ef, gr: 0x4a6a32, sun: 0xfff6dc},
    {k: "space", e: "🛸", n: "우주 기지", build: () => buildSpace(), zones: ZABC(3), sky: [0x0b0b24, 0x2a2a5a, 0x7a5aa8], fog: 0x3a3a62, gr: 0x22223a, sun: 0xd8d0ff},
    {k: "canyon", e: "🏜️", n: "붉은 협곡", build: () => buildCanyon(), zones: ZABC(1), sky: [0x4a7ab8, 0xd0b090, 0xf0a060], fog: 0xe0b890, gr: 0x7a4a2a, sun: 0xffd8a8},
    {k: "river", e: "🌉", n: "강 마을", build: () => buildRiver(), zones: ZABC(3), sky: [0x3f85c8, 0xa8d4ee, 0xf2f0d8], fog: 0xd2e4e8, gr: 0x3a5a2a, sun: 0xfff2d8},
    {k: "park", e: "🎡", n: "놀이공원", build: () => buildPark(), zones: ZABC(2), sky: [0x5a7fd0, 0xf0b8d8, 0xffe0b0], fog: 0xf0d0d8, gr: 0x5a4a5a, sun: 0xfff0e0},
    {k: "hills", e: "⛰️", n: "산골 마을", build: () => buildHills(), zones: [{n: "A", x: CX, y: 5, z: 8.5, r: 3.6}, {n: "B", x: CX, y: 6, z: CZ, r: 3.6}, {n: "C", x: CX, y: 5, z: SZ - 8.5, r: 3.6}], sky: [0x4a86c0, 0xb0d8e8, 0xf4ecd0], fog: 0xd4e4dc, gr: 0x3a5a2a, sun: 0xfff0d0},
    {k: "downtown", e: "🌆", n: "도심 빌딩가", build: () => buildDowntown(), zones: ZABC(2), sky: [0x3d5a80, 0x98b6d0, 0xf6c89f], fog: 0xc8d2dc, gr: 0x4a4a4a, sun: 0xffe2c0},
    {k: "ruins", e: "🏚️", n: "폐허 도시", build: () => buildRuins(), zones: ZABC(3), sky: [0x4a4a5a, 0x9a8a7a, 0xd8a070], fog: 0xb0a090, gr: 0x3a3028, sun: 0xffd0a0},
    {k: "apart", e: "🏢", n: "아파트 단지", build: () => buildApart(), zones: ZABC(1), sky: [0x4f8fd0, 0xb0d4f0, 0xfff0d8], fog: 0xd8e4ee, gr: 0x4a6a32, sun: 0xfff2dc},
    {k: "mall", e: "🏬", n: "백화점", build: () => buildMall(), zones: Z3(1, 1, 1, 1, 1, 1), sky: [0x4a7fc0, 0xb8d0e8, 0xffe8cc], fog: 0xd8dde4, gr: 0x5a5a5a, sun: 0xfff0dc},
    {k: "hotel", e: "🏨", n: "호텔 거리", build: () => buildHotel(), zones: Z3(1, 5, 1, 1, 0, 1), sky: [0x3a74c0, 0xa8d0f0, 0xffe2b0], fog: 0xf0dcb8, gr: 0x8a6a3a, sun: 0xfff0c8},
    {k: "parking", e: "🅿️", n: "주차 타워", build: () => buildParking(), zones: Z3(1, 1, 1, 1, 0, 1), sky: [0x56708e, 0xaebccc, 0xe8d4b8], fog: 0xc4c8cc, gr: 0x404040, sun: 0xffe6c8},
    {k: "schoolhall", e: "🏫", n: "3층 학교", build: () => buildSchoolHall(), zones: Z3(1, 1, 1, 1, 1, 1), sky: [0x3b82d0, 0xa6d0f2, 0xfff0d0], fog: 0xd8e6ef, gr: 0x4a6a32, sun: 0xfff6dc},
    {k: "night", e: "🌃", n: "밤의 고층가", build: () => buildNight(), zones: Z3(1, 3, 1, 1, 0, 1), sky: [0x0a1030, 0x1c2a5a, 0x5a4a7a], fog: 0x2a3050, gr: 0x30304a, sun: 0xc8d4ff},
    {k: "alley", e: "🏘️", n: "골목 마을", build: () => buildAlley(), zones: Z3(1, 1, 1, 1, 0, 1), sky: [0x4a86c0, 0xb8d8e8, 0xffe8c8], fog: 0xdcd8c8, gr: 0x5a4a32, sun: 0xfff0d0},
    {k: "xvill", e: "🎄", n: "산타 마을", x: 1, build: () => buildXVillage(), zones: ZABC(2), sky: [0x4a6fb0, 0xc4b8e0, 0xffd9c4], fog: 0xe6e2f0, gr: 0xa8b4c8, sun: 0xffe6cc, snow: 1},
    {k: "xtoy", e: "🎁", n: "산타의 장난감 공장", x: 1, build: () => buildXToy(), zones: Z3(1, 1, 1, 0, 0, 0), sky: [0x3f7fc8, 0xa8d4f4, 0xfff0e0], fog: 0xdceaf6, gr: 0xb8b0a8, sun: 0xfff2de, snow: 1},
    {k: "xeve", e: "🌙", n: "크리스마스 이브", x: 1, build: () => buildXEve(), zones: Z3(4, 4, 4, 0, 0, 0), sky: [0x070d2e, 0x16245c, 0x4a4a92], fog: 0x34407a, gr: 0x5a68a0, sun: 0xc8d8ff, snow: 1, night: 1}];
  let mapI = 0; let ZONES0 = MAPS[0].zones;
  /* 🧭 서는 높이 지도 (길찾기): 칸마다 처음으로 설 수 있는 높이 */
  let HM = null;
  const LADE = new Map();   // 🪜 🤖 길찾기용 사다리 연결 (아래 칸 ↔ 꼭대기 칸)
  let HMW = null;   // 🧟 '쌓은 벽이 없다면' 높이 지도: 벽으로 꽉 막히면 좀비가 이 길로 와서 벽을 부숴요
  function buildWalk(){ HM = new Int8Array(SX*SZ).fill(-1); HMW = new Int8Array(SX*SZ).fill(-1);
    for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++) colWalk(x, z);
    LADE.clear(); const link = (a, b) => { if (!LADE.has(a)) LADE.set(a, []); LADE.get(a).push(b); };
    for (const L of LAD){ const lo = L.z*SX + L.x, hi = (L.z + L.dz)*SX + L.x + L.dx; if (HM[lo] === L.y0 && HM[hi] === L.top){ link(lo, hi); link(hi, lo); } } }
  const hAt = (x, z) => x >= 0 && z >= 0 && x < SX && z < SZ ? HM[z*SX + x] : -1;
  /* ======================= ⛏️ 캐기 · 🧱 쌓기 (2026.12.11 좀비 막기) =======================
     맵 블록을 캐서 🧱 블록을 모으고, 모은 블록으로 벽을 쌓아요. 바뀐 칸만 EDM(칸 번호 → 블록)에 적어 두고
     온라인에서는 방장 기기가 정한 EDM을 글자 한 줄로 친구들에게 보내요(바뀔 때 + 가끔 한 번씩 → 늦게 들어와도 똑같아요). */
  let V0 = null, bkVer = 0;
  const EDM = new Map(), WHP = new Map(), BHP = new Map(), SPB = new Map();   // SPB = 스스로 일하는 블록(🎨 포탑·💚 치유·🎃 허수아비·🪟 창문): 칸 번호 → {t 종류, o 놓은 사람, cd}
  /* 🧱 아이들이 쌓은 블록 = 좀비가 부술 수 있는 블록 → 튼튼한 정도 */
  const BRK = {[B.WALL]: 140, [B.STONE]: 480, [B.WIN]: 200, [B.TUR]: 260, [B.HEAL]: 200, [B.DECOY]: 420, [B.TNT]: 40};
  const cellXYZ = i => { const x = i % SX, r = (i - x)/SX; return [x, Math.floor(r/SZ), r % SZ]; };
  /* 서는 높이 지도를 한 줄(칸 하나)만 다시 계산해요 */
  function colWalk(x, z){ if (!HM) return; let h = -1, hw = -1; const sw = y => { const t = get(x, y, z); return t !== B.AIR && !BRK[t]; };
    for (let y = 1; y < SY - 2; y++) if (solid(x, y - 1, z) && !solid(x, y, z) && !solid(x, y + 1, z)){ h = y; break; }
    for (let y = 1; y < SY - 2; y++) if (sw(y - 1) && !sw(y) && !sw(y + 1)){ hw = y; break; } HM[z*SX + x] = h; HMW[z*SX + x] = hw; }
  function setB(x, y, z, t){ if (x < 0 || z < 0 || x >= SX || z >= SZ || y < 0 || y >= SY) return false; const i = idx(x, y, z); if (V[i] === t) return false;
    V[i] = t; if (V0 && t === V0[i]) EDM.delete(i); else EDM.set(i, t); if (BRK[t]) WHP.set(i, BRK[t]); else WHP.delete(i); BHP.delete(i); if (CUS(t)) SPB.set(i, {t, o: -1, cd: 30}); else SPB.delete(i);
    bkVer++; colWalk(x, z); mmBG = null; G3.dirty(x, z); return true; }
  const bkStr = () => { let o = []; EDM.forEach((t, i) => o.push(i.toString(36) + "." + t.toString(36))); return o.join(","); };
  /* 👥 친구 기기: 방장이 보낸 목록대로 맞춰요 (없는 칸은 원래 맵으로) */
  function bkApply(str){ if (!V0) return; const N = new Map(); if (str) str.split(",").forEach(e => { const [a, b] = e.split("."); const i = parseInt(a, 36), t = parseInt(b, 36); if (i >= 0 && i < V.length && t >= 0 && t < 48) N.set(i, t); });
    const K = new Set([...EDM.keys(), ...N.keys()]); for (const i of K){ const want = N.has(i) ? N.get(i) : V0[i]; if (V[i] !== want){ const [x, y, z] = cellXYZ(i); setB(x, y, z, want); } } }
  function resetEdits(){ if (!V0 || !EDM.size) return; for (const i of [...EDM.keys()]){ const [x, y, z] = cellXYZ(i); setB(x, y, z, V0[i]); } }
  /* ⛏️ 단단한 정도 (캐는 데 걸리는 장면 수) · 바닥(맨 아래 줄)과 맵 가장자리 벽은 못 캐요 */
  const SOFT = new Set([B.GRASS, B.DIRT, B.SAND, B.LEAF, B.PINE, B.SNOW, B.DUNE, B.CRATE, B.PLANK, B.XPINE, B.GIFTR, B.GIFTG, B.GIFTB, B.GINGER, B.SNOWB, B.SNOWP]), HARD = new Set([B.CONC, B.METAL, B.CONT, B.RUST, B.RED, B.BLUE, B.HAZ, B.ROAD]);
  const minable = (x, y, z) => ZOM() && y >= 1 && y < SY && x > 0 && z > 0 && x < SX - 1 && z < SZ - 1 && get(x, y, z) !== B.AIR && get(x, y, z) !== B.TNT;
  const hardOf = t => t === B.WALL ? 18 : t === B.STONE ? 40 : BRK[t] ? 24 : SOFT.has(t) ? 22 : HARD.has(t) ? 66 : 40;
  const MATMAX = 150;
  const canStep = (h1, h2) => h1 >= 0 && h2 >= 0 && h2 - h1 <= 1 && h1 - h2 <= 3;
  function path(sx, sz, tx, tz, H){ H = H || HM; const hAt = (x, z) => x >= 0 && z >= 0 && x < SX && z < SZ ? H[z*SX + x] : -1; sx = Math.floor(sx); sz = Math.floor(sz); tx = Math.floor(tx); tz = Math.floor(tz);
    if (hAt(sx, sz) < 0) return null; if (hAt(tx, tz) < 0){ let best = null; for (let r = 1; r < 5 && !best; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (!best && hAt(tx + dx, tz + dz) >= 0) best = [tx + dx, tz + dz]; if (!best) return null; [tx, tz] = best; }
    const prev = new Int16Array(SX*SZ).fill(-1), q = [sz*SX + sx]; prev[q[0]] = q[0]; let h = 0; const goal = tz*SX + tx;
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    while (h < q.length){ const c = q[h++]; if (c === goal) break; const cx = c % SX, cz = (c - cx)/SX, ch = H[c];
      for (const [dx, dz] of D){ const nx = cx + dx, nz = cz + dz, nh = hAt(nx, nz); if (!canStep(ch, nh)) continue; if (dx && dz && (!canStep(ch, hAt(cx + dx, cz)) || !canStep(ch, hAt(cx, cz + dz)) || nh !== ch)) continue;
        const n = nz*SX + nx; if (prev[n] >= 0) continue; prev[n] = c; q.push(n); }
      const lk = LADE.get(c); if (lk) for (const n of lk) if (prev[n] < 0){ prev[n] = c; q.push(n); } }
    if (prev[goal] < 0) return null; const out = []; let c = goal; while (c !== prev[c]){ out.push([c % SX + .5, Math.floor(c/SX) + .5]); c = prev[c]; } return out.reverse(); }
  /* 🔦 블록 광선 */
  function ray(ox, oy, oz, dx, dy, dz, max, win){   // win = 1이면 🪟 창문에도 막혀요 (보통은 물감이 창문을 지나가요)
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz), tdx = Math.abs(1/(dx || 1e-9)), tdy = Math.abs(1/(dy || 1e-9)), tdz = Math.abs(1/(dz || 1e-9));
    let tx = (sx > 0 ? x + 1 - ox : ox - x)*tdx, ty = (sy > 0 ? y + 1 - oy : oy - y)*tdy, tz = (sz > 0 ? z + 1 - oz : oz - z)*tdz, t = 0, n = [0, 0, 0];
    for (let i = 0; i < 400; i++){
      if (x < 0 || z < 0 || x >= SX || z >= SZ) return null;
      if (y < SY && solid(x, y, z) && (win || get(x, y, z) !== B.WIN)) return {d: t, x, y, z, n};
      if (tx < ty && tx < tz){ x += sx; t = tx; tx += tdx; n = [-sx, 0, 0]; } else if (ty < tz){ y += sy; t = ty; ty += tdy; n = [0, -sy, 0]; } else { z += sz; t = tz; tz += tdz; n = [0, 0, -sz]; }
      if (t > max || y > SY + 2) return null; }
    return null; }

  /* ======================= 👥 선수 ======================= */
  const R = .3, HT = 1.8, HTC = 1.25, EYE = 1.6, EYEC = 1.1, GRAV = 24, JUMP = 8.6, WALKV = 4.6, RUNV = 6.6;
  const eyeOf = a => a.y + (a.cr ? EYEC : EYE);
  const see = (a, b) => { const ax = a.x, ay = eyeOf(a), az = a.z, bx = b.x - ax, by = b.y + (b.cr ? .8 : 1.2) - ay, bz = b.z - az, d = Math.hypot(bx, by, bz); return !ray(ax, ay, az, bx/d, by/d, bz/d, d); };
  const GUN = Object.fromEntries(FPG.GUN.map(g => [g.k, g])); GUN.sn = FPG.SN;
  FPG.MELEE.forEach(m => { GUN["m_" + m.k] = Object.assign({mag: 1, sp: 0, rl: 1, zoom: 72, kick: 0, hd: 1}, m, {k: "m_" + m.k, mk: m.k, mel: 1}); });   // 🔪 근접 무기도 같은 '손에 든 것' 목록에 (m_칼이름)
  const melOf = a => "m_" + (a.look && FPG.item("mel", a.look.mel) ? a.look.mel : "knife");
  const TEAM = [{n: "빨강 팀", e: "🔴", c: "#ff4d4f", c3: 0xff4d4f}, {n: "파랑 팀", e: "🔵", c: "#339af0", c3: 0x339af0}];
  const LV = [{n: "쉬움", acc: .075, react: 45, turn: .07, me: .55, rng: 28}, {n: "보통", acc: .05, react: 30, turn: .1, me: .75, rng: 34}, {n: "어려움", acc: .03, react: 18, turn: .14, me: 1, rng: 42}];
  const TIME = 5*60*60;   // ⏱ 기본 5분 · 실제 판은 목표에 따라 5~15분 (FPM.mins)
  const O = NG.opt || {}, party = O.party || null, myIdx = party === "guest" ? (O.idx | 0) : 0;
  /* 👥 팀 인원 · 빈자리 채우기: 혼자는 고른 값 · 온라인은 방장이 seed에 함께 넣어 보내요 (seed = ((r·2 + 사람끼리만)·7 + 팀 인원)·맵 수 + 맵) */
  const BL = O.bl && !Array.isArray(O.bl) ? O.bl : {tm: O.bl}, oldHost = party === "guest" && BL.v !== FP_NET;   // 방장 기기가 다른 버전이면 알려요
  const SQ = O.seed ? Math.floor(O.seed/MAPS.length) : 0, TS = Math.min(6, Math.max(1, (O.ts | 0) || (SQ % 7) || 4)), FILL = O.fill != null ? !!O.fill : !(Math.floor(SQ/7) % 2);
  let outbox = [], oseq = party === "guest" ? Date.now() - 1.7e12 : 0,   // 🔁 다시 들어온 친구: 번호를 '지금 시각'부터 → 방장이 예전 판에서 받은 번호보다 커서 쏜 것·맞힌 것이 무시되지 않아요
      lastQ = {}, EVQ = [], TRQ = [], GRQ = [], sendT = 0, myLife = -1, inN = {}, gpV = -1;
  let A = [], me = null, lv = 1, goal = 150, mode = "dom", tLeft = TIME, sc = [0, 0], state = "menu", feed = [], msgs = [], streak = 0, lastKillT = -999, frame = 0, kills = 0, deaths = 0, heads = 0, caps = 0, hitT = 0, dmgT = 0, dmgDir = 0, endT = 0;
  let ZN = [], capT = 0, msgV = 0;
  const SPAWN = [[3, 22], [3, 35], [6, 25], [6, 32], [9, 22], [9, 35], [2, 28], [11, 29], [8, 16], [8, 41]];
  function spawnAt(a){ const L = SPAWN.map(([x, z]) => a.team ? [mx(x) + .5, z + .5] : [x + .5, z + .5]).filter(([x, z]) => !A.some(b => b !== a && b.alive && Math.hypot(b.x - x, b.z - z) < 1)); const P = L.length ? L : SPAWN.map(([x, z]) => a.team ? [mx(x) + .5, z + .5] : [x + .5, z + .5]), p = P[Math.floor(Math.random()*P.length)];   // 자리가 꽉 차도 꼭 '우리 팀' 기지에서
    a.life = (a.life || 0) + 1; a.x = p[0]; a.z = p[1]; a.y = 1; a.vx = a.vy = a.vz = 0; a.hp = 100; a.alive = true; a.inv = 180;   /* 🛡️ 다시 출동하면 3초 동안 물감이 안 묻어요 */ a.yaw = a.team ? -Math.PI/2 : Math.PI/2; a.pitch = 0; a.cr = false;
    if (a.me && a.pri && GUN[a.pri] && a.w !== a.pri){ a.w = a.pri; G3.gun(); }   // 🔫 탈락했을 때 고른 총으로 출동
    a.wa = {}; a.ammo = GUN[a.w].mag; a.rl = 0; a.path = null; a.tg = null; a.goalZ = null; a.bombs = bombN(a); a.thT = 0; }
  const botLook = (team, i) => { const L = FPG.ANI, s = FPG.SUIT, g = ["rf", "rf", "smg", "sg", "burst", "rev"], r = (n, k) => (i*7 + team*13 + k) % n;   // 🤖 컴퓨터도 여러 모습 (강한 갑옷은 안 입어요)
    return {ani: L[r(L.length, 3)].k, suit: s[r(6, 1)].k, gun: lv >= 2 ? g[r(6, 0)] : g[r(3, 2)], skin: "team", helm: ["basic", "beret", "cap", "none", "santa"][r(5, 4)], armor: ["vest", "light", "vest"][r(3, 5)], acc: FPG.ACC[r(FPG.ACC.length, 6)].k}; };
  function mkActor(team, i, ix, sid){ const hum = sid != null, look = hum ? (ix === myIdx ? FPG.eq(sid) : Object.assign({}, FPG.def)) : botLook(team, i), an = FPG.item("ani", look.ani) || FPG.ANI[0];
    const a = {team, i, ix, hum, bot: !hum, me: ix === myIdx && hum, sid, life: 0, look, st: FPG.stats(look.ani, hum && ix === myIdx ? FPG.lvOf(sid, look.ani) : 1), lk: FPG.lk(look), ani: an.e, name: hum ? who(noOf_(sid)) : `🤖 ${an.n}`, pri: look.gun, w: look.gun, k: 0, d: 0, fcd: 0, onG: false, mv: 0, step: 0, think: i*3, seenT: 0, strafe: 1, strT: 0, stT: 0, lx: 0, lz: 0};
    spawnAt(a); return a; }
  function setLook(a, lk){ if (!lk || lk === a.lk) return; a.lk = lk; a.look = FPG.unlk(lk); a.st = FPG.stats(a.look.ani, 1); const an = FPG.item("ani", a.look.ani) || FPG.ANI[0]; a.ani = an.e; a.pri = GUN[a.look.gun] ? a.look.gun : "rf"; if (a.w !== "sn") a.w = a.pri; G3.unchar(a); }
  const ht = a => a.cr ? HTC : HT;
  function collide(x, y, z, h = HT){ for (let ix = Math.floor(x - R); ix <= Math.floor(x + R); ix++) for (let iy = Math.floor(y); iy <= Math.floor(y + h - .01); iy++) for (let iz = Math.floor(z - R); iz <= Math.floor(z + R); iz++) if (solid(ix, iy, iz)) return true; return false; }
  function physics(a, wx, wz, jump){
    const h = ht(a), L = a.zb ? null : ladAt(a);   // 🧟 (2026.12.24) 좀비는 사다리를 안 타요 (트리 꼭대기 같은 데 올라가 숨어 버려서)
    if (L){ const sp = Math.hypot(wx, wz), into = sp > .1 ? (wx*L.dx + wz*L.dz)/sp : 0;   // 🪜 벽 쪽 = 올라가기 · 반대쪽·앉기 = 내려가기 · 가만히 = 매달리기
      a.vy = into > .3 || jump ? CLIMB : into < -.3 || a.cr ? -CLIMB : 0; a.lad = 1;
      if (into > 0 && a.y < L.top - 1.02){ const n = wx*L.dx + wz*L.dz; wx -= L.dx*n; wz -= L.dz*n; }   // 꼭대기 전에는 벽으로 파고들지 않아요
      if (into < -.3 && !a.onG){ wx *= .15; wz *= .15; } }
    else a.lad = 0;
    if (!a.zb && !L && a.onG && TRP.length && ZOM()){ const tr = trapAt(Math.floor(a.x), Math.floor(a.z)); if (tr && tr.k === 2 && Math.abs(tr.y - a.y) < .3){ a.vy = 13.6; a.onG = false; jump = false; if (a.me) try { tone(300, 1100, .22, "triangle", .07); } catch(e) {} } }   // 🦘 튕김판: 높이 뛰어요
    a.vx = wx; a.vz = wz; if (!L && jump && a.onG){ a.vy = JUMP*(a.st ? a.st.jmp : 1); a.onG = false; }
    if (!L){ a.vy -= GRAV/60; if (a.vy < -30) a.vy = -30; }
    /* 🪜 한 칸 높이는 저절로 올라가요 (로블록스처럼) */
    const tryStep = (nx, nz) => { if (!(a.onG || a.vy > -2)) return false; const ty = Math.floor(a.y + .001) + 1; if (ty - a.y > 1.05 || collide(nx, ty, nz, h) || collide(a.x, ty, a.z, h)) return false; a.y = ty; a.vy = Math.max(a.vy, 0); return true; };
    const nx = a.x + a.vx/60; if (!collide(nx, a.y, a.z, h)) a.x = nx; else if (tryStep(nx, a.z)) a.x = nx; else a.hitWall = 1;
    const nz = a.z + a.vz/60; if (!collide(a.x, a.y, nz, h)) a.z = nz; else if (tryStep(a.x, nz)) a.z = nz; else a.hitWall = 1;
    const ny = a.y + a.vy/60; if (!collide(a.x, ny, a.z, h)){ a.y = ny; a.onG = false; } else { if (a.vy < 0){ a.y = Math.floor(ny) + 1; a.onG = true; } a.vy = 0; }
    if (a.y < -5) spawnAt(a); }
  const gearSpd = a => ((FPG.item("armor", a.look.armor) || {}).spd || 1)*((FPG.item("helm", a.look.helm) || {}).spd || 1);
  function setCr(a, v){ if (a.cr === v) return; if (!v && collide(a.x, a.y, a.z, HT)) return; a.cr = v; }

  /* ======================= 🎨 쏘기 ======================= */
  function hitActor(ox, oy, oz, dx, dy, dz, maxD, shooter){
    let best = null;
    for (const b of A){ if (!b.alive || b === shooter || b.team === shooter.team) continue; const k = b.zs || 1, bh = (b.cr ? .95 : 1.45)*k, w0 = .34*k, w1 = .28*k;
      const boxes = [[b.x - w0, b.y, b.z - w0, b.x + w0, b.y + bh, b.z + w0, 0], [b.x - w1, b.y + bh, b.z - w1, b.x + w1, b.y + bh + .53*k, b.z + w1, 1]];
      for (const [x0, y0, z0, x1, y1, z1, hd] of boxes){ let tmin = 0, tmax = maxD, ok = true; const Oa = [ox, oy, oz], D = [dx, dy, dz], L = [x0, y0, z0], H = [x1, y1, z1];
        for (let k = 0; k < 3 && ok; k++){ if (Math.abs(D[k]) < 1e-9){ if (Oa[k] < L[k] || Oa[k] > H[k]) ok = false; continue; } let t1 = (L[k] - Oa[k])/D[k], t2 = (H[k] - Oa[k])/D[k]; if (t1 > t2) [t1, t2] = [t2, t1]; tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) ok = false; }
        if (ok && (!best || tmin < best.d - (hd ? .05 : 0))) best = {d: tmin, b, hd}; } }
    return best; }
  const r2 = v => Math.round(v*100)/100;
  function q(e){ outbox.push([++oseq, ...e]); if (outbox.length > 80) outbox.shift(); }
  /* 🔪 근접 공격: 앞쪽 가까운 적 한 명 · 벽 너머는 안 돼요 · 🎯 등 뒤에서 치면 1.5배 */
  function melee(a){ const W = GUN[a.w]; if (a.fcd > 0 || !a.alive) return false; a.fcd = W.cd; a.shotT = frame; a.swT = frame;
    const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), oy = eyeOf(a) - .3; let best = null, bd = 1e9;
    for (const b of A){ if (b === a || !b.alive || b.team === a.team) continue; const zs = b.zs || 1, dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || .001, d = L - .3*zs;
      if (d > W.rng) continue; const dy = b.y + .9*zs - oy; if (Math.abs(dy) > 1.5 + .5*zs) continue;
      if (L > .7 && (dx*fx + dz*fz)/L < W.arc) continue;
      if (L > .5 && ray(a.x, oy, a.z, dx/L, dy/Math.max(L, .5)*.6, dz/L, Math.max(0, L - .45))) continue;
      if (d < bd){ bd = d; best = b; } }
    if (party === "host") TRQ.push([a.ix, 0, 0, 0, 2]); else if (party === "guest" && a.me) q(["s"]);
    if (a.me){ try { tone(300, 120, .09, "triangle", .05); } catch(e) {} }
    if (best){ const b = best, dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, n = [dx/L, dz/L], back = Math.sin(b.yaw)*n[0] + Math.cos(b.yaw)*n[1] > .45, dmg = Math.min(100, W.dmg*(back ? 1.5 : 1));
      const hx = b.x - n[0]*.3, hy = b.y + 1.1*(b.zs || 1), hz = b.z - n[1]*.3;
      if (party === "guest" && a.me){ if (!(b.inv > 0)){ q(["h", b.ix, dmg, 0, r2(n[0]), r2(n[1])]); hitT = back ? 14 : 10; hitSnd(back); } }
      else { damage(b, dmg, a, false, n); if (W.kb && b.alive && !b.zb){ b.kbx = (b.kbx || 0) + n[0]*W.kb*.12; b.kbz = (b.kbz || 0) + n[1]*W.kb*.12; } }
      G3.splat(hx, hy, hz, TEAM[a.team].c3, a.me ? 4 : 8);
      if (a.me){ try { tone(back ? 160 : 220, 70, .14, "square", .07); } catch(e) {} if (back){ say("🎯 등 뒤 공격! 더 세게!", "#ffe066"); msgV++; } } }
    return true; }
  function fire(a, cont){
    const W = GUN[a.w]; if (W && W.mel) return melee(a);
    if (a.rl > 0 || (!cont && a.fcd > 0) || !a.alive) return false;
    if (a.ammo <= 0){ a.bq = 0; reload(a); return false; }
    a.ammo--; a.fcd = W.cd; a.shotT = frame; if (W.burst && !cont){ a.bq = W.burst - 1; a.bt = 4; }   // 🎯 3점사: 나머지 두 발은 조금 뒤에
    if (W.proj != null){ launch(a, W.proj, a.yaw + (Math.random() - .5)*W.sp, a.pitch + (Math.random() - .5)*W.sp);   // 🚀🧨 날아가는 폭탄을 쏘는 총
      if (a.me){ recoil += W.kick*stOf(a).kick; flash = 6; sfxShot(a.w); if (a.ammo === 0) setTimeout(() => reload(a), 120); } else if (me && Math.hypot(a.x - me.x, a.z - me.z) < 26) farShot();
      return true; }
    const sp = a.me ? W.sp*(scoped && W.scope ? .2 : scoped ? .6 : 1)*(a.mv > .5 ? 2 : 1)*(a.onG ? 1 : 2.5)*(a.cr ? .55 : 1)*stOf(a).sp : LV[lv].acc*(W.scope ? .6 : 1)*(a.cr ? .8 : 1)*stOf(a).sp + (W.pel ? W.sp*.6 : 0);
    const n = W.pel || 1, ox = a.x, oy = eyeOf(a), oz = a.z; let tr = null;
    for (let p = 0; p < n; p++){ const yaw = a.yaw + (Math.random() - .5)*2*sp, pit = a.pitch + (Math.random() - .5)*2*sp;
      const dx = Math.sin(yaw)*Math.cos(pit), dy = Math.sin(pit), dz = Math.cos(yaw)*Math.cos(pit), mxD = W.rng || 90;
      const wall = ray(ox, oy, oz, dx, dy, dz, mxD), wd = wall ? wall.d : mxD, h = hitActor(ox, oy, oz, dx, dy, dz, wd, a);
      const end = h ? h.d : wd, ex = ox + dx*end, ey = oy + dy*end, ez = oz + dz*end, dmg = W.dmg*(h && h.hd ? W.hd : 1);
      if (p < 3){ G3.tracer(a, ex, ey, ez, n > 1); if (p === 0) tr = [ex, ey, ez]; }
      if (party === "guest" && a.me){ if (h && h.b.alive && !(h.b.inv > 0)){ q(["h", h.b.ix, dmg, h.hd ? 1 : 0, r2(dx), r2(dz)]); hitT = h.hd ? 14 : 9; hitSnd(h.hd); G3.splat(ex, ey, ez, TEAM[a.team].c3, 6); } else if (wall) G3.decal(ex, ey, ez, wall.n, TEAM[a.team].c3); }
      else if (h){ damage(h.b, dmg, a, h.hd, [dx, dz]); G3.splat(ex, ey, ez, TEAM[a.team].c3, 6); }
      else if (wall){ G3.decal(ex, ey, ez, wall.n, TEAM[a.team].c3); if (ZOM() && p === 0) blockShot(wall.x, wall.y, wall.z, a); } }
    if (tr){ if (party === "host") TRQ.push([a.ix, r2(tr[0]), r2(tr[1]), r2(tr[2]), n > 1 ? 1 : 0]); if (party === "guest" && a.me) q(["f", r2(tr[0]), r2(tr[1]), r2(tr[2]), n > 1 ? 1 : 0]); }
    if (a.me){ recoil += W.kick*stOf(a).kick; flash = 4; sfxShot(a.w); if (a.ammo === 0) setTimeout(() => reload(a), 120); }
    else if (me && Math.hypot(a.x - me.x, a.z - me.z) < 26) farShot();
    return true; }
  function burstTick(a){ if (a.bq > 0 && --a.bt <= 0){ a.bt = 4; a.bq--; fire(a, true); } }
  function reload(a){ if (GUN[a.w].mel || a.rl > 0 || a.ammo === GUN[a.w].mag) return; a.rl = Math.round(GUN[a.w].rl*stOf(a).rl*(zHas(a, 3) ? .7 : 1)); if (a.me){ tone(500, 700, .06, "triangle", .05); tone(700, 500, .06, "triangle", .05, .5); } }
  let farT = -9; const farShot = () => { if (frame - farT < 5) return; farT = frame; try { tone(260, 120, .05, "square", .018); } catch(e) {} };   // ⚡ 소리를 몰아서 만들면 기기가 버벅여요
  const hitSnd = hd => tone(hd ? 1500 : 1100, hd ? 1900 : 1300, .05, "sine", .08);
  function damage(b, d, a, hd, dir){
    if (!b.alive || b.inv > 0) return; if (b.hum && a.bot) d *= LV[lv].me; if (b.cr) d *= .9;
    const gear = FPG.item(hd ? "helm" : "armor", hd ? b.look.helm : b.look.armor); if (gear && gear.red) d *= 1 - gear.red;   // ⛑️ 투구 · 🦺 갑옷
    if (b.bsh > frame) d *= .7;   // 🫧 방울 방패
    if (ZOM()){ if (b.zb) d *= zPow(a); else { d *= 1 - Math.min(.4, .015*((b.zl || 1) - 1)); b.lhT = frame; } }   // ⭐ 레벨이 오르면 더 세고 덜 아파요
    b.hp -= d; b.hitT = 8;
    if (b.zb && dir){ const kb = Math.min(4, d*.075)*ZT[b.zt].kb; b.kbx += dir[0]*kb; b.kbz += dir[1]*kb; }   // 💥 맞으면 뒤로 밀려나요
    if (party === "host" && b.hum && !b.me) EVQ.push(["d", b.ix, a.ix]);
    if (a.me){ hitT = hd ? 14 : 9; hitSnd(hd); }
    if (b.me){ dmgT = 26; dmgDir = Math.atan2(-dir[0], -dir[1]); try { tone(200, 120, .1, "sawtooth", .06); } catch(e) {} }
    if (!b.me && !b.tg) b.tg = a;
    if (b.hp <= 0){ b.alive = false; b.hp = 0; b.respT = b.zb ? 1e9 : FP_RESP; b.d++; a.k++; if (a.hum && b.hum && a !== b){ a.hk = (a.hk || 0) + 1; b.hd = (b.hd || 0) + 1; } if (mode === "tdm") sc[a.team]++; if (party === "host") EVQ.push(["k", a.ix, b.ix, hd ? 1 : 0]); killed(a, b, hd); if (b.zb && ZOM()) zDeath(b, a); } }
  function killed(a, b, hd){
    G3.pop(b); G3.kfx(b, a.look && a.look.kfx, a.team); feed.unshift({a, b, hd, w: boomW || a.w, t: 300}); feed.length = Math.min(feed.length, 5); msgV++;
    if (a.me){ kills++; if (hd) heads++; streak = frame - lastKillT < 260 ? streak + 1 : 1; lastKillT = frame;
      const SN = ["", "", "🔥 더블 탈락!", "🔥🔥 트리플 탈락!", "⚡ 쿼드라 탈락!!", "🌈 페인트 대폭발!!!"];
      say(b.zb ? (b.zt === 8 ? "🐲 좀비 왕을 물리쳤어요!!!" : b.zt === 3 ? "👑 대장 좀비를 물리쳤어요!!" : b.zt === 9 ? "💰 황금 좀비를 잡았어요!" : hd ? "🎯 헤드샷! 좀비 막기!" : "🧟 좀비를 막았어요!") : hd ? "🎯 헤드샷!" : "🎨 탈락시켰어요!", "#ffe066", ZBOSS(b.zt) || b.zt === 9 ? 1 : 0); if (streak >= 2) say(SN[Math.min(5, streak)], "#ff922b", 1); try { SFX.gold(); } catch(e) {} }
    if (b.me){ deaths++; streak = 0; scoped = false; gpV = -1; try { if (document.pointerLockElement) document.exitPointerLock(); } catch(e) {} say(`😵 ${a.ani} ${a.name}에게 탈락! 6초 뒤 다시 출동`, "#ffa8a8"); } }
  function hurt(a){ dmgT = 26; dmgDir = Math.atan2(a.x - me.x, a.z - me.z); try { tone(200, 120, .1, "sawtooth", .06); } catch(e) {} }
  function say(t, c = "#fff", big = 0){ msgs.push({t, c, big, k: 120}); if (msgs.length > 3) msgs.shift(); msgV++; }
  function sfxShot(w){ try { if (w === "laser"){ tone(1800, 900, .05, "sine", .04); return; } if (w === "flame"){ if (frame % 4 === 0) tone(140, 90, .08, "sawtooth", .03); return; } if (w === "rpg" || w === "gl"){ tone(220, 70, .2, "sawtooth", .07); tone(90, 50, .25, "square", .05); return; }
    if (w === "xbow"){ tone(700, 200, .08, "triangle", .06); return; } if (w === "dbl" || w === "lever"){ tone(200, 60, .16, "sawtooth", .08); tone(900, 300, .05, "square", .05); return; } if (w === "bee"){ tone(640, 300, .03, "square", .028); return; }
    if (w === "sn"){ tone(180, 60, .22, "sawtooth", .07); tone(900, 300, .08, "square", .04); } else if (w === "sg"){ tone(150, 50, .18, "sawtooth", .08); tone(600, 200, .06, "square", .05); } else if (w === "smg" || w === "mini"){ tone(w === "mini" ? 380 : 520, 220, .035, "square", .03); } else if (w === "rev" || w === "dmr"){ tone(260, 90, .12, "sawtooth", .06); tone(1200, 400, .04, "square", .04); } else { tone(420, 160, .05, "square", .045); tone(1600, 600, .02, "sine", .03); } } catch(e) {} }

  /* ======================= 💣 폭탄 · 🚀 날아가는 탄 (2026.12.11) =======================
     G 키 · 📱 💣 단추로 던져요(출동할 때마다 2개) · 🚀 바주카 · 🧨 유탄 발사기도 같은 방식으로 날아가요.
     - 모든 기기가 같은 출발점·속도로 똑같이 날려서 보여 줘요 · 🎯 '누가 맞았나'는 방장 기기(혼자면 내 기기)만 정해요
     - 벽 뒤에 숨으면 안 맞아요 · 가운데에 가까울수록 많이 묻어요 · 우리 팀·나 자신은 안 묻어요 */
  const BOMBN = 2, bombN = a => zHas(a, 10) ? 4 : BOMBN;
  const PK = [{fuse: 120, r: 4.2, dmg: 85, b: .42, g: 22, spd: 15, col: 0x343a40},                       // 0 💣 물감 수류탄
              {imp: 1, r: 3.3, dmg: 75, g: 22, spd: 16, col: 0xe03131},                                  // 1 💥 충격 폭탄
              {stick: 1, fuse: 90, r: 3.6, dmg: 82, g: 22, spd: 15, col: 0x94d82d},                     // 2 🍯 끈끈이
              {fuse: 100, r: 2.8, dmg: 48, b: .42, g: 22, spd: 15, col: 0x9775fa, kids: 5},             // 3 🎆 불꽃 폭탄
              {fuse: 180, r: 5.3, dmg: 95, b: .28, g: 22, spd: 11, col: 0xc92a2a},                       // 4 🧨 다이너마이트
              {fuse: 120, r: 4.2, dmg: 85, b: .42, g: 22, spd: 15, col: 0xffffff, rb: 1},                // 5 🌈 무지개 폭탄
              {imp: 1, r: 3.4, dmg: 92, g: 0, spd: 26, col: 0x868e96, rocket: 1, life: 150},            // 6 🚀 바주카
              {imp: 1, r: 2.9, dmg: 70, g: 16, spd: 22, col: 0x5c940d},                                  // 7 🧨 유탄
              {fuse: 32, r: 2.2, dmg: 36, b: .4, g: 22, spd: 0, col: 0xda77f2}];                         // 8 (불꽃 폭탄 조각)
  const BKI = {frag: 0, impact: 1, sticky: 2, cluster: 3, dyn: 4, rainbow: 5};
  let PJ = [], boomW = null;
  const rngOf = sd => () => (sd = (sd*16807) % 2147483647)/2147483647;
  function spawnProj(a, k, ox, oy, oz, vx, vy, vz, sd, real){ const K = PK[k]; if (!K || !a) return;
    PJ.push({a, k, K, x: ox, y: oy, z: oz, vx, vy, vz, t: 0, stuck: 0, real, sd: sd | 0, dead: 0}); }
  /* 던지기·쏘기: 보는 방향으로 (던질 땐 살짝 위로) */
  function launch(a, k, yaw, pit){ const K = PK[k], up = K.g ? .16 : 0, p2 = Math.min(1.35, pit + up), sp = K.spd;
    const dx = Math.sin(yaw)*Math.cos(p2), dy = Math.sin(p2), dz = Math.cos(yaw)*Math.cos(p2), ox = a.x + Math.sin(yaw)*.35, oy = eyeOf(a) - .1, oz = a.z + Math.cos(yaw)*.35;
    let sx = ox, sy = oy, sz = oz; if (solid(Math.floor(sx), Math.floor(sy), Math.floor(sz))){ sx = a.x; sz = a.z; }   // 벽에 딱 붙어서 던져도 벽 속에서 시작하지 않게
    const v = [r2(dx*sp), r2(dy*sp), r2(dz*sp)], o = [r2(sx), r2(sy), r2(sz)], sd = 1 + Math.floor(Math.random()*1e6);
    spawnProj(a, k, o[0], o[1], o[2], v[0], v[1], v[2], sd, party !== "guest");
    if (party === "guest" && a.me) q(["g", k, ...o, ...v, sd]); else if (party === "host") GRQ.push([a.ix, k, ...o, ...v, sd]); }
  function throwBomb(a, pitOverride){ if (!a || !a.alive || state !== "play" || (a.bombs | 0) <= 0 || a.thT > frame) return false;
    a.bombs--; a.thT = frame + 40; const k = a.bot ? 0 : (BKI[(a.look && a.look.bomb) || "frag"] || 0);
    launch(a, k, a.yaw, pitOverride != null ? pitOverride : a.pitch);
    if (a.me){ try { tone(500, 200, .12, "triangle", .05); } catch(e) {} say(`${(FPG.item("bomb", a.look.bomb) || FPG.BOMB[0]).e} 던졌어요! (남은 폭탄 ${a.bombs})`, "#ffd8a8"); msgV++; }
    return true; }
  function projStep(){ if (!PJ.length) return;
    for (const p of PJ){ if (p.dead) continue; const K = p.K; p.t++;
      if (!p.stuck){ for (let s2 = 0; s2 < 2; s2++){ p.vy -= K.g/120; let hit = 0;
          const nx = p.x + p.vx/120; if (solid(Math.floor(nx), Math.floor(p.y), Math.floor(p.z))){ hit = 1; if (K.b){ p.vx = -p.vx*K.b; p.vz *= .85; } else p.vx = 0; } else p.x = nx;
          const nz = p.z + p.vz/120; if (solid(Math.floor(p.x), Math.floor(p.y), Math.floor(nz))){ hit = 1; if (K.b){ p.vz = -p.vz*K.b; p.vx *= .85; } else p.vz = 0; } else p.z = nz;
          const ny = p.y + p.vy/120; if (solid(Math.floor(p.x), Math.floor(ny), Math.floor(p.z))){ hit = 1; if (K.b){ p.vy = Math.abs(p.vy) < 2.2 ? 0 : -p.vy*K.b; p.vx *= .72; p.vz *= .72; } else p.vy = 0; } else p.y = ny;
          if (hit){ if (K.imp){ boom(p); break; } if (K.stick){ p.stuck = 1; p.vx = p.vy = p.vz = 0; break; } }
          if (p.y < -3){ p.dead = 1; break; } }
        if (!p.dead && K.imp) for (const b of A){ if (!b.alive || b === p.a || b.team === p.a.team) continue;
          if (Math.abs(b.x - p.x) < .45*(b.zs || 1) && Math.abs(b.z - p.z) < .45*(b.zs || 1) && p.y > b.y && p.y < b.y + (b.cr ? 1.3 : 1.95)*(b.zs || 1)){ boom(p); break; } } }
      if (!p.dead && ((K.fuse && p.t >= K.fuse) || (K.life && p.t >= K.life))) boom(p); }
    PJ = PJ.filter(p => { if (p.dead){ G3.unproj(p); return false; } return true; }); }
  function boom(p){ if (p.dead) return; p.dead = 1; const K = p.K, x = p.x - (p.vx || 0)*.01, y = p.y + .05, z = p.z - (p.vz || 0)*.01, a = p.a, col = TEAM[a.team].c3;
    G3.boom(x, y, z, K.r, col, K.rb || (a.look && a.look.bomb === "rainbow" && p.k === 0));
    if (me){ const d = Math.hypot(x - me.x, y - me.y, z - me.z); if (d < 45) try { const v = Math.max(.15, 1 - d/45); tone(140, 40, .42, "sawtooth", .11*v); tone(70, 30, .5, "square", .07*v); } catch(e) {} }
    if (K.kids){ const R = rngOf(p.sd); for (let i = 0; i < K.kids; i++){ const an = i/K.kids*Math.PI*2 + R(), s3 = 4 + R()*3; spawnProj(a, 8, x, y + .2, z, Math.cos(an)*s3, 5 + R()*3, Math.sin(an)*s3, 0, p.real); } }
    if (!p.real) return;
    if (ZOM()){ const R_ = Math.ceil(K.r); for (let X = Math.floor(x) - R_; X <= Math.floor(x) + R_; X++) for (let Y = Math.max(1, Math.floor(y) - R_); Y <= Math.floor(y) + R_; Y++) for (let Z = Math.floor(z) - R_; Z <= Math.floor(z) + R_; Z++) if (get(X, Y, Z) === B.TNT && Math.hypot(X + .5 - x, Y + .5 - y, Z + .5 - z) < K.r) tntGo(X, Y, Z, a, 6); }   // 💣 폭탄으로 🛢️ 드럼통도 펑
    boomW = "bomb"; let hitAny = 0;
    for (const b of A){ if (!b.alive || b.team === a.team || b === a) continue; const cy = b.y + (b.cr ? .6 : .9)*(b.zs || 1), dx = b.x - x, dy = cy - y, dz = b.z - z, d = Math.hypot(dx, dy, dz);
      if (d > K.r + .3*(b.zs || 1)) continue; if (d > .4 && ray(x, y, z, dx/d, dy/d, dz/d, d - .3)) continue;   // 🧱 벽 뒤는 안전해요
      const hd = Math.max(0, Math.min(1, d/K.r)); damage(b, K.dmg*(1 - .72*hd), a, false, d > .01 ? [dx/d, dz/d] : [0, 0]); hitAny = 1; }
    boomW = null;
    if (hitAny){ if (a.me){ hitT = 10; hitSnd(0); } else if (party === "host" && a.hum && !a.bot) EVQ.push(["x", a.ix]); } }
  /* 🤖 컴퓨터가 던질 때: 거리에 맞춰 던지는 각도 */
  function throwAngle(d, v, g){ const s = Math.min(1, g*d/(v*v)); return .5*Math.asin(s) - .16; }

  /* ======================= 🏳️ 점령지 ======================= */
  function zoneIn(a, z){ return a.alive && Math.hypot(a.x - z.x, a.z - z.z) < z.r && Math.abs(a.y - z.y) < 2.2; }
  function zonesStep(){
    for (const z of ZN){ const n = [0, 0]; for (const a of A) if (zoneIn(a, z)) n[a.team]++; z.cnt = n;
      const was = z.own, d = n[0] && !n[1] ? 1 : n[1] && !n[0] ? -1 : 0, cnt = Math.max(n[0], n[1]);
      if (d){ const rate = .5*(1 + .5*(Math.min(3, cnt) - 1)); z.cap = Math.max(-100, Math.min(100, z.cap + d*rate)); }
      else if (!n[0] && !n[1] && z.own < 0 && z.cap) z.cap -= Math.sign(z.cap)*Math.min(Math.abs(z.cap), .25);   // 아무도 없으면 천천히 돌아가요
      if (z.cap >= 100) z.own = 0; else if (z.cap <= -100) z.own = 1; else if ((z.own === 0 && z.cap <= 0) || (z.own === 1 && z.cap >= 0)) z.own = -1;
      if (z.own !== was){ z.flash = 60; if (party === "host") EVQ.push(["z", ZN.indexOf(z), z.own]); zoneMsg(z, was); } }
    if (mode === "dom" && ++capT >= 60){ capT = 0; ZN.forEach(z => { if (z.own >= 0) sc[z.own]++; }); } }
  function zoneMsg(z, was = -1){ if (!me) return; if (z.own < 0){ say(`⚪ ${z.n} 점령지가 비었어요!`, "#e9ecef"); return; }
    const mine = z.own === me.team; say(mine ? `🏳️ ${z.n} 점령! ${TEAM[z.own].e}` : was === me.team ? `⚠️ ${z.n} 점령지를 빼앗겼어요!` : `⚠️ ${TEAM[z.own].e} 상대 팀이 ${z.n} 점령!`, mine ? "#69db7c" : "#ff8787", 1);
    if (mine && zoneIn(me, z)){ caps++; try { SFX.gold(); } catch(e) {} } else try { tone(mine ? 880 : 300, mine ? 1320 : 200, .2, "triangle", .07); } catch(e) {} }

  /* ======================= 🎁 바닥 아이템 (2026.12.09) =======================
     맵 곳곳(양 팀 똑같은 자리)에 떨어져 있어요. 밟으면 바로 써지고 잠시 뒤 다시 생겨요.
     ⚖️ 효과는 일부러 작게: 이기는 건 아이템이 아니라 조준·움직임이에요. 온라인에서는 방장 기기가 '누가 먹었나'를 정해요. */
  const ITYPE = [{k: "heal", e: "💚", n: "물감 지우개", d: "묻은 물감을 조금 지워요", c: 0x51cf66, cs: "#51cf66"},
                 {k: "ammo", e: "📦", n: "탄약 상자", d: "두 무기 탄창을 꽉 채워요", c: 0xffd43b, cs: "#ffd43b"},
                 {k: "spd", e: "👟", n: "번개 신발", d: "잠깐 조금 빨라져요", c: 0x74c0fc, cs: "#74c0fc"},
                 {k: "shield", e: "🫧", n: "방울 방패", d: "잠깐 물감을 덜 맞아요", c: 0xda77f2, cs: "#da77f2"}];
  const ICAND = [[20, 6], [22, 18], [19, 29], [29, 9], [28, 24], [33, 29], [24, 40], [29, 47]], IRESP = 1200, ST1 = {spd: 1, kick: 1, sp: 1, rl: 1, jmp: 1, lv: 1};
  let ITM = [];
  function itemsInit(){ ITM = []; const used = new Set();
    const near = (x, z) => { for (let r = 0; r < 5; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++){ const X = x + dx, Z = z + dz, k = Z*SX + X;
      if (X < 17 || X > 40 || Z < 1 || Z > SZ - 2 || hAt(X, Z) < 0 || LADM.has(k) || LADM.has(Z*SX + mx(X)) || used.has(k) || !path(3.5, 22.5, X + .5, Z + .5)) continue; used.add(k); return [X, Z]; } return null; };   // 우리 기지에서 걸어서 갈 수 있는 곳만
    ICAND.forEach(([x, z], i) => { const p = near(x, z); if (!p) return; [p[0], mx(p[0])].forEach(X => ITM.push({x: X + .5, z: p[1] + .5, y: hAt(X, p[1]), t: i % ITYPE.length, on: 1, rT: 0})); }); }
  function itemFx(a, t){ const k = ITYPE[t].k;
    if (k === "heal") a.hp = Math.min(100, a.hp + 40); else if (k === "ammo"){ a.wa = {}; a.ammo = GUN[a.w].mag; a.rl = 0; a.bombs = bombN(a); } else if (k === "spd") a.bspd = frame + 480; else if (k === "shield") a.bsh = frame + 360;
    if (a.me){ say(`${ITYPE[t].e} ${ITYPE[t].n}! ${ITYPE[t].d}`, ITYPE[t].cs); try { tone(660, 1320, .12, "triangle", .06); } catch(e) {} } }
  function itemsStep(){ for (let j = 0; j < ITM.length; j++){ const it = ITM[j];
      if (!it.on){ if (--it.rT <= 0) it.on = 1; continue; }
      for (const a of A){ if (!a.alive || a.zb || Math.abs(a.x - it.x) > .8 || Math.abs(a.z - it.z) > .8 || Math.abs(a.y - it.y) > 1.3) continue;
        it.on = 0; it.rT = IRESP; itemFx(a, it.t); if (party === "host") EVQ.push(["i", j, a.ix]); break; } } }
  const stOf = a => a.st || ST1, buffSpd = a => a.bspd > frame ? 1.15 : 1;

  /* ======================= 🧟 좀비 막기 (2026.12.09) =======================
     카운터 스트라이크 좀비모드를 우리 반에 맞게: 사람끼리 싸우지 않고 모두 한 팀! 파랑 기지 쪽에서 물감 좀비 떼가 몰려와요.
     🎁 우리 기지 보급 상자를 지키면서 정해진 파도를 모두 막으면 승리 · 상자가 무너지면 실패.
     - 좀비는 총이 없어요 · 가까이 와서 물감을 묻혀요 · 맞으면 뒤로 밀려나요(넉백) → 여럿이 함께 쏘면 다가오지 못해요
     - 🧟 물감 좀비 · 🏃 날쌘 좀비(2파도부터) · 🛡️ 뚱보 좀비(3파도부터) · 👑 대장 좀비(5번째 파도마다)
     - 같이 하는 사람이 많을수록 좀비 체력이 조금씩 늘어요 · 파도 사이 쉬는 시간에 모두 다시 일어나 물감을 채워요
     - 온라인: 방장 기기가 좀비를 움직이고, 친구 기기는 받아서 그려요 (좀비 자리는 처음부터 정해 둔 ZPOOL칸) */
  const ZOM = () => mode === "zom", ZPOOL = 34, ZMAXA = 18, CORE = 1500, CORE_P = [7.5, 28.5];
  /* 🧟 좀비 종류 (2026.12.11 더 많이) — col: 몸 빛깔 · from: 몇 번째 파도부터 · wt: 나올 확률 무게 */
  const ZT = [{n: "물감 좀비", e: "🧟", hp: 70, spd: 3.2, dmg: 12, s: 1, kb: 1, col: 0x7ed36f, ani: ["frog", "pig", "dog", "cat", "monkey", "bear", "sheep", "mouse"]},
              {n: "날쌘 좀비", e: "🏃", hp: 42, spd: 5.0, dmg: 8, s: .88, kb: 1.2, col: 0x7ed36f, from: 2, wt: .5, ani: ["fox", "rabbit", "deer", "chick"]},
              {n: "뚱보 좀비", e: "🛡️", hp: 260, spd: 2.3, dmg: 22, s: 1.28, kb: .45, col: 0x7ed36f, from: 3, wt: .3, ani: ["rhino", "elephant", "cow"]},
              {n: "대장 좀비", e: "👑", hp: 1300, spd: 2.9, dmg: 30, s: 1.75, kb: .15, col: 0x7ed36f, ani: ["trex"]},
              {n: "폭탄 좀비", e: "💥", hp: 55, spd: 3.7, dmg: 0, s: .95, kb: 1, col: 0xff7b3d, from: 4, wt: .22, ani: ["hedgehog", "raccoon"]},           // 가까이 오면 펑! 벽을 부숴요 · 멀리서 쏘면 좀비들끼리 펑
              {n: "침 좀비", e: "🤢", hp: 64, spd: 3.0, dmg: 10, s: .95, kb: 1, col: 0xc0eb75, from: 6, wt: .2, ani: ["croc", "shark"]},                // 멀리서 물감 침을 뱉어요
              {n: "점프 좀비", e: "🦘", hp: 70, spd: 3.9, dmg: 11, s: .9, kb: 1.1, col: 0x63e6be, from: 8, wt: .18, ani: ["zebra", "giraffe"]},          // 2칸 벽도 훌쩍 넘어요 → 3칸으로!
              {n: "굴착 좀비", e: "⛏️", hp: 130, spd: 2.8, dmg: 14, s: 1.05, kb: .7, col: 0xb08968, from: 10, wt: .18, ani: ["wolf", "panda", "koala"]},  // 벽을 아주 빨리 부숴요
              {n: "좀비 왕", e: "🐲", hp: 4200, spd: 2.4, dmg: 40, s: 2.25, kb: .06, col: 0xb197fc, ani: ["dragon"]},                                   // 10번째 파도마다 · 졸개 부르기 · 땅 쿵
              {n: "황금 좀비", e: "💰", hp: 180, spd: 4.8, dmg: 6, s: .92, kb: .9, col: 0xffd43b, ani: ["unicorn"]}];                                     // 잡으면 🧱 블록이 잔뜩
  /* ⭐ 성장 (2026.12.24 효석쌤 요청): 좀비를 잡고 · 블록을 캐고 · 지을수록 경험치 → 레벨 업! 이번 판 동안만 자라요.
     - 레벨마다 공격이 세지고(포탑·덫도 함께) 덜 아파요 · 몇몇 레벨에는 특별한 힘(ZPK)과 새 블록(BD.lv)이 열려요
     - 방장·혼자 기기가 계산하고 친구 기기는 받아요. 같은 자리에 놓았다 캤다 하는 경험치는 한 파도에 한 번만. */
  const ZLMAX = 50, zNeed = l => 10 + 6*l, zPow = a => ZOM() && a && !a.zb ? 1 + .07*((a.zl || 1) - 1) : 1, zHas = (a, l) => ZOM() && !!a && !a.zb && (a.zl || 1) >= l;
  const ZPK = {3: "🔄 물감을 더 빨리 채워요", 5: "⛏️ 블록을 두 개씩 캐요", 8: "💚 쉬면 체력이 저절로 차요", 10: "💣 폭탄을 네 개씩 들어요", 12: "💥 좀비 세 마리째마다 물감이 펑!", 20: "👑 포탑·치유·허수아비를 하나 더 지어요"};
  let XPC = new Set();
  function zXp(a, n){ if (party === "guest" || !ZOM() || !a || a.zb || a.team !== 0 || state !== "play") return; a.zx = (a.zx || 0) + n; a.zl = a.zl || 1; let up = 0;
    while (a.zl < ZLMAX && a.zx >= zNeed(a.zl)){ a.zx -= zNeed(a.zl); a.zl++; up = 1; if (a.me) zLvMsg(a.zl); }
    if (up){ if (a.alive) a.hp = 100; zLvFx(a); } }
  function zLvMsg(l){ const nb = BD.filter(d => d && d.lv === l).map(d => `${d.e} ${d.n}`).join(" · "); say(`⭐ 레벨 ${l}! 더 강해졌어요`, "#ffd43b", 1); if (ZPK[l]) say(ZPK[l], "#ffe066"); if (nb) say(`🔓 새 블록: ${nb}`, "#8ce99a"); }
  function zLvFx(a){ G3.splat(a.x, a.y + 1.2, a.z, 0xffd43b, 16); if (a.me){ a.ammo = GUN[a.w].mag; a.rl = 0; try { tone(660, 990, .12, "triangle", .07); tone(990, 1480, .16, "triangle", .07, .12); } catch(e) {} } }
  /* 🧱 지을 수 있는 것: c 드는 블록 수 · lv 열리는 레벨 · b 블록 / tr 바닥 덫 · mx 한 사람이 지을 수 있는 수 (순서 = 온라인 약속, 맨 뒤에만 더해요) */
  const BD = [null, {e: "🧱", n: "나무 벽", c: 1, lv: 1, b: B.WALL, t: "좀비 길을 막아요"},
    {e: "🌵", n: "가시 덫", c: 3, lv: 1, tr: 0, t: "밟은 좀비가 느려지고 다쳐요"},
    {e: "🪟", n: "창문 벽", c: 2, lv: 1, b: B.WIN, t: "우리 물감만 지나가요! 뒤에 숨어서 쏴요"},
    {e: "❄️", n: "얼음판", c: 3, lv: 2, tr: 1, t: "좀비가 아주 느려져요"},
    {e: "🪨", n: "돌벽", c: 3, lv: 3, b: B.STONE, t: "나무 벽보다 훨씬 튼튼해요"},
    {e: "🦘", n: "튕김판", c: 4, lv: 3, tr: 2, t: "좀비는 뒤로 튕기고 우리는 높이 뛰어요"},
    {e: "🛢️", n: "물감 드럼통", c: 4, lv: 4, b: B.TNT, t: "쏘면 펑! 좀비만 다쳐요"},
    {e: "💚", n: "치유 블록", c: 8, lv: 5, b: B.HEAL, mx: 2, t: "가까이 있으면 체력이 차요"},
    {e: "🎃", n: "허수아비", c: 6, lv: 6, b: B.DECOY, mx: 2, t: "좀비를 대신 불러 모아요"},
    {e: "🎨", n: "물감 포탑", c: 12, lv: 7, b: B.TUR, mx: 2, t: "저절로 좀비를 쏴요! 내 레벨만큼 세져요"}];
  const bdMax = (a, d) => d.mx + (zHas(a, 20) ? 1 : 0), bdCnt = (a, t) => { let n = 0; SPB.forEach(s => { if (s.t === t && s.o === a.ix) n++; }); return n; };
  /* 🎨 포탑이 쏘고 · 💚 치유 블록이 고쳐 줘요 (방장·혼자 기기) */
  function turShot(x, y, z, ex, ey, ez){ G3.tracer({x, y: y - 1.48, z, team: 0, w: "rf"}, ex, ey, ez, 0); if (me && Math.hypot(x - me.x, z - me.z) < 20) farShot(); }
  function spcStep(){ if (!SPB.size) return; SPB.forEach((s, i) => { if (s.t !== B.TUR && s.t !== B.HEAL) return; if (--s.cd > 0) return; const [x, y, z] = cellXYZ(i), X = x + .5, Z = z + .5, o = A[s.o] && !A[s.o].zb ? A[s.o] : me;
      if (s.t === B.HEAL){ s.cd = 60; for (const a of A) if (a.team === 0 && a.alive && a.hp < 100 && Math.hypot(a.x - X, a.z - Z) < 4.2 && Math.abs(a.y - y) < 3) a.hp = Math.min(100, a.hp + 6); return; }
      s.cd = 12; if (solid(x, y + 1, z)) return; const Y = y + 1.2; let best = null, bd = 13;
      for (const b of A){ if (!b.zb || !b.alive) continue; const d = Math.hypot(b.x - X, b.y + .9*b.zs - Y, b.z - Z); if (d < bd && !ray(X, Y, Z, (b.x - X)/d, (b.y + .9*b.zs - Y)/d, (b.z - Z)/d, d - .3)){ bd = d; best = b; } }
      if (!best) return; s.cd = 34; const ey = best.y + .9*best.zs; turShot(X, Y, Z, best.x, ey, best.z); if (party === "host") EVQ.push(["T", X, r2(Y), Z, r2(best.x), r2(ey), r2(best.z)]); trapDmg(best, 16*zPow(o), o); }); }
  const ZBOSS = t => t === 3 || t === 8, ZJMP = Object.assign({}, ST1, {jmp: 1.25});
  /* 🌊 파도 깜짝 이벤트 (3번째 파도부터 가끔) */
  const ZEV = [null, {e: "🌫️", n: "안개 파도", d: "안개가 껴서 멀리 안 보여요!"}, {e: "⚡", n: "질주 파도", d: "좀비들이 더 빨라요!"}, {e: "💰", n: "황금 좀비 파도", d: "황금 좀비를 잡으면 🧱 블록이 잔뜩!"},
               {e: "🪂", n: "보급 파도", d: "하늘에서 보급 상자가 떨어져요!"}, {e: "🌕", n: "보름달 파도", d: "좀비가 더 튼튼해요 · 대신 잡을 때마다 🧱 +1"}];
  let ZW = {w: 0, ph: 0, t: 0, core: CORE, left: 0, st: 0, n: 0, hitT: 0, ev: 0, gold: 0};
  const zAlive = () => A.reduce((n, a) => n + (a.zb && a.alive ? 1 : 0), 0);
  const zLook = (t, i) => ({ani: ZT[t].ani[i % ZT[t].ani.length], suit: ZBOSS(t) ? "night" : t === 9 ? "gold" : "forest", gun: "rf", skin: "team", helm: "none", armor: t === 2 || t === 8 ? "heavy" : "vest", acc: "none"});
  function zSetType(a, t){ if (a.zt === t) return; a.zt = t; const Z = ZT[t]; a.zs = Z.s; a.ani = Z.e; a.name = Z.n; a.look = zLook(t, a.i); a.lk = FPG.lk(a.look); a.st = t === 6 ? ZJMP : ST1; G3.unchar(a); }
  function mkZombie(i, ix){ const a = {team: 1, i, ix, hum: false, bot: true, zb: true, me: false, sid: null, life: 0, look: zLook(0, i), st: ST1, lk: "", ani: "🧟", name: "물감 좀비", pri: "rf", w: "rf", k: 0, d: 0, fcd: 0, onG: false, mv: 0, step: 0, zt: -1, zs: 1,
      x: mx(6) + .5, y: 1, z: CZ, vx: 0, vy: 0, vz: 0, hp: 0, alive: false, respT: 1e9, inv: 0, yaw: -Math.PI/2, pitch: 0, cr: false, kbx: 0, kbz: 0, atk: 0, rp: 0, ammo: 0, rl: 0, wallC: -1};
    zSetType(a, 0); return a; }
  /* 파도 하나에 나오는 좀비 수 · 체력 배율 (사람이 많을수록 조금 더 튼튼 · 30번째 파도 뒤로는 천천히 세져요) */
  const zTeamN = () => A.filter(a => a.team === 0).length;
  const zCount = w => Math.min(90, Math.round((6 + Math.min(w, 30)*2.6 + Math.max(0, w - 30)*.8)*(.75 + .12*zTeamN())));
  const zHpK = w => (1 + .13*Math.min(w - 1, 29) + .05*Math.max(0, w - 30))*(.65 + .12*zTeamN());
  function zPick(w, k){
    if (k === 0 && w % 5 === 0) return w % 10 === 0 ? 8 : 3;
    if (ZW.gold && k === 3){ ZW.gold = 0; return 9; }
    let tot = 1; const L = [[0, 1]];
    for (let j = 1; j < ZT.length; j++){ const Z = ZT[j]; if (!Z.from || w < Z.from) continue; const wt = Z.wt*Math.min(1.6, .6 + .06*(w - Z.from)); L.push([j, wt]); tot += wt; }
    let r = Math.random()*tot; for (const [j, wt] of L){ if ((r -= wt) <= 0) return j; } return 0; }
  function zSpawn(t, at){ const a = A.find(b => b.zb && !b.alive); if (!a) return false; const w = ZW.w, k = at ? -1 : ZW.n++;
    if (t == null) t = zPick(w, k); zSetType(a, t);
    let p; if (at) p = at; else { const P = SPAWN.map(([x, z]) => [mx(x) + .5, z + .5]).concat([[mx(17) + .5, 4.5], [mx(17) + .5, SZ - 4.5]]); p = P[Math.floor(Math.random()*P.length)]; }
    a.x = p[0] + Math.random()*.6 - .3; a.z = p[1] + Math.random()*.6 - .3; a.y = at ? at[2] : 1; a.vx = a.vy = a.vz = 0; a.kbx = a.kbz = 0; a.life++; a.alive = true; a.inv = 0; a.respT = 1e9; a.wallC = -1; a.sumT = 300; a.stompT = 200;
    a.hp = a.mhp = Math.round(ZT[t].hp*zHpK(w)*(ZBOSS(t) ? .8 + .2*Math.ceil(w/5) : 1)*(ZW.ev === 5 ? 1.3 : 1)); a.path = null; a.tg = null; a.atk = 30; a.stk = 0; a.stP = null; a.rp = (k < 0 ? 0 : k) % 30; a.yaw = -Math.PI/2;
    if (ZBOSS(t)) zMsg("b", w, t); else if (t === 9) zMsg("g0", w); return true; }
  let zMsg = function(k, w, x){
    if (k === "w"){ say(`🌊 ${w}번째 파도! 좀비가 몰려와요`, "#8ce99a", 1); const E = ZEV[x | 0]; if (E) say(`${E.e} ${E.n}! ${E.d}`, "#ffd8a8", 1);
      if (w % 10 === 0) say("🐲 좀비 왕이 와요!! 모두 함께 쏴요", "#d0bfff"); else if (w % 5 === 0) say("👑 대장 좀비가 함께 와요! 모두 함께 쏴요", "#ffa94d");
      try { tone(220, 110, .5, "sawtooth", .06); tone(330, 165, .5, "sawtooth", .04, .15); } catch(e) {} }
    else if (k === "c"){ say(`✅ ${w}번째 파도를 막았어요!${w < goal ? " 쉬는 동안 ⛏️ 캐고 🧱 벽을 쌓아요!" : ""}`, "#ffe066", 1); try { SFX.gold(); } catch(e) {} }
    else if (k === "b") say(x === 8 ? "🐲 좀비 왕 등장!!" : "👑 대장 좀비 등장!", x === 8 ? "#d0bfff" : "#ff922b", 1);
    else if (k === "g0") say("💰 황금 좀비가 나타났어요! 놓치지 마요", "#ffd43b", 1);
    else if (k === "g") say("💰 황금 좀비를 잡았어요! 모두 🧱 블록 +6 · 잡은 친구는 +15", "#ffd43b", 1);
    else if (k === "s") say("🐲 좀비 왕이 졸개를 불렀어요!", "#d0bfff");
    else if (k === "d") say("🪂 보급 상자가 떨어져요! 먼저 가서 열어요 (🧱 +10 · 체력 · 물감)", "#74c0fc"); };
  if (party === "host") { const zm0 = zMsg; zMsg = (k, w, x) => { EVQ.push(["W", k, w, x | 0]); zm0(k, w, x); }; }
  function zWaveStart(){ ZW.w++; ZW.ph = 1; const w = ZW.w; ZW.ev = w >= 3 && w % 5 && Math.random() < .55 ? 1 + Math.floor(Math.random()*5) : 0; ZW.gold = ZW.ev === 3 ? 1 : 0;
    ZW.left = zCount(w) + (w % 5 === 0 ? 1 : 0) + ZW.gold; ZW.n = 0; ZW.st = 20; zMsg("w", w, ZW.ev); if (ZW.ev === 4){ dropAdd(); dropAdd(); } }
  function zWaveEnd(){ zMsg("c", ZW.w); XPC.clear(); for (const a of A) zXp(a, 8 + ZW.w*2); if (ZW.w >= goal){ sc = [1, 0]; endGame(); return; }
    ZW.ph = 0; ZW.ev = 0; ZW.t = (ZW.w % 5 === 4 ? 16 : 12)*60; dropAdd();   // ⏳ 쉬는 시간: 벽 쌓을 시간을 넉넉히 (보스 파도 앞은 더 길게)
    for (const a of A) if (a.team === 0){ if (!a.alive) a.respT = Math.min(a.respT, 30); a.wa = {}; if (a.alive){ a.hp = 100; a.ammo = GUN[a.w].mag; a.rl = 0; a.bombs = bombN(a); } } }
  /* 🧱 좀비가 가려는 쪽을 막고 있는 '쌓은 벽' 칸 (없으면 -1) */
  function zFront(a, wx, wz){ const y0 = Math.floor(a.y + .01), sx = Math.sign(wx), sz = Math.sign(wz), C = [];
    if (sx) C.push([Math.floor(a.x + sx*.62), Math.floor(a.z)]); if (sz) C.push([Math.floor(a.x), Math.floor(a.z + sz*.62)]); if (sx && sz) C.push([Math.floor(a.x + sx*.62), Math.floor(a.z + sz*.62)]);
    for (const [x, z] of C) for (const y of [y0, y0 + 1]) if (BRK[get(x, y, z)]) return idx(x, y, z); return -1; }
  function zWallHit(i, d){ if (!WHP.has(i)) return; const hp = WHP.get(i) - d, [x, y, z] = cellXYZ(i);
    if (party === "host") EVQ.push(["b", i, hp <= 0 ? 1 : 0]); wallFx(i, hp <= 0);
    if (hp <= 0 && get(x, y, z) === B.TNT){ WHP.delete(i); tntGo(x, y, z, me, 0); } else if (hp <= 0) setB(x, y, z, B.AIR); else WHP.set(i, hp); }
  function wallFx(i, broke){ const [x, y, z] = cellXYZ(i); G3.splat(x + .5, y + .5, z + .5, 0xb0793f, broke ? 14 : 4);
    if (me && Math.hypot(x - me.x, z - me.z) < 22) try { broke ? tone(180, 60, .18, "square", .05) : tone(260, 200, .04, "square", .03); } catch(e) {} }
  /* 💥 좀비 막기 폭발 (폭탄 좀비 · 🛢️ 드럼통 · 🐲 땅 쿵): o = {hum 사람 피해, zom 좀비 피해, wall 벽 피해, core 상자 피해, src 터뜨린 좀비, by 좀비를 잡은 걸로 칠 사람, c 색} */
  function boomFx(x, y, z, r, c){ G3.boom(x, y, z, r, c, false); if (me){ const d = Math.hypot(x - me.x, y - me.y, z - me.z); if (d < 45) try { const v = Math.max(.15, 1 - d/45); tone(140, 40, .42, "sawtooth", .11*v); tone(70, 30, .5, "square", .07*v); } catch(e) {} if (d < 14) G3.shk = Math.max(G3.shk || 0, (1 - d/14)*.9); } }
  function zBoom(x, y, z, r, o){ boomFx(x, y, z, r, o.c || 0xff922b); if (party === "host") EVQ.push(["X", r2(x), r2(y), r2(z), r, o.c || 0xff922b]);
    boomW = "bomb";
    for (const b of A){ if (!b.alive || b === o.src) continue; const dm = b.zb ? o.zom : o.hum; if (!dm) continue;
      const cy = b.y + .9*(b.zs || 1), dx = b.x - x, dy = cy - y, dz = b.z - z, d = Math.hypot(dx, dy, dz); if (d > r + .3*(b.zs || 1)) continue;
      if (d > .4 && ray(x, y, z, dx/d, dy/d, dz/d, d - .3, !b.zb)) continue;   // 🧱 벽 뒤는 안전해요 (창문도 우리를 지켜 줘요)
      const by = b.zb ? (o.by || me) : (o.src || me); if (by === b) continue; damage(b, dm*(1 - .6*Math.min(1, d/r)), by, false, d > .01 ? [dx/d, dz/d] : [0, 0]); }
    boomW = null;
    const R_ = Math.ceil(r); for (let X = Math.floor(x) - R_; X <= Math.floor(x) + R_; X++) for (let Y = Math.max(1, Math.floor(y) - R_); Y <= Math.floor(y) + R_; Y++) for (let Z = Math.floor(z) - R_; Z <= Math.floor(z) + R_; Z++){
      const t = get(X, Y, Z); if (!BRK[t]) continue; const d = Math.hypot(X + .5 - x, Y + .5 - y, Z + .5 - z); if (d > r) continue;
      if (t !== B.TNT && o.wall && d < r*.85) zWallHit(idx(X, Y, Z), o.wall*(1 - .5*d/r)); else if (t === B.TNT) tntGo(X, Y, Z, o.by || me, 10); }
    if (o.core && Math.hypot(CORE_P[0] - x, CORE_P[1] - z) < r + 1){ ZW.core = Math.max(0, ZW.core - o.core); ZW.hitT = 20; if (ZW.core <= 0 && state === "play"){ sc = [0, 1]; endGame(); } } }
  /* 🛢️ 빨간 드럼통: 두 번 맞으면 펑! (좀비만 다쳐요 · 옆 드럼통도 줄줄이) */
  const TNTQ = [];
  function blockShot(x, y, z, a){ if (!ZOM() || party === "guest" || get(x, y, z) !== B.TNT) return; const i = idx(x, y, z), n = (BHP.get(i) || 0) + 1; if (n >= 2) tntGo(x, y, z, a, 0); else { BHP.set(i, n); G3.splat(x + .5, y + .7, z + .5, 0xff6b3d, 5); } }
  function tntGo(x, y, z, a, delay){ if (TNTQ.some(q_ => q_.x === x && q_.y === y && q_.z === z)) return; TNTQ.push({x, y, z, a: a || me, t: frame + delay}); }
  function tntStep(){ for (let j = TNTQ.length - 1; j >= 0; j--){ const q_ = TNTQ[j]; if (frame < q_.t) continue; TNTQ.splice(j, 1); if (get(q_.x, q_.y, q_.z) !== B.TNT) continue;
      setB(q_.x, q_.y, q_.z, B.AIR); zBoom(q_.x + .5, q_.y + .5, q_.z + .5, 4.3, {zom: 170, hum: 0, wall: 0, by: q_.a, c: 0xff6b3d}); } }
  /* 🌵 가시 덫: 밟은 좀비는 느려지고 조금씩 다쳐요 · 오래 밟히면 닳아 없어져요 */
  let TRP = [], trVer = 0; const TRAPHP = [900, 1300, 900];   // 🌵 가시 · ❄️ 얼음 · 🦘 튕김
  const trapAt = (x, z) => TRP.find(t => t.x === x && t.z === z);
  function trapDmg(b, d, o){ if (!b.alive) return; b.hp -= d; b.hitT = 6;
    if (b.hp <= 0){ b.alive = false; b.hp = 0; b.respT = 1e9; b.d++; o.k++; if (party === "host") EVQ.push(["k", o.ix, b.ix, 0]); killed(o, b, false); zDeath(b, o); } }
  /* 🪂 보급 상자: 쉬는 시간마다 하나 · 🪂 보급 파도엔 둘 더 */
  let DROPS = [];
  function dropAdd(){ if (party === "guest" || DROPS.length >= 4) return; for (let k = 0; k < 40; k++){ const X = 18 + Math.floor(Math.random()*26), Z = 4 + Math.floor(Math.random()*(SZ - 8)), h = hAt(X, Z);
      if (h < 1 || h > 4 || trapAt(X, Z) || !path(3.5, 22.5, X + .5, Z + .5)) continue; DROPS.push({x: X + .5, z: Z + .5, ty: h, y: h + 24, t: 0}); zMsg("d", ZW.w); return; } }
  function dropStep(){ for (let j = DROPS.length - 1; j >= 0; j--){ const d = DROPS[j]; d.t++; if (d.y > d.ty) d.y = Math.max(d.ty, d.y - .09);
      if (d.t > 75*60){ DROPS.splice(j, 1); continue; } if (d.y > d.ty + .2) continue;
      for (const a of A){ if (a.team !== 0 || !a.alive || !a.hum || Math.hypot(a.x - d.x, a.z - d.z) > 1.1 || Math.abs(a.y - d.ty) > 1.6) continue;
        DROPS.splice(j, 1); dropFx(a); if (party === "host") EVQ.push(["D", a.ix]); break; } } }
  function dropFx(a){ if (party !== "guest"){ a.mat = Math.min(MATMAX, (a.mat | 0) + 10); a.hp = Math.min(100, a.hp + 40); } if (party !== "guest" || a.me){ a.wa = {}; a.ammo = GUN[a.w].mag; a.rl = 0; a.bombs = bombN(a); }
    if (a.me){ say("🪂 보급 상자! 🧱 +10 · ❤️ +40 · 물감·폭탄 가득", "#74c0fc", 1); try { SFX.gold(); } catch(e) {} } }
  /* 🧟 좀비가 쓰러질 때: 💥 폭탄 좀비는 펑(좀비들만) · 💰 황금 좀비는 블록 선물 · 🌕 보름달엔 블록 +1 */
  function zDeath(b, a){ if (party === "guest") return;
    if (a && !a.zb && a.team === 0){ zXp(a, b.zt === 8 ? 40 : b.zt === 3 ? 25 : b.zt === 9 ? 12 : b.zt === 2 || b.zt === 7 ? 6 : 3); if (a.hum) a.mat = Math.min(MATMAX, (a.mat | 0) + 1);
      if (ZBOSS(b.zt)) for (const c of A) if (c !== a) zXp(c, 15);   // 👑 대장은 모두 함께 잡은 것
      if (zHas(a, 12) && !boomW && b.zt !== 4){ a.zk = (a.zk | 0) + 1; if (a.zk % 3 === 0) zBoom(b.x, b.y + .8, b.z, 2.8, {zom: 40, hum: 0, wall: 0, by: a, c: 0xffd43b}); } }
    if (b.zt === 4) zBoom(b.x, b.y + .8, b.z, 3.3, {zom: 75, hum: 0, wall: 0, by: a && !a.zb ? a : me, c: 0xff7b3d});
    if (b.zt === 9){ for (const c of A) if (c.team === 0 && c.hum) c.mat = Math.min(MATMAX, (c.mat | 0) + 6); if (a && !a.zb) a.mat = Math.min(MATMAX, (a.mat | 0) + 9); zMsg("g", ZW.w); }
    if (ZW.ev === 5 && a && a.hum) a.mat = Math.min(MATMAX, (a.mat | 0) + 1); }
  /* 🧟 좀비 한 마리: 가까운 사람(18칸 안)을 쫓고, 없으면 🎁 보급 상자로 · 쌓은 벽이 막으면 부숴요 · 다른 벽은 펄쩍 */
  function zStep(a){ const Z = ZT[a.zt];
    if (--a.rp <= 0){ a.rp = 30 + Math.floor(Math.random()*12); let best = null, bd = 18;
      for (const b of A){ if (b.team !== 0 || !b.alive) continue; const d = Math.hypot(b.x - a.x, b.z - a.z) + Math.abs(b.y - a.y)*2; if (d < bd){ bd = d; best = b; } }
      a.dc = -1; if (SPB.size && !ZBOSS(a.zt)){ let dd_ = Math.min(14, bd + 6); SPB.forEach((s, i) => { if (s.t !== B.DECOY) return; const [x, y, z] = cellXYZ(i), d = Math.hypot(x + .5 - a.x, z + .5 - a.z) + Math.abs(y - a.y)*2; if (d < dd_){ dd_ = d; a.dc = i; } }); if (a.dc >= 0) best = null; }   // 🎃 가까운 허수아비에 먼저 속아요
      const dcp = a.dc >= 0 ? cellXYZ(a.dc) : null; a.tg = best; const tx = best ? best.x : dcp ? dcp[0] + .5 : CORE_P[0], tz = best ? best.z : dcp ? dcp[2] + .5 : CORE_P[1]; a.path = path(a.x, a.z, tx, tz) || path(a.x, a.z, tx, tz, HMW); if (a.path && a.path.length > 1) a.path.shift(); }
    if (a.dc >= 0 && get(...cellXYZ(a.dc)) !== B.DECOY) a.dc = -1; const dc = a.dc >= 0 ? cellXYZ(a.dc) : null;
    const tx = a.tg && a.tg.alive ? a.tg.x : dc ? dc[0] + .5 : CORE_P[0], tz = a.tg && a.tg.alive ? a.tg.z : dc ? dc[2] + .5 : CORE_P[1], dd = Math.hypot(tx - a.x, tz - a.z);
    let wx = 0, wz = 0, gx = tx, gz = tz;
    if (dd > 2.6 && a.path && a.path.length){ const [px, pz] = a.path[0]; if (Math.hypot(px - a.x, pz - a.z) < .45) a.path.shift(); else { gx = px; gz = pz; } }
    const tr = trapAt(Math.floor(a.x), Math.floor(a.z)), onTrap = tr && Math.abs(tr.y - a.y) < .7 && a.zt !== 8;
    const gd = Math.hypot(gx - a.x, gz - a.z), sp = Z.spd*(1 + Math.min(.3, .02*(ZW.w - 1)))*(a.tg ? 1 : .9)*(ZW.ev === 2 ? 1.3 : 1)*(!onTrap ? 1 : tr.k === 1 ? (ZBOSS(a.zt) ? .6 : .25) : tr.k === 2 ? 1 : .45);
    if (a.zt === 5 && (frame + a.ix) % 20 === 0) { const b = a.tg; let ok = !!(b && b.alive && dd < 9.5); if (ok){ const by = b.y + (b.cr ? .8 : 1.2) - eyeOf(a), L = Math.hypot(b.x - a.x, by, b.z - a.z) || 1; ok = !ray(a.x, eyeOf(a), a.z, (b.x - a.x)/L, by/L, (b.z - a.z)/L, L, 1); } a.spOK = ok; }   // 🪟 침은 창문을 못 지나가요
    const spit = a.zt === 5 && a.spOK && a.tg && a.tg.alive && dd < 9.5;
    if (gd > .05 && dd > (a.tg ? (a.zt === 5 && spit ? 6 : .9) : 1.5)){ wx = (gx - a.x)/gd*sp; wz = (gz - a.z)/gd*sp; }
    for (const b of A){ if (b === a || !b.zb || !b.alive) continue; const ox = a.x - b.x, oz = a.z - b.z, o = ox*ox + oz*oz; if (o < .5 && o > 1e-4){ const f = (.5 - o)*3; wx += ox*f; wz += oz*f; } }   // 겹치지 않게
    const ty = Math.atan2(tx - a.x, tz - a.z); let dy = ty - a.yaw; while (dy > Math.PI) dy -= Math.PI*2; while (dy < -Math.PI) dy += Math.PI*2; a.yaw += dy*.2;
    a.mv = Math.min(1.4, Math.hypot(wx, wz)/WALKV); wx += a.kbx; wz += a.kbz; a.kbx *= .82; a.kbz *= .82;
    physics(a, wx, wz, a.jq); a.jq = false; const hw = a.hitWall; a.hitWall = 0;
    if (hw){ const blk = zFront(a, wx, wz); if (blk >= 0){ a.wallC = blk; a.jq = a.zt === 6 && a.onG; } else a.jq = a.onG && Math.random() < .2; }   // 🧱 쌓은 벽에 막히면 뛰지 않고 부숴요 (🦘 점프 좀비는 넘어요)
    else if (Math.hypot(wx, wz) > .5 && frame % 30 === a.ix % 30) a.wallC = -1;
    /* 🌵 가시 덫 */
    if (dc && dd < 1.95) a.wallC = a.dc;
    if (onTrap && tr.k === 2){ if (a.onG && !ZBOSS(a.zt) && !(a.sprT > frame)){ a.vy = 8.5; a.onG = false; a.kbx = 27; a.kbz = Math.random()*12 - 6; a.sprT = frame + 80; a.path = null; a.rp = 0; tr.hp -= 50; } if (tr.hp <= 0){ TRP = TRP.filter(t => t !== tr); trVer++; } }   // 🦘 뒤로 멀리 튕겨요
    else if (onTrap){ tr.hp -= ZBOSS(a.zt) ? 4 : 1; if (tr.k !== 1 && (frame + a.ix) % 20 === 0) { const o_ = A[tr.o] && A[tr.o].team === 0 ? A[tr.o] : me; trapDmg(a, 9*zPow(A[tr.o]), o_); } if (tr.hp <= 0){ TRP = TRP.filter(t => t !== tr); trVer++; } if (!a.alive) return; }
    /* 🐲 좀비 왕: 졸개 부르기 · 땅 쿵 */
    if (a.zt === 8){ if (--a.sumT <= 0){ a.sumT = 420; let n = 0; for (let j = 0; j < 3; j++) if (zAlive() < ZMAXA + 4 && zSpawn(0, [a.x + Math.random()*3 - 1.5, a.z + Math.random()*3 - 1.5, a.y])) n++; if (n) zMsg("s", ZW.w); }
      if (--a.stompT <= 0){ a.stompT = 300; zBoom(a.x, a.y + .4, a.z, 3.6, {hum: 26, zom: 0, wall: 110, src: a, c: 0xb197fc}); } }
    /* 🖐️ 물감 묻히기 · 🎁 상자 치기 · 🧱 벽 부수기 · 💥 펑 · 🤢 침 */
    if (a.atk > 0) a.atk--;
    else if (a.zt === 4){ if ((a.tg && a.tg.alive && dd < 1.6 && Math.abs(a.tg.y - a.y) < 1.6) || a.wallC >= 0 || Math.hypot(CORE_P[0] - a.x, CORE_P[1] - a.z) < 2.2){
        a.alive = false; a.hp = 0; a.respT = 1e9; G3.pop(a);
        zBoom(a.x, a.y + .8, a.z, 3.2, {hum: 34*[.75, 1, 1.25][lv], zom: 0, wall: 240, core: 110, src: a, c: 0xff7b3d}); return; } }
    else if (a.zt === 5 && spit && dd > 2.2){ a.atk = 100; a.shotT = frame; const b = a.tg, hitP = Math.random() < [.45, .6, .75][lv]*(b.cr ? .6 : 1), ox = (Math.random() - .5)*(hitP ? .3 : 2.4);
      const ex = b.x + ox, ey = b.y + 1.1 + (hitP ? 0 : Math.random()), ez = b.z + (Math.random() - .5)*(hitP ? .3 : 2.4); G3.tracer(a, ex, ey, ez, 0); if (party === "host") TRQ.push([a.ix, r2(ex), r2(ey), r2(ez), 0]);
      if (hitP) damage(b, Z.dmg*[.75, 1, 1.25][lv], a, false, [(b.x - a.x)/(dd || 1), (b.z - a.z)/(dd || 1)]); }
    else if (a.tg && a.tg.alive && dd < 1.25*a.zs && Math.abs(a.tg.y - a.y) < 1.6){ a.atk = 48; damage(a.tg, Z.dmg*[.75, 1, 1.25][lv], a, false, [(a.tg.x - a.x)/(dd || 1), (a.tg.z - a.z)/(dd || 1)]); a.hitT = 6; }
    else if (a.wallC >= 0 && WHP.has(a.wallC)){ a.atk = 48; a.hitT = 6; zWallHit(a.wallC, Math.max(10, Z.dmg)*(a.zt === 7 ? 4 : 1.2)); if (!WHP.has(a.wallC)) a.wallC = -1; }
    else if (Math.hypot(CORE_P[0] - a.x, CORE_P[1] - a.z) < 1.9){ a.atk = 48; ZW.core = Math.max(0, ZW.core - Math.max(6, Z.dmg)*.75); ZW.hitT = 20; if (ZW.core <= 0 && state === "play"){ sc = [0, 1]; endGame(); } }
    if (a.wallC >= 0 && !WHP.has(a.wallC)) a.wallC = -1;
    zFix(a); }
  /* 🧟 (2026.12.24) 사라지거나 끼어서 못 깨는 파도가 없게: 맵 밖·땅 밑 → 출발점으로 · 블록 속에 갇힘 → 가까운 빈자리로 · 오래 제자리 → 10초에 길 다시 찾기, 20초면 출발점으로 */
  function zStart(){ const P = SPAWN.map(([x, z]) => [mx(x) + .5, z + .5]).concat([[mx(17) + .5, 4.5], [mx(17) + .5, SZ - 4.5]]); return P[Math.floor(Math.random()*P.length)]; }
  function zWarp(a){ const p = zStart(); a.x = p[0] + Math.random()*.6 - .3; a.z = p[1] + Math.random()*.6 - .3; a.y = 1; a.vx = a.vy = a.vz = 0; a.kbx = a.kbz = 0; a.path = null; a.rp = 0; a.wallC = -1; a.stk = 0; a.stP = null;
    for (let k = 0; k < 6 && collide(a.x, a.y, a.z, ht(a)); k++) a.y++; }
  function zFree(a){ const h = ht(a), X0 = Math.floor(a.x), Z0 = Math.floor(a.z); let best = null, bd = 1e9;
    for (let r = 0; r <= 5 && !best; r++) for (let X = X0 - r; X <= X0 + r; X++) for (let Z = Z0 - r; Z <= Z0 + r; Z++){ if (Math.max(Math.abs(X - X0), Math.abs(Z - Z0)) !== r || X < 1 || Z < 1 || X > SX - 2 || Z > SZ - 2) continue;
      for (let y = Math.max(1, Math.floor(a.y) - 2); y <= Math.min(SY - 3, Math.floor(a.y) + 3); y++){ if (!solid(X, y - 1, Z) || collide(X + .5, y, Z + .5, h)) continue; const d = Math.hypot(X + .5 - a.x, Z + .5 - a.z) + Math.abs(y - a.y); if (d < bd){ bd = d; best = [X + .5, y, Z + .5]; } } }
    if (!best) return false; a.x = best[0]; a.y = best[1]; a.z = best[2]; a.vx = a.vy = a.vz = 0; a.path = null; a.rp = 0; return true; }
  function zFix(a){ if (!a.alive) return;
    if (!isFinite(a.x) || !isFinite(a.y) || !isFinite(a.z) || a.y < -3 || a.x < .5 || a.z < .5 || a.x > SX - .5 || a.z > SZ - .5){ zWarp(a); return; }
    if ((frame + a.ix) % 15 === 0 && collide(a.x, a.y, a.z, ht(a))){ if (!zFree(a)) zWarp(a); return; }
    if ((frame + a.ix) % 60) return;
    const busy = a.wallC >= 0 || a.atk > 0 || (a.tg && a.tg.alive && Math.hypot(a.tg.x - a.x, a.tg.z - a.z) < 2.5) || Math.hypot(CORE_P[0] - a.x, CORE_P[1] - a.z) < 2.6;
    if (busy || !a.stP || Math.hypot(a.x - a.stP[0], a.z - a.stP[1]) > 1.5){ a.stP = [a.x, a.z]; a.stk = 0; return; }
    a.stk = (a.stk | 0) + 1; if (a.stk === 10){ a.path = null; a.rp = 0; } else if (a.stk >= 20) zWarp(a); }
  /* 🔍 남은 좀비가 3마리 이하이면 위치를 빨간 표시로 알려 줘요 (벽 너머로도 보여요 · 작은 지도에도 크게) */
  const zFindOn = () => { if (!ZOM() || ZW.ph !== 1 || ZW.left > 0) return false; const n = zAlive(); return n > 0 && n <= 3; };
  /* 🧱 처음부터 있는 장애물: 🛢️ 빨간 드럼통 · 🌵 가시 덫 · 기지 문 앞 낮은 바리케이드 (방장·혼자 기기만 놓고, 친구 기기는 받아요) */
  function zObstacles(){ if (party === "guest") return; TRP = []; trVer++; DROPS = []; TNTQ.length = 0;
    const free = (X, Z) => { const h = hAt(X, Z); return h >= 1 && h <= 3 && get(X, h, Z) === B.AIR && !LADM.has(Z*SX + X) && !ITM.some(it => Math.floor(it.x) === X && Math.floor(it.z) === Z) ? h : -1; };
    let n = 0; for (let k = 0; k < 400 && n < 12; k++){ const X = 20 + Math.floor(Math.random()*44), Z = 3 + Math.floor(Math.random()*(SZ - 6)), h = free(X, Z); if (h < 0 || get(X + 1, h, Z) || get(X - 1, h, Z) || get(X, h, Z + 1) || get(X, h, Z - 1)) continue; setB(X, h, Z, B.TNT); n++; }
    const fx = 18; [[8, 10], [27, 30], [47, 50]].forEach(([z0, z1]) => { for (let Z = z0; Z <= z1; Z++){ const h = hAt(fx, Z); if (h < 1 || h > 2 || Z === Math.floor((z0 + z1)/2)) continue; setB(fx, h, Z, B.WALL); } });   // 기지 문 앞: 1칸 높이(좀비가 넘어요 → 더 쌓아요!) · 가운데 한 칸은 비워 둬요
    [[21, 9], [21, 28], [21, 48], [26, 18], [26, 39]].forEach(([x, z]) => { for (let r = 0; r < 3; r++){ const X = x + r, h = free(X, z); if (h >= 0 && !trapAt(X, z)){ TRP.push({x: X, z, y: h, k: 0, hp: TRAPHP[0], o: -1}); break; } } }); }
  function zExtra(){ tntStep(); dropStep(); spcStep();
    if (frame % 40 === 0) for (const a of A) if (zHas(a, 8) && a.alive && a.hp < 100 && frame - (a.lhT || -999) > 240) a.hp = Math.min(100, a.hp + 2); }   // 💚 레벨 8부터 쉬면 저절로
  function zomStep(){ if (ZW.hitT > 0) ZW.hitT--; zExtra();
    if (ZW.ph === 0){ if (--ZW.t <= 0) zWaveStart(); else if (ZW.t <= 180 && ZW.t % 60 === 0) try { tone(660, 660, .08, "square", .04); } catch(e) {} return; }
    if (ZW.left > 0 && --ZW.st <= 0){ ZW.st = Math.max(12, 44 - ZW.w*2); if (zAlive() < ZMAXA && zSpawn()) ZW.left--; }
    if (ZW.left <= 0 && !zAlive()) zWaveEnd(); }

  /* ======================= ⛏️ 내 손: 캐기 · 쌓기 (좀비 막기) =======================
     B(📱 🧱 단추)로 🔫 총 ↔ 🧱 짓기 · 짓기 손일 때 화면의 블록 칸(BD)에서 골라요: 숫자 1~0 · 마우스 휠 · 손가락으로 톡
     발사 = ⛏️ 캐기(꾹), 조준(E·오른쪽 클릭) = 놓기 · bm = 고른 블록 번호(BD), 0이면 총 */
  let bm = 0, bmL = 1, barV = "", mineK = -1, mineP = 0, BTG = null, swing = 0;
  function bTarget(a){ const ox = a.x, oy = eyeOf(a), oz = a.z, cp = Math.cos(a.pitch), dx = Math.sin(a.yaw)*cp, dy = Math.sin(a.pitch), dz = Math.cos(a.yaw)*cp, h = ray(ox, oy, oz, dx, dy, dz, 5.5, 1);
    if (!h || h.y < 0 || h.y >= SY) return null; const px = h.x + h.n[0], py = h.y + h.n[1], pz = h.z + h.n[2];
    return {x: h.x, y: h.y, z: h.z, n: h.n, px, py, pz, mine: minable(h.x, h.y, h.z), ok: placeOK(a, bm, px, py, pz) === ""}; }
  /* 놓을 수 있으면 "" · 아니면 이유 */
  function placeOK(a, k, x, y, z){ const d_ = BD[k]; if (!ZOM() || !d_) return "x"; if ((a.zl || 1) < d_.lv) return `🔒 ${d_.e} ${d_.n}: 레벨 ${d_.lv}부터 지을 수 있어요`; if (y < 1 || y > 8 || x < 1 || z < 1 || x > SX - 2 || z > SZ - 2) return "🚫 거기는 못 놓아요"; if (get(x, y, z) !== B.AIR) return "🚫 자리가 차 있어요";
    if (Math.hypot(x + .5 - a.x, y + .5 - eyeOf(a), z + .5 - a.z) > 7) return "🚫 너무 멀어요";
    if ((a.mat | 0) < d_.c) return `🧱 블록이 ${d_.c}개 있어야 해요 · ⛏️ 먼저 캐요!`;
    if (d_.mx && bdCnt(a, d_.b) >= bdMax(a, d_)) return `${d_.e} ${d_.n}: 한 사람이 ${bdMax(a, d_)}개까지 지어요 (캐서 옮길 수 있어요)`;
    if (Math.abs(x + .5 - CORE_P[0]) < 1.4 && Math.abs(z + .5 - CORE_P[1]) < 1.4) return "🚫 보급 상자 자리예요";
    if (d_.tr != null){ if (!solid(x, y - 1, z) || get(x, y - 1, z) === B.TNT) return `${d_.e} 바닥 위에 놓아요`; if (trapAt(x, z)) return "🌵 이미 덫이 있어요"; if (TRP.length >= 60) return "🌵 덫이 너무 많아요"; return ""; }
    for (const b of A){ if (!b.alive) continue; const r_ = R*(b.zs || 1) + .5; if (Math.abs(b.x - (x + .5)) < r_ && Math.abs(b.z - (z + .5)) < r_ && b.y < y + 1 && b.y + ht(b)*(b.zs || 1) > y) return "🚫 누가 서 있어요"; }
    return ""; }
  function hostMine(a, x, y, z){ if (!minable(x, y, z) || Math.hypot(x + .5 - a.x, y + .5 - eyeOf(a), z + .5 - a.z) > 7.5) return false; const t = get(x, y, z);
    mineGet(a, t); if (!BRK[t]){ zXp(a, 1); G3.splat(x + .5, y + .5, z + .5, 0xb0793f, 6); } setB(x, y, z, B.AIR); return true; }
  /* 캐서 얻는 블록: 맵 블록 1개(레벨 5부터 2개) · 지은 것은 든 블록의 절반을 돌려받아요 */
  function mineGet(a, t){ const d = BRK[t] ? BD.find(d => d && d.b === t) : null, n = d ? Math.max(1, Math.floor(d.c/2)) : zHas(a, 5) ? 2 : 1; a.mat = Math.min(MATMAX, (a.mat | 0) + n); }
  function putIt(a, x, y, z, k){ const d = BD[k]; a.mat -= d.c; if (d.tr != null){ TRP.push({x, z, y, k: d.tr, hp: TRAPHP[d.tr], o: a.ix}); trVer++; } else { setB(x, y, z, d.b); const s = SPB.get(idx(x, y, z)); if (s) s.o = a.ix; } }
  function hostPlace(a, x, y, z, k){ if (placeOK(a, k, x, y, z)) return false; putIt(a, x, y, z, k); const i = idx(x, y, z); if (!XPC.has(i)){ XPC.add(i); zXp(a, 1 + BD[k].c); } return true; }
  function bmSet(v){ if (!ZOM() && v) return; if (v && me && (me.zl || 1) < BD[v].lv){ say(`🔒 ${BD[v].e} ${BD[v].n}: 레벨 ${BD[v].lv}에 열려요 · 좀비를 잡고 지으면 레벨이 올라요`, "#ffa8a8"); return; }
    const was = bm; bm = v; if (v) bmL = v; mineP = 0; mineK = -1; scoped = false; if (!v || !was) fireHold = false; bmUI();
    if (bm){ const d = BD[bm]; msgs.length = 0; say(`${d.e} ${d.n} · ${d.t}`, "#ffe066"); if (!was) say(touchUI ? "⛏️ 캐기 단추를 꾹 · 놓기 단추로 지어요" : "꾹 클릭 = ⛏️ 캐기 · E·오른쪽 클릭 = 놓기 · 숫자·휠로 고르기", "#d0ebff"); } }
  const bmTog = () => bmSet(bm ? 0 : bmL);
  function bmNext(s_){ let k = bm; for (let n = 0; n < BD.length; n++){ k += s_; if (k < 1) k = BD.length - 1; if (k >= BD.length) k = 1; if ((me.zl || 1) >= BD[k].lv){ bmSet(k); return; } } }
  function bmUI(){ if (!root) return; const f = root.querySelectorAll(".fp-fire,.fp-fire2"), aim = root.querySelector(".fp-aim"), bb = root.querySelector(".fp-bld");
    f.forEach(e => { e.innerHTML = bm ? "⛏️<b>캐기</b>" : "🎨<b>발사</b>"; e.classList.toggle("mine", !!bm); }); if (aim){ aim.innerHTML = bm ? `${BD[bm].e}<b>놓기</b>` : "🎯<b>조준</b>"; aim.classList.toggle("bld", !!bm); }
    if (bb){ bb.innerHTML = bm ? "🔫<b>총으로</b>" : "🧱<b>짓기</b>"; bb.classList.toggle("on", !!bm); } root.classList.toggle("fp-bm", !!bm); barUI(); }
  /* 🧰 블록 고르는 칸 (바뀔 때만 다시 그려요) */
  function barUI(){ if (!el.bar) return; const on = bm && ZOM() && me && me.alive, L = me ? me.zl || 1 : 1, m = me ? me.mat | 0 : 0, v = on ? `${bm}|${L}|${BD.map(d => d && m >= d.c ? 1 : 0).join("")}` : ""; if (v === barV) return; barV = v;
    el.bar.style.display = on ? "flex" : "none"; if (!on) return;
    el.bar.innerHTML = BD.map((d, k) => !d ? "" : `<button data-k="${k}" class="${k === bm ? "on" : ""}${L < d.lv ? " lk" : m < d.c ? " po" : ""}"><u>${k % 10}</u><i>${d.e}</i><span>${L < d.lv ? `🔒Lv${d.lv}` : `🧱${d.c}`}</span></button>`).join(""); }
  function placeAct(){ if (!bm || !me || !me.alive) return; const t = BTG || bTarget(me); if (!t){ say("🧱 블록 쪽을 바라보고 놓아요", "#ffd8a8"); return; }
    let {px, py, pz} = t; if (BD[bm].tr != null && t.n[1] !== 1){ px = t.x; py = t.y + 1; pz = t.z; }   // 덫: 블록 옆면을 보고 있어도 그 위에
    const why = placeOK(me, bm, px, py, pz); if (why){ say(why, "#ffa8a8"); try { tone(200, 150, .06, "square", .03); } catch(e) {} return; }
    if (party === "guest"){ q(["p", px, py, pz, bm]); putIt(me, px, py, pz, bm); }
    else hostPlace(me, px, py, pz, bm);
    try { tone(380, 520, .07, "triangle", .06); } catch(e) {} swing = 8; }
  function mineStep(a){ const t = BTG = bTarget(a);
    if (fireHold && t && t.mine){ const k = idx(t.x, t.y, t.z); if (k !== mineK){ mineK = k; mineP = 0; } mineP += Math.min(2.4, 1 + .06*((a.zl || 1) - 1))/hardOf(get(t.x, t.y, t.z)); if (swing <= 0) swing = 14;
      if (frame % 9 === 0) try { tone(300 + Math.random()*80, 160, .04, "square", .03); } catch(e) {}
      if (mineP >= 1){ mineP = 0; mineK = -1;
        if (party === "guest"){ q(["m", t.x, t.y, t.z]); const t_ = get(t.x, t.y, t.z); mineGet(a, t_); if (!BRK[t_]) G3.splat(t.x + .5, t.y + .5, t.z + .5, 0xb0793f, 6); setB(t.x, t.y, t.z, B.AIR); } else hostMine(a, t.x, t.y, t.z);
        try { tone(520, 880, .08, "triangle", .06); } catch(e) {} } }
    else { mineP = Math.max(0, mineP - .04); if (!fireHold) mineK = -1; }
    if (swing > 0) swing--; }

  /* ======================= 🤖 컴퓨터 ======================= */
  function botGoal(a){
    if (ZOM()){ const P = [[17, 8.5], [17, 28.5], [17, 48.5], [12, 20], [12, 37], [10, 28.5]], p = P[(a.i + Math.floor(Math.random()*2)) % P.length]; return [p[0] + Math.random()*2 - 1, p[1] + Math.random()*2 - 1]; }   // 🧟 기지 문을 지켜요
    if (mode === "dom"){ const L = ZN.map((z, j) => ({z, d: Math.hypot(z.x - a.x, z.z - a.z) + (z.own === a.team ? 40 : 0) + (z.cnt && z.cnt[1 - a.team] ? -6 : 0) + ((a.i + j) % 3 === 0 ? -8 : 0)})).sort((p, p2) => p.d - p2.d);
      const z = L[0].z; a.goalZ = z; const an = Math.random()*Math.PI*2, rr = Math.random()*z.r*.6; return [z.x + Math.cos(an)*rr, z.z + Math.sin(an)*rr]; }
    const P = ZN.map(z => [z.x, z.z]).concat([[20, 6], [20, 33], [44, 6], [44, 33]]), p = P[Math.floor(Math.random()*P.length)]; return a.team ? [mx(p[0]), p[1]] : p; }
  function botStep(a){
    const L = LV[lv]; a.think--;
    if (a.think <= 0){ a.think = 8 + Math.floor(Math.random()*6); let best = null, bd = 1e9;
      for (const b of A){ if (!b.alive || b.team === a.team) continue; const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < L.rng && d < bd && see(a, b)){ best = b; bd = d; } }
      if (best){ if (a.tg !== best){ a.tg = best; a.seenT = 0; } } else if (a.tg && (!a.tg.alive || !see(a, a.tg))){ a.last = a.tg.alive ? [a.tg.x, a.tg.z] : null; a.tg = null; }
      if (a.tg && !a.tg.alive) a.tg = null;
      if (a.w === "sn") a.w = a.pri; }
    let wx = 0, wz = 0;
    if (a.tg){ const b = a.tg, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), ty = Math.atan2(dx, dz), tp = Math.atan2(b.y + (b.cr ? .75 : 1.15) - eyeOf(a), d);
      let dy = ty - a.yaw; while (dy > Math.PI) dy -= Math.PI*2; while (dy < -Math.PI) dy += Math.PI*2;
      a.yaw += Math.max(-L.turn, Math.min(L.turn, dy)); a.pitch += (tp - a.pitch)*.2; a.seenT++;
      if (!a.zb){ if (d < 1.9 && !GUN[a.w].mel && lv >= 1) a.w = melOf(a); else if (d > 3 && GUN[a.w].mel) a.w = a.pri; }   // 🔪 아주 가까우면 컴퓨터도 칼로
      if (a.seenT > L.react && Math.abs(dy) < (GUN[a.w].mel ? .5 : .12) && (GUN[a.w].mel || (frame + a.ix*13) % 56 < (GUN[a.w].pel ? 56 : 22))) fire(a);
      if (lv >= 1 && !a.zb && a.bombs > 0 && d > 6 && d < 11.5 && a.seenT > L.react*2 && Math.abs(dy) < .25 && Math.random() < .012){ const sv = a.pitch; throwBomb(a, throwAngle(d, PK[0].spd, PK[0].g)); a.pitch = sv; }   // 💣 가끔 폭탄도
      if (--a.strT <= 0){ a.strT = 30 + Math.floor(Math.random()*50); a.strafe = Math.random() < .5 ? -1 : 1; setCr(a, Math.random() < .25 && d > 10); }
      const inZ = a.goalZ && zoneIn(a, a.goalZ), want = inZ ? 0 : d > (GUN[a.w].pel ? 6 : 16) ? 1 : d < 5 ? -.6 : 0, sx = Math.cos(ty), sz = -Math.sin(ty), v = WALKV*(a.cr ? .45 : .8);
      wx = (Math.sin(ty)*want + sx*a.strafe*.8)*v; wz = (Math.cos(ty)*want + sz*a.strafe*.8)*v;
      if (hAt(Math.floor(a.x + wx*.25), Math.floor(a.z + wz*.25)) < 0){ a.strafe = -a.strafe; wx *= .2; wz *= .2; } }
    else {
      setCr(a, false);
      if (!a.path || !a.path.length){ const tgt = a.last || botGoal(a); a.last = null; a.path = path(a.x, a.z, tgt[0], tgt[1]); if (!a.path) a.path = path(a.x, a.z, a.x + Math.random()*8 - 4, a.z + Math.random()*8 - 4); }
      if (a.path && a.path.length){ const [px, pz] = a.path[0], dx = px - a.x, dz = pz - a.z, d = Math.hypot(dx, dz);
        if (d < .35) a.path.shift(); else { wx = dx/d*WALKV; wz = dz/d*WALKV; const ty = Math.atan2(dx, dz); let dy = ty - a.yaw; while (dy > Math.PI) dy -= Math.PI*2; while (dy < -Math.PI) dy += Math.PI*2; a.yaw += dy*.15; a.pitch *= .9; } }
      else if (a.goalZ && zoneIn(a, a.goalZ) && Math.random() < .02) a.path = null; }
    if (++a.stT >= 60){ a.stT = 0; if (Math.hypot(a.x - a.lx, a.z - a.lz) < .4 && !a.tg && !(a.goalZ && zoneIn(a, a.goalZ))){ a.path = null; a.goalZ = null; } a.lx = a.x; a.lz = a.z; }
    if (a.ammo <= 0 || (!a.tg && a.ammo < GUN[a.w].mag/3)) reload(a);
    a.mv = Math.hypot(wx, wz)/WALKV; const gs = gearSpd(a)*GUN[a.w].spd*stOf(a).spd*buffSpd(a); physics(a, wx*gs, wz*gs, a.hitWall && a.onG && Math.random() < .25); a.hitWall = 0; }

  /* ======================= 🎮 내 조작 ======================= */
  const keys = {}; let look = {dx: 0, dy: 0}, joy = null, lookP = null, fireHold = false, scoped = false, recoil = 0, flash = 0, sens = (() => { try { return +localStorage.getItem("fp.sens") || 1; } catch(e){ return 1; } })(), locked = false, touchUI = false, crTog = false, showTab = false;
  function meStep(){
    const a = me; if (!a.alive) return;
    a.pitch = Math.max(-1.45, Math.min(1.45, a.pitch + recoil)); recoil *= .7; if (recoil < 1e-4) recoil = 0;   // 둘러보기는 그리는 장면마다(applyLook) — 여기선 반동만
    setCr(a, !!(keys.KeyC || keys.ControlLeft || crTog));
    let fx_ = 0, fz_ = 0; if (keys.KeyW || keys.ArrowUp) fz_ += 1; if (keys.KeyS || keys.ArrowDown) fz_ -= 1; if (keys.KeyA) fx_ -= 1; if (keys.KeyD) fx_ += 1;
    if (joy){ fx_ += joy.x; fz_ += -joy.y; }
    const m = Math.min(1, Math.hypot(fx_, fz_)), run = (keys.ShiftLeft || keys.ShiftRight || (joy && Math.hypot(joy.x, joy.y) > .95)) && !scoped && !a.cr, v = (run ? RUNV : WALKV)*(scoped ? .55 : 1)*(a.cr ? .45 : 1)*GUN[a.w].spd*gearSpd(a)*stOf(a).spd*buffSpd(a);
    let wx = 0, wz = 0; if (m > .05){ const n = Math.hypot(fx_, fz_), ux = fx_/n*m, uz = fz_/n*m, s = Math.sin(a.yaw), c = Math.cos(a.yaw); wx = (s*uz - c*ux)*v; wz = (c*uz + s*ux)*v; }
    a.mv = m*(run ? 1.3 : 1); physics(a, wx, wz, keys.Space || keys.__jump); keys.__jump = false; a.hitWall = 0;
    if (bm && ZOM()){ mineStep(a); return; } BTG = null;
    const W1 = GUN[a.w], single = !W1.auto && (W1.semi || W1.scope || W1.pel || W1.burst || a.w === "rev");
    if (fireHold && (!single || a.fcd <= 0)){ if (fire(a) && single) fireHold = false; } }
  /* 🧈 (2026.12.09) 부드러운 좌우 돌기: 예전엔 게임 계산(1초 60번) 때만 시점을 돌려서 화면 그리기와 어긋날 때마다 멈칫했어요
     → 화면을 그릴 때마다 바로 돌려요 · 마우스가 가끔 크게 튀는 값은 버려요 · 손가락은 살짝 미끄러지듯 · ←→ 방향키는 점점 빨라지며 부드럽게 */
  let lastLookT = 0, turnV = 0;
  function applyLook(){ const a = me; if (!a || !a.alive || state !== "play"){ look.dx = look.dy = 0; return; }
    const now = performance.now(), dt = Math.min(.05, (now - (lastLookT || now))/1000); lastLookT = now;
    const k = touchUI ? .6 : 1, dx = look.dx*k, dy = look.dy*k; look.dx -= dx; look.dy -= dy; if (Math.abs(look.dx) < 1e-5) look.dx = 0; if (Math.abs(look.dy) < 1e-5) look.dy = 0;
    const tk = (keys.ArrowLeft ? -1 : 0) + (keys.ArrowRight ? 1 : 0); turnV = tk ? Math.max(-1, Math.min(1, turnV + tk*dt*4)) : turnV*Math.pow(.0005, dt);
    a.yaw -= dx + turnV*2.6*sens*dt*(scoped ? .5 : 1); a.pitch = Math.max(-1.45, Math.min(1.45, a.pitch - dy)); }
  /* 🔫 탈락해 있는 동안 다음에 들고 나갈 총 고르기 (2026.12.11) — 가진 총만 · 고르면 내 장비에도 저장돼요 */
  function myGuns(){ const sid = me && me.sid; return FPG.GUN.filter(g => g.k !== "sn" && GUN[g.k]).filter(g => { try { return sid != null ? FPG.owns(sid, "gun", g.k) : !g.c; } catch(e) { return !g.c; } }); }
  function pickGun(k){ if (!me || me.alive || !GUN[k] || k === "sn" || me.pri === k) return; const it = FPG.item("gun", k); if (!it) return;
    me.look = Object.assign({}, me.look, {gun: k}); me.pri = k; me.lk = FPG.lk(me.look); gpV = -1;
    try { tone(700, 1000, .06, "triangle", .05); } catch(e) {} say(`${it.e} ${it.n}(으)로 다시 출동해요!`, "#ffe066"); msgV++;
    if (me.sid != null) FPG.wear(me.sid, "gun", k).catch(() => {}); }
  function setW(w){ if (bm) bmSet(0); if (!me || me.w === w || !me.alive) return; me.wa = me.wa || {}; me.wa[me.w] = me.ammo; me.w = w; me.ammo = me.wa[w] != null ? me.wa[w] : GUN[w].mag; me.rl = 0; me.fcd = 20; scoped = false; tone(600, 900, .05, "triangle", .05); G3.gun(); }

  /* ======================= 🧊 3D ======================= */
  const G3 = {
    ok: false, R: null, S: null, cam: null, chars: new Map(), view: null, pr: 1, ft: [], camY: null, TR: [], P: [], cl: [],
    init(){ const T = FPS3.T, root = $("#fpRoot"); if (!T || !root) return;
      const R = this.R = new T.WebGLRenderer({antialias: false, powerPreference: "high-performance"}); this.mxp = Math.min(matchMedia("(pointer:coarse)").matches ? 1 : 1.25, window.devicePixelRatio || 1); this.pr = this.mxp; R.setPixelRatio(this.pr); R.outputColorSpace = T.SRGBColorSpace;
      R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.domElement.className = "fp-cv"; root.prepend(R.domElement);
      const MP = MAPS[mapI], S = this.S = new T.Scene(); S.fog = new T.Fog(MP.fog, 34, 118);
      S.add(new T.HemisphereLight(0xcfe3ff, MP.gr, 1.05)); const sun = new T.DirectionalLight(MP.sun, 1.9); sun.position.set(-30, 40, 18); S.add(sun);
      this.cam = new T.PerspectiveCamera(72, 1, .05, 200); S.add(this.cam);
      this.sky(T); this.atlas = this.mkAtlas(T); this.buildWorld(T); this.zoneMarks(T); this.props(T); this.ladders(T); this.xmas(T);
      /* 묶음 그리기: 물감 자국 · 튀는 물감 · 궤적 */
      const sm = new T.MeshBasicMaterial({map: this.splatTex(T), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
      this.dec = new T.InstancedMesh(new T.PlaneGeometry(.6, .6), sm, 220); this.dec.frustumCulled = false; this.dec.instanceMatrix.setUsage(T.DynamicDrawUsage); S.add(this.dec); this.di = 0;
      this.par = new T.InstancedMesh(new T.BoxGeometry(.13, .13, .13), new T.MeshBasicMaterial(), 320); this.par.frustumCulled = false; this.par.instanceMatrix.setUsage(T.DynamicDrawUsage); S.add(this.par);
      const tg = new T.CylinderGeometry(.014, .014, 1, 4); tg.translate(0, .5, 0); tg.rotateX(Math.PI/2);
      this.trm = new T.InstancedMesh(tg, new T.MeshBasicMaterial({transparent: true, opacity: .75, depthWrite: false}), 48); this.trm.frustumCulled = false; this.trm.instanceMatrix.setUsage(T.DynamicDrawUsage); S.add(this.trm);
      this.dummy = new T.Object3D(); this.col = new T.Color();
      for (let i = 0; i < 220; i++) this.dec.setColorAt(i, this.col.setHex(0xffffff)); for (let i = 0; i < 320; i++) this.par.setColorAt(i, this.col.setHex(0xffffff)); for (let i = 0; i < 48; i++) this.trm.setColorAt(i, this.col.setHex(0xffffff));
      this.dec.count = 0; this.par.count = 0; this.trm.count = 0;
      this.blob = new T.MeshBasicMaterial({map: this.blobTex(T), transparent: true, depthWrite: false});
      const shg = new T.PlaneGeometry(1.1, 1.1); shg.rotateX(-Math.PI/2); this.shd = new T.InstancedMesh(shg, this.blob, 64); this.shd.frustumCulled = false; this.shd.instanceMatrix.setUsage(T.DynamicDrawUsage); this.shd.count = 0; S.add(this.shd);
      this.bl = new T.PointLight(0xffb066, 0, 11, 1.8); this.bl.position.set(0, -50, 0); S.add(this.bl);   // 💥 폭발 번쩍 (한 개를 옮겨 가며 써요)
      this.gun(); this.ok = true; this.fit(); },
    fit(){ if (!this.R) return; const st = $("#fpRoot"); if (!st) return; const w = st.clientWidth || 800, h = st.clientHeight || 500; this.R.setSize(w, h, false); this.cam.aspect = w/h;
      this.fk = w < h ? Math.min(1.45, Math.max(1, 1.18/Math.sqrt(w/h))) : 1;   // 📱 세로 화면은 옆이 좁아서 보이는 범위를 넓혀요
      this.cam.updateProjectionMatrix(); },
    fk: 1,
    /* 🌅 노을빛 하늘 (전장 느낌) */
    sky(T){ const g = new T.SphereGeometry(140, 24, 12), c = [], p = g.attributes.position, MS = MAPS[mapI].sky, top = new T.Color(MS[0]), mid = new T.Color(MS[1]), hor = new T.Color(MS[2]);
      for (let i = 0; i < p.count; i++){ const k = Math.max(0, p.getY(i)/140), col = k > .25 ? mid.clone().lerp(top, Math.min(1, (k - .25)/.6)) : hor.clone().lerp(mid, k/.25); c.push(col.r, col.g, col.b); }
      g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({vertexColors: true, side: T.BackSide, fog: false, depthWrite: false})); m.position.set(CX, 0, CZ); this.S.add(m);
      const sc = document.createElement("canvas"); sc.width = sc.height = 128; const x = sc.getContext("2d"), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,230,1)"); gr.addColorStop(.25, "rgba(255,220,160,.8)"); gr.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      const sun = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(sc), fog: false, depthWrite: false, transparent: true})); sun.scale.set(40, 40, 1); sun.position.set(-70, 48, 38); this.S.add(sun);
      const cm = new T.MeshBasicMaterial({color: MAPS[mapI].night ? 0x8fa0d8 : 0xfff4e6, transparent: true, opacity: MAPS[mapI].night ? .22 : .8, fog: false});
      /* ☁️ 구름 8개를 한 덩어리로 (그리기 8번 → 1번) · 통째로 천천히 흘러가요 */
      const cg = new T.Group(); for (let i = 0; i < 8; i++){ const cl = new T.Mesh(new T.BoxGeometry(8 + Math.random()*10, 1.2, 4 + Math.random()*5), cm); cl.position.set(Math.random()*150 - 35, 32 + Math.random()*6, Math.random()*120 - 30); cg.add(cl); }
      try { this.merge(cg); } catch(e) {} this.S.add(cg); this.cg = cg; },
    /* 블록 그림판 (16×16) */
    mkAtlas(T){ const c = document.createElement("canvas"); c.width = 128; c.height = 128; const x = c.getContext("2d"); let seed = 11; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
      const tile = (i, f) => { const ox = (i % 8)*16, oy = Math.floor(i/8)*16; for (let px = 0; px < 16; px++) for (let py = 0; py < 16; py++){ x.fillStyle = f(px, py, rnd()); x.fillRect(ox + px, oy + py, 1, 1); } };
      const sh = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v*k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
      tile(0, (px, py, r) => sh("#6f9a3c", .82 + r*.3));
      tile(1, (px, py, r) => py < 3 + (px*7 % 3) ? sh("#6f9a3c", .82 + r*.3) : sh("#7a5a3a", .78 + r*.32));
      tile(2, (px, py, r) => sh("#8a6a46", .78 + r*.32 - (r < .06 ? .2 : 0)));
      tile(3, (px, py, r) => sh("#a3a39b", .82 + r*.18 - ((px*7 + py*3) % 23 === 0 ? .25 : 0) - (py === 15 || px === 15 ? .12 : 0)));
      tile(4, (px, py, r) => { const row = Math.floor(py/5), off = row % 2 ? 4 : 0, inb = (px + off) % 8, e = py % 5 === 4 || inb === 0; return e ? sh("#8c7a55", .75) : sh("#c9b27e", .85 + r*.15 - (inb === 1 || inb === 7 ? .08 : 0)); });
      tile(5, (px, py, r) => (px < 1 || py < 1 || px > 14 || py > 14) ? sh("#3b4521", .9) : (py === 7 || py === 8) ? sh("#2f381a", 1) : (px > 4 && px < 11 && py > 2 && py < 6 && (px + py) % 2) ? "#d8d2a8" : sh("#5c6b32", .85 + r*.2));
      tile(6, (px, py, r) => sh("#556b2f", (px % 3 === 0 ? .72 : .95) + r*.1 - (py < 1 || py > 14 ? .25 : 0)));
      tile(7, (px, py, r) => (py % 5 < 1) ? sh("#7f1d1d", 1) : sh("#d63a3a", .85 + r*.2));
      tile(8, (px, py, r) => (py % 5 < 1) ? sh("#173f6b", 1) : sh("#2f86d6", .85 + r*.2));
      tile(9, (px, py, r) => r < .2 ? sh("#2d4a1e", .7) : sh("#4f7a2e", .75 + r*.35));
      tile(10, (px, py, r) => sh("#5a3e24", (px % 4 === 0 ? .7 : .95) + r*.15));
      tile(11, (px, py, r) => (px === 7 && py % 8 < 4) ? sh("#e9e2c8", .9) : sh("#3d3f42", .85 + r*.25));
      tile(12, (px, py, r) => (((px + py) >> 2) % 2) ? sh("#1f1f1f", .9 + r*.1) : sh("#f2c230", .9 + r*.1));
      tile(13, (px, py, r) => (py === 3 || py === 12) ? sh("#2b2b2b", 1) : sh("#8b2e1f", (px % 5 === 0 ? .75 : .95) + r*.1));
      tile(14, (px, py, r) => sh("#5b6168", .85 + r*.15 - ((px % 8 === 0 || py % 8 === 0) ? .2 : 0) + ((px % 8 === 4 && py % 8 === 4) ? .3 : 0)));
      tile(15, (px, py, r) => sh("#9c4a24", (px % 3 === 0 ? .72 : .95) + r*.12 - (r < .08 ? .25 : 0)));
      tile(16, (px, py, r) => (py % 4 === 3 || (px + (Math.floor(py/4) % 2)*4) % 8 === 7) ? sh("#b8ad98", .8) : sh("#9a6b4f", .85 + r*.18));
      tile(17, (px, py, r) => { const d = Math.hypot(px - 7.5, py - 7.5); return sh("#7a5a3a", d % 3 < 1 ? .7 : .95); });
      tile(18, (px, py, r) => { const d = Math.hypot(px - 7.5, py - 7.5); return d < 7 ? sh("#8b2e1f", d < 5 ? .75 : .95) : sh("#2b2b2b", 1); });
      tile(19, (px, py, r) => (px < 1 || py < 1 || px > 14 || py > 14) ? sh("#3b4521", .9) : sh("#5c6b32", .85 + r*.15 - (px === py || px === 15 - py ? .25 : 0)));
      tile(20, (px, py, r) => sh("#eef3f7", .92 + r*.08));                                                                         // 20 눈 위
      tile(21, (px, py, r) => py < 4 + (px*5 % 3) ? sh("#eef3f7", .92 + r*.08) : sh("#7a5a3a", .78 + r*.3));                         // 21 눈 옆
      tile(22, (px, py, r) => sh("#a9d6ef", .9 + r*.12 + ((px + py*2) % 11 === 0 ? .12 : 0)));                                       // 22 얼음
      tile(23, (px, py, r) => sh("#d9b77c", (py % 5 === 4 ? .8 : .95) + r*.08));                                                      // 23 흙벽돌 옆
      tile(24, (px, py, r) => (px < 1 || py < 1 || px > 14 || py > 14) ? sh("#c9a46a", .85) : sh("#e3c48d", .92 + r*.08));            // 24 흙벽돌 위
      tile(25, (px, py, r) => sh("#e6cf98", .86 + r*.18 - ((px + py*3) % 7 === 0 ? .08 : 0)));                                     // 25 모래 바닥
      tile(26, (px, py, r) => r < .3 ? sh("#5f8a3a", .75 + r) : sh("#8b8f86", .8 + r*.2 - ((px + py) % 9 === 0 ? .2 : 0)));          // 26 이끼 돌
      tile(27, (px, py, r) => sh("#a8763f", (py % 4 === 3 ? .7 : .95) + r*.12 - ((px + (Math.floor(py/4) % 2)*8) % 16 === 0 ? .2 : 0)));   // 27 나무 판
      tile(28, (px, py, r) => r < .22 ? sh("#1d3b26", .7) : sh("#2f5d3a", .8 + r*.3));                                                // 28 침엽수 잎
      tile(29, (px, py, r) => (py === 2 || py === 13) ? ((px % 5 === 2) ? "#e9ecef" : sh("#5c6670", .95 + r*.1)) : (px === 0 || px === 15 || px === 7 || px === 8) ? sh("#5a3a1e", .8) : sh("#b0793f", (px % 7 < 1 ? .78 : .95) + r*.14));   // 29 🧱 우리가 쌓은 벽 (나무판 + 쇠띠 + 못)
      tile(30, (px, py, r) => (py === 3 || py === 12) ? sh("#2b2b2b", 1) : (py > 5 && py < 10) ? ((px + py) % 4 < 2 ? "#ffd43b" : "#1f1f1f") : sh("#e03131", .82 + r*.18 + (px > 2 && px < 5 ? .15 : 0)));   // 30 🛢️ 폭발 드럼통 옆
      tile(31, (px, py, r) => { const d = Math.hypot(px - 7.5, py - 7.5); return d > 7 ? sh("#8a1c1c", .9) : d > 5.5 ? sh("#2b2b2b", 1) : (Math.abs(px - 7.5) < 1.2 || Math.abs(py - 7.5) < 1.2) ? "#ffd43b" : sh("#c92a2a", .85 + r*.15); });   // 31 🛢️ 드럼통 위
      /* 🎄 크리스마스 그림 */
      const gift = (a, b) => (px, py, r) => { const rb = px === 7 || px === 8 || py === 7 || py === 8; return px === 0 || py === 0 || px === 15 || py === 15 ? sh(a, .72) : rb ? sh(b, .92 + r*.08) : sh(a, .92 + r*.1 + ((px + py*2) % 7 === 0 ? .16 : 0)); };
      const giftTop = (a, b) => (px, py, r) => { const dx = Math.abs(px - 7.5), dy = Math.abs(py - 7.5), bow = (Math.abs(dx - 3) < 2 && dy < 2.6) || (dx < 1 && dy < 1); return bow ? sh(b, .8 + r*.2) : gift(a, b)(px, py, r); };
      tile(32, (px, py, r) => ((px + py + 16) % 8 < 4) ? sh("#e03131", .92 + r*.1) : sh("#ffffff", .92 + r*.08));                      // 사탕 지팡이
      tile(33, gift("#d9303a", "#ffd86b")); tile(34, giftTop("#d9303a", "#ffd86b")); tile(35, gift("#2b8a4a", "#fff3f3")); tile(36, giftTop("#2b8a4a", "#ffffff")); tile(37, gift("#3b6fd4", "#ffe27a")); tile(38, giftTop("#3b6fd4", "#ffe27a"));
      tile(39, (px, py, r) => { const o = {"3,4": "#ff4d4d", "11,3": "#ffd43b", "7,8": "#4dabf7", "13,10": "#ff4d4d", "2,12": "#ffd43b", "9,13": "#ff8ad8"}, k = Object.keys(o).find(q => { const [a, b] = q.split(",").map(Number); return px - a >= 0 && px - a < 2 && py - b >= 0 && py - b < 2; }); return k ? o[k] : py < 2 && r < .7 ? "#eef6ff" : r < .2 ? sh("#14422a", .8) : sh("#23693f", .8 + r*.32); });   // 장식 트리
      tile(40, (px, py, r) => py === 0 || py === 15 ? "#fff6ec" : (py === 7 && px % 4 < 2) || (py === 8 && px % 4 >= 2) ? "#fff6ec" : [[3, 3, "#e03131"], [11, 3, "#40c057"], [3, 11, "#ffd43b"], [11, 11, "#4dabf7"]].reduce((c, [a, b, h]) => Math.abs(px - a) < 1.5 && Math.abs(py - b) < 1.5 ? h : c, sh("#b5713a", .88 + r*.16)));   // 진저브레드
      tile(41, (px, py, r) => { const d = Math.hypot(px - 7.5, py - 7.5); return px === 0 || py === 0 || px === 15 || py === 15 ? "#c98a2a" : sh("#fff0b0", 1.05 - d*.022); });                                                      // 전등
      tile(42, (px, py, r) => { const d = Math.abs(px - 7.5) + Math.abs(py - 7.5); return sh("#ffd43b", 1.12 - d*.03 + r*.05); });                                                                                         // 별
      tile(43, (px, py, r) => py < 2 || py > 13 ? sh("#8a8f96", .9 + r*.1) : (Math.abs(py - 7.5) + px) % 8 < 2 ? "#ffd43b" : sh("#33383f", .9 + r*.15));                                                                    // 컨베이어 벨트
      tile(44, (px, py, r) => py < 2 ? "#fff8ee" : py > 13 ? sh("#ffd86b", .95) : sh("#c92a35", (px % 4 === 3 ? .78 : .95) + r*.08));                                                                                      // 빨간 판자
      tile(45, (px, py, r) => py < 2 ? "#fff8ee" : py > 13 ? sh("#ffd86b", .95) : sh("#2a7d4a", (px % 4 === 3 ? .78 : .95) + r*.08));                                                                                      // 초록 판자
      tile(46, (px, py, r) => (py % 8 === 7 || (px + (py > 7 ? 8 : 0)) % 16 === 15) ? sh("#bcd0e6", .96) : sh("#e8f1fa", .94 + r*.07));                                                                                     // 눈 벽돌
      tile(47, (px, py, r) => { const o = Math.floor(py/4) % 2 ? 4 : 0; return py % 4 === 3 || (px + o) % 8 === 7 ? sh("#4b535c", .95) : sh("#98a2ad", .86 + r*.2 + ((px + o) % 8 === 0 || py % 4 === 0 ? .08 : 0)); });   // 돌벽
      const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t; },
    tileOf(b, f){ if (b === B.SNOW) return f === 0 ? 20 : f === 1 ? 2 : 21; if (b === B.SANDST) return f === 2 ? 23 : 24; /* f: 0 위 · 1 아래 · 2 옆 */ if (b === B.GRASS) return f === 0 ? 0 : f === 1 ? 2 : 1; if (b === B.LOG) return f === 2 ? 10 : 17; if (b === B.BARREL) return f === 2 ? 13 : 18; if (b === B.CRATE) return f === 2 ? 5 : 19; if (b === B.WALL) return 29; if (b === B.STONE) return 47; if (b === B.TNT) return f === 2 ? 30 : 31;
      if (b === B.GIFTR) return f ? 33 : 34; if (b === B.GIFTG) return f ? 35 : 36; if (b === B.GIFTB) return f ? 37 : 38;
      return {2: 2, 3: 3, 4: 4, 6: 6, 7: 7, 8: 8, 9: 9, 11: 11, 12: 12, 14: 14, 15: 15, 16: 16, 18: 22, 20: 25, 21: 26, 22: 27, 23: 28, 26: 32, 30: 39, 31: 40, 32: 41, 33: 42, 34: 43, 35: 44, 36: 45, 37: 46, 38: 20}[b] ?? 3; },
    /* 보이는 면만 + 🌗 모서리 그늘(입체감) */
    /* ⛏️ (2026.12.11) 블록을 캐고 쌓을 수 있게 맵을 14×14칸 조각으로 나눠 그려요 → 바뀐 조각만 다시 만들어요 (한 덩어리였을 땐 블록 하나에도 맵 전체를 다시 만들어야 했어요) */
    CS: 14, CH: null, DQ: null,
    buildWorld(T){ this.wm = new T.MeshLambertMaterial({map: this.atlas, vertexColors: true}); this.CH = new Map(); this.DQ = new Set();
      for (let cx = 0; cx*this.CS < SX; cx++) for (let cz = 0; cz*this.CS < SZ; cz++) this.chunk(cx, cz); },
    dirty(x, z){ if (!this.DQ) return; const c = this.CS; for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++){ const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= SX || Z >= SZ) continue; this.DQ.add(Math.floor(X/c) + "," + Math.floor(Z/c)); } },
    flushW(){ if (!this.DQ || !this.DQ.size) return; let n = 0; for (const k of this.DQ){ this.DQ.delete(k); const [cx, cz] = k.split(",").map(Number); this.chunk(cx, cz); if (++n >= 4) break; } },
    chunk(cx, cz){ const T = FPS3.T, P = [], N = [], U = [], C = [], I = []; let v = 0, c = this.CS, X0 = cx*c, X1 = Math.min(SX, X0 + c), Z0 = cz*c, Z1 = Math.min(SZ, Z0 + c);
      const F = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], .78], [[-1, 0, 0], [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], .78], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], .5], [[0, 0, 1], [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], .66], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], .66]];
      const op = (x, y, z) => { if (y < 0 || y >= SY || x < 0 || z < 0 || x >= SX || z >= SZ) return false; const b = V[idx(x, y, z)]; return b !== B.AIR && !SEE(b); };
      const AO = [.5, .66, .82, 1];
      for (let y = 0; y < SY; y++) for (let z = Z0; z < Z1; z++) for (let x = X0; x < X1; x++){ const b = V[idx(x, y, z)]; if (!b || CUS(b)) continue;
        F.forEach(([n, qd, br], fi) => { const ax = x + n[0], ay = y + n[1], az = z + n[2]; if (ay < 0) return; if (ax < 0 || az < 0 || ax >= SX || az >= SZ) return; if (ay < SY && V[idx(ax, ay, az)] && !SEE(V[idx(ax, ay, az)])) return;
          const ti = this.tileOf(b, fi === 2 ? 0 : fi === 3 ? 1 : 2), u0 = (ti % 8)/8, v0 = 1 - Math.floor(ti/8)/8, eu = 1/8 - .001, ev = 1/8 - .001, glow = b === B.LAMP || b === B.STAR ? 2.4 : 0;
          const ao = qd.map(c => { const t = []; if (!n[0]) t.push([c[0]*2 - 1, 0, 0]); if (!n[1]) t.push([0, c[1]*2 - 1, 0]); if (!n[2]) t.push([0, 0, c[2]*2 - 1]);
            const s1 = op(ax + t[0][0], ay + t[0][1], az + t[0][2]) ? 1 : 0, s2 = op(ax + t[1][0], ay + t[1][1], az + t[1][2]) ? 1 : 0, cn = op(ax + t[0][0] + t[1][0], ay + t[0][1] + t[1][1], az + t[0][2] + t[1][2]) ? 1 : 0;
            return AO[s1 && s2 ? 0 : 3 - (s1 + s2 + cn)]; });
          qd.forEach((c, k) => { P.push(x + c[0], y + c[1], z + c[2]); N.push(n[0], n[1], n[2]); const l = glow || br*ao[k]; C.push(l, l, l); });
          if (fi === 2 || fi === 3) U.push(u0, v0 - ev, u0 + eu, v0 - ev, u0 + eu, v0, u0, v0); else U.push(u0 + eu, v0 - ev, u0 + eu, v0, u0, v0, u0, v0 - ev);
          if (ao[0] + ao[2] < ao[1] + ao[3]) I.push(v + 1, v + 2, v + 3, v + 1, v + 3, v); else I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); }
      const key = cx + "," + cz, old = this.CH.get(key); if (old){ this.S.remove(old); old.geometry.dispose(); this.CH.delete(key); } if (!v) return;
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setAttribute("color", new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
      const m = new T.Mesh(g, this.wm); m.matrixAutoUpdate = false; this.S.add(m); this.CH.set(key, m); },
    /* 🏳️ 점령지 표시: 바닥 고리 · 빛기둥 · 깃대 · 깃발 · 글자 */
    zoneMarks(T){ this.ZM = ZONES0.map(z => { const g = new T.Group(); g.position.set(z.x, z.y + .03, z.z); if (z.in) g.scale.set(1, .52, 1);   // 🏢 건물 안 점령지: 천장에 닿지 않게 낮게
        const ring = new T.Mesh(new T.RingGeometry(z.r - .18, z.r, 48), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .7, side: T.DoubleSide, depthWrite: false})); ring.rotation.x = -Math.PI/2; g.add(ring);
        const fillM = new T.Mesh(new T.CircleGeometry(z.r - .18, 48), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .12, side: T.DoubleSide, depthWrite: false})); fillM.rotation.x = -Math.PI/2; fillM.position.y = .01; g.add(fillM);
        const pole = new T.Mesh(new T.CylinderGeometry(.05, .05, 4.2, 6), new T.MeshLambertMaterial({color: 0x8a8f96})); pole.position.set(0, 2.1, 0); g.add(pole);
        const flag = new T.Mesh(new T.PlaneGeometry(1.4, .9, 6, 1), new T.MeshLambertMaterial({color: 0xe9ecef, side: T.DoubleSide})); flag.position.set(.72, 3.7, 0); g.add(flag);
        const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "rgba(10,14,20,.72)"; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = "#fff"; x.stroke(); x.fillStyle = "#fff"; x.font = "bold 76px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(z.n, 64, 68);
        const lab = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(c), depthTest: false, transparent: true})); lab.scale.set(1.1, 1.1, 1); if (z.in) lab.scale.y /= .52; lab.position.set(0, 5, 0); lab.renderOrder = 5; g.add(lab);
        const beam = new T.Mesh(new T.CylinderGeometry(z.r - .2, z.r - .2, 2.4, 32, 1, true), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .07, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending})); beam.position.y = 1.2; g.add(beam);
        this.S.add(g); return {g, ring, fillM, flag, beam, lab}; }); },
    /* 기지 깃발 */
    props(T){ this.flags = []; [0, 1].forEach(t => { const x = t ? mx(4) + .5 : 4.5, g = new T.Group(); g.position.set(x, 1, CZ);
      const pole = new T.Mesh(new T.CylinderGeometry(.07, .07, 6, 6), new T.MeshLambertMaterial({color: 0x9aa0a6})); pole.position.y = 3; g.add(pole);
      const fl = new T.Mesh(new T.PlaneGeometry(2.2, 1.3, 8, 1), new T.MeshLambertMaterial({color: TEAM[t].c3, side: T.DoubleSide})); fl.position.set(t ? -1.15 : 1.15, 5.2, 0); g.add(fl); this.flags.push(fl); this.S.add(g); }); },
    /* 🎄 꼬마전구(두 묶음이 번갈아 반짝) · 내리는 눈(그리기 한 번) · 밤하늘 별과 오로라 */
    xmas(T){ this.XM = null; const MP = MAPS[mapI]; if (!MP.x) return; const o = this.XM = {t: 0, L: [], sn: null}, cs = [0xff5a5a, 0xffd43b, 0x69db7c, 0x74c0fc, 0xff9ee5], d = new T.Object3D(), cl = new T.Color();
      const bg = new T.BoxGeometry(.15, .19, .15); for (const k of [0, 1]){ const P = XL.filter((_, i) => i % 8 < 4 ? !k : k); if (!P.length) continue; const m = new T.InstancedMesh(bg, new T.MeshBasicMaterial({fog: false}), P.length);
        P.forEach(([x, y, z, c], i) => { d.position.set(x, y, z); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, cl.setHex(cs[c % 5])); }); m.matrixAutoUpdate = false; this.S.add(m); o.L.push(m); }
      const HS = 20, pos = [], n = matchMedia("(pointer:coarse)").matches ? 500 : 800; let sd = 5; const rn = () => (sd = (sd*16807) % 2147483647)/2147483647;
      for (let i = 0; i < n*3 && pos.length < n*6; i++){ const x = rn()*SX, z = rn()*SZ, y = rn()*HS; let top = SY - 1; while (top > 0 && !solid(Math.floor(x), top, Math.floor(z))) top--; if (top > 4) continue; pos.push(x, y, z, x, y + HS, z); }   // 지붕 아래에는 눈이 안 와요
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), gr = x.createRadialGradient(16, 16, 0, 16, 16, 15); gr.addColorStop(0, "#fff"); gr.addColorStop(.5, "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
      o.sn = new T.Points(g, new T.PointsMaterial({map: new T.CanvasTexture(c), color: 0xffffff, size: .17, transparent: true, opacity: .9, depthWrite: false})); o.sn.frustumCulled = false; o.HS = HS; this.S.add(o.sn);
      if (!MP.night) return;
      const sp = []; for (let i = 0; i < 420; i++){ const a = rn()*6.283, e = .12 + rn()*1.35; sp.push(CX + Math.cos(a)*Math.cos(e)*132, Math.sin(e)*132, CZ + Math.sin(a)*Math.cos(e)*132); }
      const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(sp, 3)); this.S.add(new T.Points(sg, new T.PointsMaterial({color: 0xffffff, size: 1.7, sizeAttenuation: false, fog: false, depthWrite: false})));
      const ac = document.createElement("canvas"); ac.width = 256; ac.height = 64; const q = ac.getContext("2d"); for (let i = 0; i < 256; i++){ const h = 30 + Math.sin(i*.09)*12 + Math.sin(i*.23)*7, e = Math.min(1, i/40, (255 - i)/40), l = q.createLinearGradient(0, 64 - h, 0, 64); l.addColorStop(0, "rgba(150,110,255,0)"); l.addColorStop(.45, `rgba(90,200,255,${.28*e})`); l.addColorStop(.85, `rgba(90,255,170,${.6*e})`); l.addColorStop(1, "rgba(90,255,170,0)"); q.fillStyle = l; q.fillRect(i, 0, 1, 64); }
      const am = new T.MeshBasicMaterial({map: new T.CanvasTexture(ac), transparent: true, fog: false, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending});
      for (const s of [-1, 1]){ const w = new T.Mesh(new T.CylinderGeometry(118, 118, 46, 32, 1, true, s < 0 ? 2.2 : 5.3, 1.9), am); w.position.set(CX, 44, CZ); this.S.add(w); } },
    /* 🪜 사다리: 나무 기둥 둘 + 발판 (모두 한 묶음으로 그려요) */
    ladders(T){ if (!LAD.length) return; const M = []; for (const L of LAD){ const h = L.top - L.y0 + .9, cx = L.x + .5 + L.dx*.42, cz = L.z + .5 + L.dz*.42, sx = L.dz ? 1 : 0, sz = L.dx ? 1 : 0;
        [-.34, .34].forEach(o => M.push([cx + sx*o, L.y0 + h/2, cz + sz*o, .09, h, .09]));
        for (let y = L.y0 + .25; y < L.top + .8; y += .33) M.push([cx, y, cz, sx ? .74 : .07, .07, sz ? .74 : .07]); }
      const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({color: 0xb5793a}), M.length), d = new T.Object3D();
      M.forEach(([x, y, z, w, h, dp], i) => { d.position.set(x, y, z); d.scale.set(w, h, dp); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); this.S.add(im); },
    /* 🎁 바닥 아이템: 둥둥 뜬 그림 + 바닥 빛 고리 */
    items(T){ this.IT = ITM.map(it => { const ty = ITYPE[it.t], k = "it" + it.t;
        if (!this.M_) this.M_ = {}; if (!this.M_[k]){ const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d"), g = x.createRadialGradient(48, 48, 8, 48, 48, 46);
          g.addColorStop(0, ty.cs + "cc"); g.addColorStop(1, ty.cs + "00"); x.fillStyle = g; x.fillRect(0, 0, 96, 96); x.font = "54px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ty.e, 48, 52);
          this.M_[k] = new T.SpriteMaterial({map: new T.CanvasTexture(c), transparent: true, depthWrite: false}); }
        const sp = new T.Sprite(this.M_[k]); sp.scale.set(.9, .9, 1); this.S.add(sp);
        const ring = new T.Mesh(new T.RingGeometry(.32, .46, 20), new T.MeshBasicMaterial({color: ty.c, transparent: true, opacity: .75, side: T.DoubleSide, depthWrite: false})); ring.rotation.x = -Math.PI/2; ring.position.set(it.x, it.y + .03, it.z); this.S.add(ring);
        return {sp, ring}; }); },
    splatTex(T){ const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#fff";
      x.beginPath(); x.arc(32, 32, 16, 0, 7); x.fill(); for (let i = 0; i < 10; i++){ const a = i/10*7 + Math.random()*.4, r = 17 + Math.random()*11; x.beginPath(); x.arc(32 + Math.cos(a)*r, 32 + Math.sin(a)*r, 2.5 + Math.random()*5, 0, 7); x.fill(); }
      return new T.CanvasTexture(c); },
    blobTex(T){ const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); },
    /* ⚡ (2026.12.09 렉 줄이기) 병사 한 명이 작은 조각 40개쯤이라 8명이면 그리기가 300번이 넘었어요.
       → 같이 움직이는 조각(팔·다리·머리…)끼리, 같은 색끼리 한 덩어리로 합쳐서 그리기 횟수를 크게 줄여요.
       → 반짝이는 고급 재질 대신 가벼운 재질로 바꿔요(태블릿·크롬북에서 훨씬 빨라요). 모양·움직임은 그대로예요. */
    lite(m){ if (!m || !m.isMeshStandardMaterial) return m; const C = this.LM || (this.LM = new Map()); let L = C.get(m); if (L) return L;
      const T = FPS3.T; L = new T.MeshLambertMaterial({color: m.color.clone(), map: m.map || null, emissive: m.emissive ? m.emissive.clone() : 0x000000, emissiveIntensity: m.emissiveIntensity == null ? 1 : m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, side: m.side});
      C.set(m, L); return L; },
    merge(root, keep, vcM){ const T = FPS3.T, groups = [], VC = vcM || this.VC || (this.VC = new T.MeshLambertMaterial({vertexColors: true})), tc = new T.Color();
      root.traverse(o => { if (o.isGroup || o === root) groups.push(o); });
      groups.forEach(G => { const by = new Map();
        G.children.slice().forEach(m => { if (m.isMesh && !m.visible && !m.children.length){ G.remove(m); m.geometry.dispose(); return; } if (!m.isMesh || m.children.length || !m.geometry || !m.geometry.attributes.position) return; const src = m.material, mt = this.lite(src);
          const vc = !Array.isArray(src) && src !== keep && !src.map && !src.transparent && !src.vertexColors && src.side !== T.DoubleSide;   // 무늬 없는 단색 조각은 색을 조각에 칠해서 한 덩어리로
          const k = vc ? "vc" : mt.uuid; if (!by.has(k)) by.set(k, {mt: vc ? VC : mt, vc, L: []}); by.get(k).L.push(m); });
        by.forEach(({mt, vc, L}) => { if (L.length < 2 && !vc){ L.forEach(m => { m.material = mt; }); return; }
          let nv = 0, ni = 0; const parts = L.map(m => { m.updateMatrix(); let g = m.geometry.clone(); g.applyMatrix4(m.matrix); if (!g.attributes.uv) g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2), 2)); const c = g.attributes.position.count; const ix = g.index ? g.index.array : Array.from({length: c}, (_, i) => i); const r = {g, c, ix, ov: nv, col: vc ? tc.copy(m.material.color).add(m.material.emissive ? new T.Color(m.material.emissive).multiplyScalar((m.material.emissiveIntensity == null ? 1 : m.material.emissiveIntensity)*.6) : new T.Color(0, 0, 0)).clone() : null}; nv += c; ni += ix.length; return r; });
          const pos = new Float32Array(nv*3), nor = new Float32Array(nv*3), uv = new Float32Array(nv*2), CL = vc ? new Float32Array(nv*3) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let io = 0;
          parts.forEach(({g, c, ix, ov, col}) => { if (CL) for (let i = 0; i < c; i++){ CL[(ov + i)*3] = Math.min(1, col.r); CL[(ov + i)*3 + 1] = Math.min(1, col.g); CL[(ov + i)*3 + 2] = Math.min(1, col.b); } pos.set(g.attributes.position.array, ov*3); if (g.attributes.normal) nor.set(g.attributes.normal.array, ov*3); uv.set(g.attributes.uv.array, ov*2); for (let i = 0; i < ix.length; i++) I[io++] = ix[i] + ov; g.dispose(); });
          const bg = new T.BufferGeometry(); bg.setAttribute("position", new T.BufferAttribute(pos, 3)); bg.setAttribute("normal", new T.BufferAttribute(nor, 3)); bg.setAttribute("uv", new T.BufferAttribute(uv, 2)); if (CL) bg.setAttribute("color", new T.BufferAttribute(CL, 3)); bg.setIndex(new T.BufferAttribute(I, 1)); bg.computeBoundingSphere();
          L.forEach(m => { G.remove(m); m.geometry.dispose(); }); G.add(new T.Mesh(bg, mt)); }); });
      return root; },
    /* 🪖 네모 동물 병사 (모양은 FPC.build — 상점 미리보기와 같아요) */
    char(a){ const T = FPS3.T; let o = this.chars.get(a); if (o) return o;
      o = FPC.build(T, a.look, a.team, a.ix); if (a.zb) o.armR.children.slice().forEach(c => { if (c.isGroup) o.armR.remove(c); });   // 🧟 좀비는 총이 없어요
      /* ⚡ (2026.12.10) 팀 색 띠도 색칠 조각에 함께 묶어요(병사마다 그리기 3번 줄임) · 맞으면 몸 전체가 하얗게 번쩍 → 맞힌 게 더 잘 보여요 */
      o.fm = new T.MeshLambertMaterial({vertexColors: true});
      try { this.merge(o.g, null, o.fm); } catch(e){ console.warn("[페인트 대작전] 묶기", e); }
      if (a.zb) this.zomb(o, a);
      /* ⚡ (2026.12.23 렉 줄이기) 멀리 있는 병사는 통째로 한 덩어리 모형으로 그려요 (병사 하나 그리기 15번쯤 → 1번) */
      try { o.far = this.farMesh(o); if (o.far) o.g.add(o.far); } catch(e){ o.far = null; console.warn("[페인트 대작전] 먼 모형", e); }
      /* 발밑 그림자는 모두 한 묶음(InstancedMesh)으로 그려요 → 병사마다 그리기 1번씩 줄었어요 */
      o.mark = new T.Mesh(new T.ConeGeometry(.14, .22, 4), new T.MeshBasicMaterial({color: TEAM[a.team].c3})); o.mark.rotation.x = Math.PI; o.mark.position.y = 2.5; o.g.add(o.mark);   // 우리 팀 ▼
      /* 🏷️ 이름표: 누구인지 머리 위에 (우리 팀은 벽 너머로도 · 상대 팀은 보일 때만) · 좀비는 👑 대장만 */
      if (!a.zb || ZBOSS(a.zt) || a.zt === 9) { const c = document.createElement("canvas"); c.width = 320; c.height = 72; const x = c.getContext("2d"), nm = `${a.ani} ${a.name}`;
        x.font = "bold 34px 'Jua', sans-serif"; const w = Math.min(312, x.measureText(nm).width + 28);
        x.fillStyle = "rgba(12,16,24,.72)"; x.beginPath(); x.roundRect((320 - w)/2, 8, w, 54, 18); x.fill(); x.lineWidth = 4; x.strokeStyle = TEAM[a.team].c; x.stroke();
        x.fillStyle = a.hum ? "#ffffff" : "#ced4da"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(nm, 160, 36, 300);
        const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const ally = me && a.team === me.team;
        o.tag = new T.Sprite(new T.SpriteMaterial({map: tx, transparent: true, depthTest: !ally, depthWrite: false, sizeAttenuation: false})); o.tag.scale.set(.36/(a.zs || 1), .081/(a.zs || 1), 1); o.tag.position.y = a.zb ? 2.4 : 2.95; o.tag.renderOrder = 6; o.g.add(o.tag); }   // 멀리 있어도 같은 크기로 읽혀요
      this.S.add(o.g); this.chars.set(a, o); return o; },
    /* 🔍 남은 좀비 화살표: 화면 안이면 머리 위에 '🧟 몇 m', 화면 밖이면 가장자리에 그쪽을 가리키는 화살표 */
    zfMarks(L, cam){ if (!root) return; let box = this.zfBox;
      if (!L.length){ if (box && box.style.display !== "none") box.style.display = "none"; return; }
      if (!box || !box.isConnected){ box = this.zfBox = document.createElement("div"); box.className = "fp-zf"; root.appendChild(box); box.innerHTML = "<i></i><i></i><i></i>"; }
      box.style.display = ""; const W_ = root.clientWidth, H_ = root.clientHeight, v = this.zfV || (this.zfV = new FPS3.T.Vector3());
      [...box.children].forEach((e, j) => { const b = L[j]; if (!b){ e.style.display = "none"; return; } e.style.display = "";
        v.set(b.x, b.y + 2.4*(b.zs || 1), b.z).project(cam); let x = v.x, y = v.y; const back = v.z > 1; if (back){ x = -x; y = -y; }
        const dist = Math.round(Math.hypot(b.x - me.x, b.z - me.z)), inside = !back && Math.abs(x) < .9 && Math.abs(y) < .86;
        if (inside){ e.className = "in"; e.innerHTML = `🧟 <b>${dist}m</b>`; e.style.left = ((x + 1)/2*W_) + "px"; e.style.top = ((1 - y)/2*H_) + "px"; e.style.transform = "translate(-50%,-120%)"; }
        else { const an = Math.atan2(y, x), k = Math.min(.9/Math.abs(Math.cos(an) || 1e-6), .82/Math.abs(Math.sin(an) || 1e-6)), ex = Math.cos(an)*k, ey = Math.sin(an)*k;
          e.className = "out"; e.innerHTML = `<s style="transform:rotate(${-an}rad)">➤</s><b>${dist}m</b>`; e.style.left = ((ex + 1)/2*W_) + "px"; e.style.top = ((1 - ey)/2*H_) + "px"; e.style.transform = "translate(-50%,-50%)"; } }); },
    /* ⚡ 먼 모형: 지금 자세 그대로 모든 조각을 한 덩어리로 굳혀요 (무늬 그림은 평균 색으로) */
    texAvg(tx){ const C = this.TAC || (this.TAC = new Map()); if (C.has(tx)) return C.get(tx); let c = null;
      try { const im = tx.image; if (im && im.width){ const cv = document.createElement("canvas"); cv.width = cv.height = 4; const x = cv.getContext("2d", {willReadFrequently: true}); x.drawImage(im, 0, 0, 4, 4);
        const d = x.getImageData(0, 0, 4, 4).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4){ if (d[i + 3] < 40) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
        if (n) c = new FPS3.T.Color().setRGB(r/n/255, g/n/255, b/n/255, FPS3.T.SRGBColorSpace); } } catch(e) {}
      C.set(tx, c); return c; },
    farMesh(o){ const T = FPS3.T, g = o.g; g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(g.matrixWorld).invert(), M = new T.Matrix4(), tc = new T.Color(), parts = []; let nv = 0;
      g.traverse(m => { if (!m.isMesh || m === o.mark) return; for (let p = m; p && p !== g; p = p.parent) if (!p.visible) return;
        const mt = Array.isArray(m.material) ? m.material[0] : m.material, src = m.geometry; if (!mt || mt.transparent || !src || !src.attributes.position) return;
        const geo = src.index ? src.toNonIndexed() : src.clone(); M.multiplyMatrices(inv, m.matrixWorld); geo.applyMatrix4(M); if (!geo.attributes.normal) geo.computeVertexNormals();
        tc.set(0xffffff); if (mt.color) tc.copy(mt.color); if (mt.map){ const av = this.texAvg(mt.map); if (av) tc.multiply(av); } else if (mt.emissive && !mt.vertexColors) tc.add(mt.emissive);
        const n = geo.attributes.position.count, col = new Float32Array(n*3), ca = mt.vertexColors ? geo.attributes.color : null;
        for (let i = 0; i < n; i++){ col[i*3] = Math.min(1, (ca ? ca.getX(i) : 1)*tc.r); col[i*3 + 1] = Math.min(1, (ca ? ca.getY(i) : 1)*tc.g); col[i*3 + 2] = Math.min(1, (ca ? ca.getZ(i) : 1)*tc.b); }
        parts.push({geo, col, n}); nv += n; });
      if (!nv) return null;
      const pos = new Float32Array(nv*3), nor = new Float32Array(nv*3), cl = new Float32Array(nv*3); let k = 0;
      parts.forEach(({geo, col, n}) => { pos.set(geo.attributes.position.array.subarray(0, n*3), k*3); nor.set(geo.attributes.normal.array.subarray(0, n*3), k*3); cl.set(col, k*3); k += n; geo.dispose(); });
      const bg = new T.BufferGeometry(); bg.setAttribute("position", new T.BufferAttribute(pos, 3)); bg.setAttribute("normal", new T.BufferAttribute(nor, 3)); bg.setAttribute("color", new T.BufferAttribute(cl, 3)); bg.computeBoundingSphere();
      const fm = new T.Mesh(bg, new T.MeshLambertMaterial({vertexColors: true})); fm.visible = false; return fm; },
    /* 몇 걸음부터 먼 모형으로 바꿀지 (버벅이면 저절로 더 가깝게) — 태블릿·휴대폰은 처음부터 조금 가깝게 */
    lodD: 0, lod0(){ return matchMedia("(pointer:coarse)").matches ? 16 : 22; },
    /* 🧟 초록 물감 좀비: 털·옷을 초록빛으로 · 팔을 앞으로 · 몸집은 종류마다 */
    zomb(o, a){ const T = FPS3.T, zc = ZT[a.zt] ? ZT[a.zt].col : 0x7ed36f, G = new T.Color(zc);
      o.g.traverse(m => { if (!m.isMesh || m === o.mark) return; const ca = m.geometry.attributes.color;
        if (ca && m.material.vertexColors){ for (let i = 0; i < ca.count; i++){ ca.setXYZ(i, ca.getX(i)*.5 + G.r*.42, ca.getY(i)*.5 + G.g*.5, ca.getZ(i)*.5 + G.b*.36); } ca.needsUpdate = true; }
        else if (m.material !== o.teamM && m.material.color){ m.material = m.material.clone(); m.material.color.lerp(G, .45); } });
      o.teamM.color.setHex(zc); o.g.scale.setScalar(a.zs || 1); o.armL.rotation.z = 0; },
    /* 🎁 보급 상자 (우리 기지 가운데) */
    core(T){ const g = new T.Group(); g.position.set(CORE_P[0], 1, CORE_P[1]);
      const wood = new T.MeshLambertMaterial({color: 0xc98a3c}), dark = new T.MeshLambertMaterial({color: 0x6b4423}), gold = new T.MeshLambertMaterial({color: 0xffd43b, emissive: 0x6b5200});
      const bx = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
      bx(1.5, 1.1, 1.5, wood, 0, .55, 0); bx(1.56, .12, 1.56, dark, 0, .2, 0); bx(1.56, .12, 1.56, dark, 0, .9, 0); bx(.22, 1.14, 1.58, gold, 0, .55, 0); bx(1.58, 1.14, .22, gold, 0, .55, 0);
      const ring = new T.Mesh(new T.RingGeometry(1.7, 1.95, 40), new T.MeshBasicMaterial({color: 0xffd43b, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false})); ring.rotation.x = -Math.PI/2; ring.position.y = .03; g.add(ring);
      const c = document.createElement("canvas"); c.width = 320; c.height = 72; const x = c.getContext("2d"); x.fillStyle = "rgba(12,16,24,.75)"; x.beginPath(); x.roundRect(10, 8, 300, 56, 18); x.fill(); x.lineWidth = 4; x.strokeStyle = "#ffd43b"; x.stroke();
      x.fillStyle = "#fff"; x.font = "bold 32px 'Jua', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("🎁 보급 상자를 지켜요", 160, 37, 290);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const lab = new T.Sprite(new T.SpriteMaterial({map: tx, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false})); lab.scale.set(.4, .09, 1); lab.position.y = 2.2; lab.renderOrder = 6; g.add(lab);
      this.S.add(g); this.CO = {g, ring, wood}; },
    /* ⛏️🧱 짓기 그림: 바라보는 블록 테두리 · 놓을 자리 미리보기 · 1인칭 곡괭이 · 🌵 가시 덫 · 🪂 보급 상자 */
    bld(T){ const S = this.S;
      this.hl = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.02, 1.02, 1.02)), new T.LineBasicMaterial({color: 0xffffff, transparent: true, opacity: .9, depthTest: true})); this.hl.visible = false; S.add(this.hl);
      this.gh = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({color: 0x69db7c, transparent: true, opacity: .28, depthWrite: false})); this.gh.visible = false; S.add(this.gh);
      const pk = new T.Group(), wd = new T.MeshLambertMaterial({color: 0x8b5a2b}), st = new T.MeshLambertMaterial({color: 0xadb5bd}), gl = new T.MeshLambertMaterial({color: 0x4dabf7, emissive: 0x0b3a66});
      const bx = (w, h, d, m, x, y, z, rz = 0) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.z = rz; pk.add(b); return b; };
      bx(.07, .62, .07, wd, 0, 0, 0); bx(.5, .09, .09, st, 0, .3, 0); bx(.12, .07, .07, gl, .27, .28, 0, -.5); bx(.12, .07, .07, gl, -.27, .28, 0, .5);
      pk.scale.setScalar(.62); pk.position.set(.34, -.34, -.66); pk.rotation.set(-.2, .3, -.5); pk.visible = false; this.pick = pk; this.cam.add(pk);
      const cub = new T.Mesh(new T.BoxGeometry(.2, .2, .2), new T.MeshLambertMaterial({map: this.atlas})); const uv = cub.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (5 + uv.getX(i))/8 - .001*(uv.getX(i) - .5), 1 - (3 + 1 - uv.getY(i))/8 + .001*(uv.getY(i) - .5)); uv.needsUpdate = true;
      cub.position.set(-.28, -.26, -.55); cub.visible = false; this.cub = cub; this.cam.add(cub);
      const pl = new T.InstancedMesh(new T.BoxGeometry(.92, .07, .92), new T.MeshLambertMaterial({color: 0xffffff}), 60), sk = new T.ConeGeometry(.07, .42, 5); sk.translate(0, .21, 0);
      const sp = new T.InstancedMesh(sk, new T.MeshLambertMaterial({color: 0xdee2e6, emissive: 0x222222}), 540); [pl, sp].forEach(m => { m.count = 0; m.frustumCulled = false; S.add(m); }); this.trp = {pl, sp, v: -1};
      this.drp = []; },
    trapsDraw(){ const P = this.trp; if (!P || P.v === trVer) return; P.v = trVer; const d = this.dummy; let n = 0, k = 0;
      for (const t of TRP){ if (n >= 60) break; P.pl.setColorAt(n, this.col.setHex([0x5c3d24, 0x9be7ff, 0xff8cc8][t.k | 0])); d.rotation.set(0, 0, 0); d.scale.set(1, t.k === 2 ? 2.4 : 1, 1); d.position.set(t.x + .5, t.y + .035, t.z + .5); d.updateMatrix(); P.pl.setMatrixAt(n++, d.matrix); d.scale.set(1, 1, 1); if (t.k === 2) continue;
        for (let i = 0; i < 9; i++){ if (t.k === 1){ if (i % 4) continue; d.scale.set(1.5, .35, 1.5); } d.position.set(t.x + .2 + (i % 3)*.3, t.y + .05, t.z + .2 + Math.floor(i/3)*.3); d.rotation.set((i % 2 - .5)*.3, 0, ((i >> 1) % 2 - .5)*.3); d.updateMatrix(); P.sp.setMatrixAt(k++, d.matrix); } }
      P.pl.count = n; P.sp.count = k; P.pl.instanceMatrix.needsUpdate = P.sp.instanceMatrix.needsUpdate = true; if (P.pl.instanceColor) P.pl.instanceColor.needsUpdate = true; },
    /* 🪟💚🎃🎨 모형이 있는 블록: 조각 상자를 한 묶음으로 (그리기 3번) · 블록이 바뀔 때만 다시 놓고, 포탑 머리만 매번 돌려요 */
    spcDraw(T){ if (!this.spc){ const bx = new T.BoxGeometry(1, 1, 1), mk = (m, n) => { const q = new T.InstancedMesh(bx, m, n); for (let i = 0; i < n; i++) q.setColorAt(i, this.col.setHex(0xffffff)); q.count = 0; q.frustumCulled = false; this.S.add(q); return q; };
        this.spc = {p: mk(new T.MeshLambertMaterial({color: 0xffffff}), 1600), g: mk(new T.MeshBasicMaterial({color: 0xa5e3ff, transparent: true, opacity: .26, depthWrite: false}), 220), h: mk(new T.MeshLambertMaterial({color: 0xffffff}), 120), v: -1, T: []}; }
      const P = this.spc, d = this.dummy, put = (q, x, y, z, w, h, l, c) => { if (q.count >= q.instanceMatrix.count) return; d.position.set(x, y, z); d.rotation.set(0, 0, 0); d.scale.set(w, h, l); d.updateMatrix(); q.setMatrixAt(q.count, d.matrix); q.setColorAt(q.count, this.col.setHex(c)); q.count++; };
      if (P.v !== bkVer){ P.v = bkVer; P.p.count = P.g.count = 0; const old = new Map(P.T.map(t => [t.i, t.yaw])); P.T = [];
        SPB.forEach((s, i) => { const [x, y, z] = cellXYZ(i), X = x + .5, Z = z + .5, p = P.p;
          if (s.t === B.WIN){ const c = 0xb5793a; for (const a of [-.44, .44]) for (const b of [-.44, .44]) put(p, X + a, y + .5, Z + b, .12, 1, .12, c); for (const h of [.05, .95]){ put(p, X, y + h, Z, 1, .1, 1, c); } put(P.g, X, y + .5, Z, .84, .8, .84, 0xffffff); }
          else if (s.t === B.HEAL){ put(p, X, y + .42, Z, .86, .84, .86, 0xf8f9fa); put(p, X, y + .9, Z, .6, .14, .6, 0x51cf66); for (const [w, l] of [[.9, .5], [.5, .9]]){ put(p, X, y + .45, Z, w === .9 ? .92 : .56, .18, w === .9 ? .56 : .92, 0x2fbf5f); put(p, X, y + .45, Z, w === .9 ? .92 : .18, .56, w === .9 ? .18 : .92, 0x2fbf5f); } }
          else if (s.t === B.DECOY){ put(p, X, y + .3, Z, .14, .6, .14, 0x8b5a2b); put(p, X, y + .72, Z, .46, .5, .3, 0x4dabf7); put(p, X, y + .82, Z, 1.1, .13, .13, 0x8b5a2b); put(p, X, y + 1.22, Z, .54, .5, .54, 0xff922b); put(p, X, y + 1.52, Z, .1, .14, .1, 0x2f9e44);
            for (const q of [-1, 1]){ for (const o of [-.13, .13]){ put(p, X + q*.27, y + 1.28, Z + o, .03, .1, .1, 0x2b1a08); put(p, X + o, y + 1.28, Z + q*.27, .1, .1, .03, 0x2b1a08); } put(p, X + q*.27, y + 1.1, Z, .03, .07, .3, 0x2b1a08); put(p, X, y + 1.1, Z + q*.27, .3, .07, .03, 0x2b1a08); } }
          else { put(p, X, y + .1, Z, .94, .2, .94, 0x495057); put(p, X, y + .5, Z, .5, .7, .5, 0x868e96); put(p, X, y + .5, Z, .56, .16, .56, 0xff6b6b); put(p, X, y + .88, Z, .7, .1, .7, 0x495057); P.T.push({i, X, Y: y + 1.12, Z, yaw: old.has(i) ? old.get(i) : Math.PI/2, to: Math.PI/2}); } });
        for (const q of [P.p, P.g]){ q.instanceMatrix.needsUpdate = true; q.instanceColor.needsUpdate = true; } }
      P.h.count = 0; for (const t of P.T){ if ((frame + t.i) % 10 === 0){ let bd = 13; for (const b of A){ if (!b.zb || !b.alive) continue; const L = Math.hypot(b.x - t.X, b.z - t.Z); if (L < bd){ bd = L; t.to = Math.atan2(b.x - t.X, b.z - t.Z); } } }
        let dy = t.to - t.yaw; while (dy > Math.PI) dy -= Math.PI*2; while (dy < -Math.PI) dy += Math.PI*2; t.yaw += dy*.2; const sn = Math.sin(t.yaw), cs = Math.cos(t.yaw);
        for (const [f, h, w, hh, l, c] of [[0, 0, .5, .36, .56, 0xff6b6b], [.44, .02, .16, .16, .5, 0x343a40], [-.1, .24, .22, .14, .3, 0xffd43b]]){ if (P.h.count >= 120) break; d.position.set(t.X + sn*f, t.Y + h, t.Z + cs*f); d.rotation.set(0, t.yaw, 0); d.scale.set(w, hh, l); d.updateMatrix(); P.h.setMatrixAt(P.h.count, d.matrix); P.h.setColorAt(P.h.count++, this.col.setHex(c)); } }
      if (P.h.count){ P.h.instanceMatrix.needsUpdate = true; P.h.instanceColor.needsUpdate = true; } },
    dropsDraw(T){ while (this.drp.length < DROPS.length){ const g = new T.Group(), wood = new T.MeshLambertMaterial({color: 0x4dabf7}), band = new T.MeshLambertMaterial({color: 0xffffff});
        const c = new T.Mesh(new T.BoxGeometry(.9, .8, .9), wood); c.position.y = .4; g.add(c); const b1 = new T.Mesh(new T.BoxGeometry(.94, .82, .18), band); b1.position.y = .4; g.add(b1); const b2 = new T.Mesh(new T.BoxGeometry(.18, .82, .94), band); b2.position.y = .4; g.add(b2);
        const ch = new T.Mesh(new T.SphereGeometry(1.4, 12, 6, 0, Math.PI*2, 0, Math.PI/2), new T.MeshLambertMaterial({color: 0xff8787, side: T.DoubleSide})); ch.position.y = 2.6; g.add(ch); g.userData.ch = ch;
        const bm2 = new T.Mesh(new T.CylinderGeometry(.06, .06, 30, 6), new T.MeshBasicMaterial({color: 0x74c0fc, transparent: true, opacity: .35, depthWrite: false})); bm2.position.y = 15; g.add(bm2);
        this.S.add(g); this.drp.push(g); }
      this.drp.forEach((g, j) => { const d = DROPS[j]; g.visible = !!d; if (!d) return; g.position.set(d.x, d.y, d.z); g.userData.ch.visible = d.y > d.ty + .3; g.rotation.y = frame*.01; }); },
    unchar(a){ const o = this.chars.get(a); if (!o || !this.S) return; this.S.remove(o.g); if (o.tag){ o.tag.material.map.dispose(); o.tag.material.dispose(); } o.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); if (o.fm) o.fm.dispose(); this.chars.delete(a); },
    /* 내 블래스터 (1인칭) */
    gun(){ const T = FPS3.T; if (!T || !this.cam) return; if (this.view) this.cam.remove(this.view); const W = me ? me.w : "rf", sk = me && me.look ? me.look.skin : "team", tm = me ? me.team : 0, tc = TEAM[tm].c3;
      if (GUN[W] && GUN[W].mel){ const g = new T.Group(), m = FPC.melee(T, GUN[W].mk, tc); m.rotation.set(-.55, 0, -.35); g.add(m); g.userData.mz = -.6; g.userData.mel = m; g.scale.setScalar(.62); g.position.set(.3, -.36, -.5); this.view = g; this.cam.add(g); this.fl = null; return; }   // 🔪 근접 무기 (1인칭)
      const g = FPC.gun(T, W, FPC.gunMat(T, sk, tc), tc, true); try { this.merge(g); } catch(e) {}
      const fl = new T.Mesh(new T.PlaneGeometry(.26, .26), new T.MeshBasicMaterial({color: 0xffe08a, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending})); fl.position.set(0, .01, g.userData.mz); fl.visible = false; g.add(fl); this.fl = fl;
      g.scale.setScalar(.46); g.position.set(.22, -.2, -.5); this.view = g; this.cam.add(g); },
    tracer(a, ex, ey, ez, thin){ if (!this.ok) return; const T = FPS3.T;
      let sx = a.x, sy = eyeOf(a) - .12, sz = a.z; if (a.me && this.view){ const v = new T.Vector3(.22, -.18, -.85); this.cam.localToWorld(v); sx = v.x; sy = v.y; sz = v.z; }
      if (a.w === "flame"){ const dx = ex - sx, dy = ey - sy, dz = ez - sz, L = Math.hypot(dx, dy, dz) || 1; for (let i = 0; i < 2; i++){ const v = 9 + Math.random()*4; this.fxAdd("glow", .55, 1, sx, sy, sz, dx/L*v + (Math.random() - .5)*1.5, dy/L*v + Math.random(), dz/L*v + (Math.random() - .5)*1.5, 16 + Math.random()*8, [0xff6b00, 0xffa94d, 0xffd43b][i % 3], -1, .9); } return; }
      const RB = [0xff6b6b, 0xffa94d, 0xffd43b, 0x69db7c, 0x4dabf7, 0x9775fa], W = a.w, c = W === "laser" ? 0x8ff0ff : W === "rainbow" ? RB[frame % 6] : TEAM[a.team].c3;
      if (this.TR.length >= 48) this.TR.shift(); this.TR.push({s: [sx, sy, sz], e: [ex, ey, ez], t: W === "sn" ? 14 : W === "laser" ? 6 : 5, w: W === "sn" ? 2.4 : W === "laser" ? 2 : thin ? .6 : W === "rainbow" ? 1.5 : 1, c});
      if (W === "laser") this.fxAdd("glow", .5, 1, ex, ey, ez, 0, .3, 0, 10, 0x9be7ff, 0, 1); },
    /* ✨ 반짝이 묶음 (모양마다 Points 하나 · 그리기 1번씩) */
    FXP: {},
    fxPool(tex, size, add){ const k = tex + size + add; let P = this.FXP[k]; if (P) return P; const T = FPS3.T, cap = 180, pos = new Float32Array(cap*3), col = new Float32Array(cap*3);
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("color", new T.BufferAttribute(col, 3)); g.setDrawRange(0, 0);
      const pts = new T.Points(g, new T.PointsMaterial({map: FPC.sprTex(T, tex), size, vertexColors: true, transparent: true, depthWrite: false, alphaTest: add ? 0 : .15, blending: add ? T.AdditiveBlending : T.NormalBlending})); pts.frustumCulled = false; this.S.add(pts);
      return (this.FXP[k] = {pts, pos, col, L: [], add, cap}); },
    fxAdd(tex, size, add, x, y, z, vx, vy, vz, t, c, g = 0, drag = 1){ if (!this.ok) return; const P = this.fxPool(tex, size, add); if (P.L.length >= P.cap) P.L.shift(); const C = this.col.setHex(c); P.L.push({x, y, z, vx, vy, vz, t, T: t, r: C.r, gg: C.g, b: C.b, g, drag}); },
    fxStep(){ for (const k in this.FXP){ const P = this.FXP[k]; let n = 0;
        for (let i = P.L.length - 1; i >= 0; i--){ const p = P.L[i]; if (--p.t <= 0){ P.L.splice(i, 1); continue; } p.vy -= p.g/60; p.vx *= p.drag; p.vy *= p.drag; p.vz *= p.drag; p.x += p.vx/60; p.y += p.vy/60; p.z += p.vz/60;
          const f = P.add ? Math.min(1, p.t/p.T*1.6) : 1; P.pos[n*3] = p.x; P.pos[n*3 + 1] = p.y; P.pos[n*3 + 2] = p.z; P.col[n*3] = p.r*f; P.col[n*3 + 1] = p.gg*f; P.col[n*3 + 2] = p.b*f; n++; }
        P.pts.geometry.setDrawRange(0, n); if (n){ P.pts.geometry.attributes.position.needsUpdate = true; P.pts.geometry.attributes.color.needsUpdate = true; } } },
    /* 💣 날아가는 폭탄 모양 */
    proj(p){ const T = FPS3.T, K = p.K; let m;
      if (K.rocket){ m = new T.Group(); const b = new T.Mesh(new T.CylinderGeometry(.06, .06, .42, 8), FPC.mat(T, 0x868e96, {metalness: .4})); b.rotation.x = Math.PI/2; m.add(b); const h = new T.Mesh(new T.ConeGeometry(.065, .16, 8), FPC.mat(T, TEAM[p.a.team].c3, {emissive: TEAM[p.a.team].c3, emissiveIntensity: .4})); h.rotation.x = Math.PI/2; h.position.z = .28; m.add(h); }
      else if (p.k === 4){ m = new T.Mesh(new T.CylinderGeometry(.06, .06, .34, 8), FPC.mat(T, 0xc92a2a)); m.rotation.z = Math.PI/2; }
      else { m = new T.Mesh(new T.SphereGeometry(p.k === 8 ? .08 : .12, 10, 8), p.K.rb ? FPC.gunMat(T, "rainbow", 0) : FPC.mat(T, K.col, {emissive: K.col, emissiveIntensity: .25})); }
      this.S.add(m); p.m = m; return m; },
    unproj(p){ if (p.m && this.S){ this.S.remove(p.m); p.m.traverse(o => { if (o.geometry) o.geometry.dispose(); }); p.m = null; } },
    /* 💥 폭발: 번쩍 공 · 바닥 고리 · 물감 조각 · 빛 · 흔들림 · 주변에 물감 자국 */
    BM: [],
    boom(x, y, z, r, col, rb){ if (!this.ok) return; const T = FPS3.T, RB = [0xff6b6b, 0xffa94d, 0xffd43b, 0x69db7c, 0x4dabf7, 0x9775fa], cc = i => rb ? RB[i % 6] : i % 3 === 2 ? 0xffd43b : i % 3 === 1 ? 0xffffff : col;
      let b = this.BM.find(q2 => q2.t <= 0); if (!b && this.BM.length < 6){ const sp = new T.Mesh(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending}));
        const rg = new T.Mesh(new T.RingGeometry(.8, 1, 32), new T.MeshBasicMaterial({color: 0xffffff, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending})); rg.rotation.x = -Math.PI/2; this.S.add(sp, rg); b = {sp, rg, t: 0}; this.BM.push(b); }
      if (b){ b.t = 22; b.r = r; b.x = x; b.y = y; b.z = z; b.sp.material.color.setHex(rb ? 0xffffff : col); b.rg.material.color.setHex(rb ? 0xda77f2 : col); b.sp.position.set(x, y, z); b.rg.position.set(x, Math.floor(y) + .06, z); }
      for (let i = 0; i < 26; i++){ const a = Math.random()*Math.PI*2, e = Math.random()*1.2 - .2, v = 4 + Math.random()*7; this.fxAdd("glow", .7, 1, x, y, z, Math.cos(a)*Math.cos(e)*v, Math.sin(e)*v + 2, Math.sin(a)*Math.cos(e)*v, 22 + Math.random()*14, cc(i), 6, .93); }
      for (let i = 0; i < 4; i++) this.splat(x, y + .3, z, cc(i), 7);
      for (let i = 0; i < 10; i++){ const a = i/10*Math.PI*2, dy = i % 3 === 0 ? -1 : -.25, dx = Math.cos(a), dz = Math.sin(a), L = Math.hypot(dx, dy, dz), h = ray(x, y, z, dx/L, dy/L, dz/L, r*.85); if (h) this.decal(x + dx/L*h.d, y + dy/L*h.d, z + dz/L*h.d, h.n, cc(i)); }
      const hb = ray(x, y + .1, z, 0, -1, 0, 3); if (hb) this.decal(x, y + .1 - hb.d, z, hb.n, cc(0));
      this.bl.position.set(x, y + .8, z); this.bl.color.setHex(rb ? 0xffffff : 0xffb066); this.bl.intensity = 3.2; this.blT = 14;
      if (me){ const d = Math.hypot(x - me.x, y - me.y, z - me.z); if (d < r*3) this.shk = Math.max(this.shk || 0, (1 - d/(r*3))*.5); } },
    /* 🎉 탈락 효과 (탈락시킨 친구가 고른 것) */
    kfx(b, k, team){ if (!this.ok || !k || k === "paint") return; const x = b.x, y = b.y + 1.1, z = b.z, R = Math.random, RB = [0xff6b6b, 0xffa94d, 0xffd43b, 0x69db7c, 0x4dabf7, 0x9775fa, 0xf783ac];
      if (k === "confetti") for (let i = 0; i < 36 && this.P.length < 320; i++) this.P.push({x, y, z, vx: (R() - .5)*7, vy: R()*7 + 4, vz: (R() - .5)*7, t: 50 + R()*30, c: RB[i % 7]});
      else if (k === "heart") for (let i = 0; i < 12; i++) this.fxAdd(i % 2 ? "💕" : "💖", .45, 0, x + (R() - .5)*.6, y, z + (R() - .5)*.6, (R() - .5)*2.5, 2 + R()*2.5, (R() - .5)*2.5, 60 + R()*30, 0xffffff, -.4, .98);
      else if (k === "star") for (let i = 0; i < 26; i++){ const a = R()*Math.PI*2, e = R()*2 - 1, v = 4 + R()*3; this.fxAdd("star", .5, 1, x, y, z, Math.cos(a)*Math.sqrt(1 - e*e)*v, e*v + 1, Math.sin(a)*Math.sqrt(1 - e*e)*v, 34 + R()*16, [0xffe066, 0xffffff, 0xffd43b][i % 3], 0, .92); }
      else if (k === "coin") for (let i = 0; i < 16; i++) this.fxAdd("🪙", .36, 0, x, y, z, (R() - .5)*4, 5 + R()*4, (R() - .5)*4, 70, 0xffffff, 14, 1);
      else if (k === "ghost") this.fxAdd("👻", 1.3, 0, x, y, z, 0, 1.2, 0, 110, 0xffffff, 0, 1);
      else if (k === "bolt"){ const T = FPS3.T; if (!this.BOLT){ const m = new T.Mesh(new T.CylinderGeometry(.12, .3, 18, 6, 1, true), new T.MeshBasicMaterial({color: 0xc5f6ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide})); this.S.add(m); this.BOLT = {m, t: 0}; }
        this.BOLT.m.position.set(x, b.y + 9, z); this.BOLT.t = 12; for (let i = 0; i < 20; i++){ const a = R()*Math.PI*2; this.fxAdd("glow", .55, 1, x, b.y + .2, z, Math.cos(a)*6, R()*3, Math.sin(a)*6, 20, 0x9be7ff, 0, .9); }
        this.bl.position.set(x, b.y + 2, z); this.bl.color.setHex(0x9be7ff); this.bl.intensity = 3; this.blT = 10; try { if (me && Math.hypot(x - me.x, z - me.z) < 40){ tone(900, 80, .25, "sawtooth", .06); } } catch(e) {} }
      else if (k === "firework") [0, 1, 2].forEach(j => setTimeout(() => { if (!this.ok) return; const fx = x + (R() - .5)*3, fy = y + 4 + R()*2.5, fz = z + (R() - .5)*3, c0 = RB[Math.floor(R()*7)], c1 = RB[Math.floor(R()*7)];
        for (let i = 0; i < 30; i++){ const a = R()*Math.PI*2, e = R()*2 - 1, v = 5 + R()*2; this.fxAdd("star", .34, 1, fx, fy, fz, Math.cos(a)*Math.sqrt(1 - e*e)*v, e*v, Math.sin(a)*Math.sqrt(1 - e*e)*v, 40 + R()*20, i % 2 ? c0 : c1, 3, .94); }
        try { if (me && Math.hypot(fx - me.x, fz - me.z) < 40) tone(600 + j*200, 200, .12, "triangle", .04); } catch(e) {} }, j*180)); },
    decal(x, y, z, n, col){ if (!this.ok) return; const d = this.dummy, i = this.di++ % 220; d.position.set(x + n[0]*.012, y + n[1]*.012, z + n[2]*.012); d.lookAt(x + n[0], y + n[1], z + n[2]); d.rotateZ(Math.random()*6); const s = .7 + Math.random()*.6; d.scale.set(s, s, s); d.updateMatrix();
      this.dec.setMatrixAt(i, d.matrix); this.dec.setColorAt(i, this.col.setHex(col)); this.dec.count = Math.min(220, Math.max(this.dec.count, i + 1)); this.dec.instanceMatrix.needsUpdate = true; this.dec.instanceColor.needsUpdate = true; },
    splat(x, y, z, col, n){ if (!this.ok) return; const c = this.cam.position; if ((x - c.x)**2 + (y - c.y)**2 + (z - c.z)**2 < 2.6) return;   // 내 눈앞에서는 안 터뜨려요(화면을 가려요) — 대신 붉은 테두리로 알려 줘요
      for (let i = 0; i < n && this.P.length < 320; i++) this.P.push({x, y, z, vx: (Math.random() - .5)*5, vy: Math.random()*4 + 1, vz: (Math.random() - .5)*5, t: 30 + Math.random()*20, c: col}); },
    pop(b){ const o = this.chars.get(b); if (o) o.g.visible = false; this.splat(b.x, b.y + 1, b.z, TEAM[b.team].c3, 16); this.splat(b.x, b.y + 1.2, b.z, TEAM[1 - b.team].c3, 14); },
    frame(){ if (!this.ok || !me) return; const T = FPS3.T, cam = this.cam, a = me;
      const bob = a.onG && a.mv > .1 && a.alive ? Math.sin(frame*.28)*.04*Math.min(1.3, a.mv) : 0, ey = eyeOf(a);
      if (this.camY == null || Math.abs(this.camY - ey) > 2.5) this.camY = ey; this.camY += (ey - this.camY)*.3;   // 계단·앉기 때 부드럽게
      if (a.alive){ cam.position.set(a.x, this.camY + bob, a.z); cam.rotation.order = "YXZ"; cam.rotation.set(a.pitch, a.yaw + Math.PI, 0); }
      else { cam.position.set(a.x, a.y + 6 + (180 - (a.respT || 0))*.01, a.z + 3); cam.lookAt(a.x, a.y, a.z); }
      const W = GUN[a.w], fov = scoped ? W.zoom*this.fk : 72*this.fk; if (Math.abs(cam.fov - fov) > .1){ cam.fov += (fov - cam.fov)*.35; cam.updateProjectionMatrix(); }
      if (this.view){ this.view.visible = !!a.alive && !(scoped && W.scope); const run = a.mv > 1.1;
        this.view.position.set((scoped ? 0 : .22) + Math.sin(frame*.03)*.004, (scoped ? -.13 : -.2) + bob*.5 + (a.rl > 0 ? -.08*Math.sin(Math.PI*a.rl/W.rl) : 0) + (run ? -.02 : 0), -.5 + Math.min(.05, recoil*6));
        this.view.rotation.set(a.rl > 0 ? -.5*Math.sin(Math.PI*a.rl/W.rl) : 0, run ? .25 : 0, run ? .15 : 0);
        if (W.mel){ const t = frame - (a.swT == null ? -99 : a.swT), k = t < 16 ? t/16 : 1, sw = k < .35 ? k/.35 : 1 - (k - .35)/.65;   // 🔪 휘두르기: 위에서 앞으로 확!
          this.view.position.set(.3 - sw*.18, -.36 + bob*.5 + sw*.06, -.5 - sw*.1); this.view.rotation.set(-sw*1.5, sw*.5, -sw*.6); } }
      if (this.fl){ this.fl.visible = flash > 0; this.fl.rotation.z = Math.random()*3; }
      const zFind = zFindOn(), ZF = [];
      if (!this.lodD) this.lodD = this.lod0(); const LD = this.lodD*72*this.fk/Math.max(20, cam.fov), LD2 = LD*LD;
      for (const b of A){ if (b.me) continue; const o = this.char(b); o.g.visible = b.alive && !(b.inv > 0 && frame % 10 < 4);
        if (!b.alive){ o.sm = 0; continue; }
        if (party === "host" && b.hum && !b.bot){ const P = o.g.position, dx = b.x - P.x, dy = b.y - P.y, dz = b.z - P.z;   // 🧈 친구 소식 사이를 부드럽게 이어요
          if (!o.sm || dx*dx + dz*dz > 16){ P.set(b.x, b.y, b.z); o.sm = 1; } else P.set(P.x + dx*.25, P.y + dy*.35, P.z + dz*.25);
          let dw = b.yaw - o.g.rotation.y; while (dw > Math.PI) dw -= Math.PI*2; while (dw < -Math.PI) dw += Math.PI*2; o.g.rotation.y += dw*.35; }
        else { o.g.position.set(b.x, b.y, b.z); o.g.rotation.y = b.yaw; } const sw = b.mv > .1 ? Math.sin(b.step)*.7 : 0;
        /* ⚡ 멀리 있으면 한 덩어리 모형 (조준경으로 당겨 보면 더 멀리까지 자세한 모형) */
        const cx_ = b.x - cam.position.x, cz_ = b.z - cam.position.z, farOn = !!o.far && cx_*cx_ + cz_*cz_ > LD2;
        if (o.farOn !== farOn){ o.farOn = farOn; o.body.visible = !farOn; o.far.visible = farOn; for (const c of o.g.children) if (c.isPoints) c.visible = !farOn; }
        if (farOn) o.far.scale.y = b.cr ? .7 : 1;
        else {
        if (b.cr){ o.body.position.y = -.42; o.legL.rotation.x = o.legR.rotation.x = -1.1; } else { o.body.position.y = 0; o.legL.rotation.x = sw; o.legR.rotation.x = -sw; }
        o.head.rotation.x = -b.pitch*.5; o.armR.rotation.x = -1.35 - b.pitch*.6; o.armL.rotation.x = -1.2 - b.pitch*.6;
        if (o.mel && o.gun){ const ml = !!(GUN[b.w] && GUN[b.w].mel); if (o.mel.visible !== ml){ o.mel.visible = ml; o.gun.visible = !ml; }
          if (ml){ const t = frame - (b.swT == null ? -99 : b.swT); o.armR.rotation.x = t < 16 ? -2.6 + Math.min(1, t/6)*2.2 : -1.1; o.armL.rotation.x = -.4; } }
        if (b.zb){ const sw2 = Math.sin(frame*.18 + b.ix)*.18, hit = b.hitT > 0 ? .5 : 0; o.armR.rotation.x = -1.5 + sw2 + hit; o.armL.rotation.x = -1.5 - sw2 + hit; o.head.rotation.x = .15; o.head.rotation.z = Math.sin(frame*.07 + b.ix)*.15; }
        }
        const fz = zFind && b.zb; o.mark.visible = b.team === me.team || fz;
        if (o.markZ !== fz){ o.markZ = fz; o.mark.material.color.setHex(fz ? 0xff2d2d : TEAM[b.team].c3); o.mark.material.depthTest = !fz; o.mark.renderOrder = fz ? 999 : 0; o.mark.scale.setScalar(fz ? 3.6 : 1); }
        if (fz){ o.mark.position.y = 2.7 + .22*Math.sin(frame*.15); ZF.push(b); }
        if (o.fx && !farOn){ const dd2 = (b.x - me.x)**2 + (b.z - me.z)**2; if (dd2 < 1600) o.fx.tick(frame); }   // ✨ 오라·날개 (가까운 친구만 움직여요)
        if (o.tag){ const ally = b.team === me.team, dd = Math.hypot(b.x - me.x, b.z - me.z); if (!ally && (frame + b.ix) % 8 === 0) b.seenMe = dd < 40 && see(me, b); o.tag.visible = ally ? dd < 60 : !!b.seenMe; } const fl = b.hitT > 0; if (o.fl !== fl){ o.fl = fl; o.fm.emissive.setHex(fl ? 0x9a9a9a : 0); if (o.far) o.far.material.emissive.setHex(fl ? 0x9a9a9a : 0); } }
      if (this.shd){ const d = this.dummy; let n = 0; d.rotation.set(0, 0, 0);
        for (const b of A){ if (b.me || !b.alive || n >= 64) continue; const o = this.chars.get(b); if (!o || !o.g.visible) continue; const P = o.g.position, k = b.zs || 1;
          d.position.set(P.x, P.y + .02, P.z); d.scale.set(k, 1, k); d.updateMatrix(); this.shd.setMatrixAt(n++, d.matrix); }
        this.shd.count = n; this.shd.instanceMatrix.needsUpdate = true; }
      this.zfMarks(ZF, cam);
      if (this.ZM) this.ZM.forEach(M => { M.g.visible = mode === "dom"; });
      if (ZOM()){ if (!this.CO) this.core(T); const C = this.CO; C.ring.material.color.setHex(ZW.hitT > 0 && frame % 8 < 4 ? 0xff4d4f : 0xffd43b); C.ring.scale.setScalar(1 + .06*Math.sin(frame*.08)); C.wood.color.setHex(ZW.hitT > 0 ? 0xff8a6a : 0xc98a3c); }
      if (this.ZM && mode === "dom") ZN.forEach((z, j) => { const M = this.ZM[j]; if (!M) return; const col = z.own >= 0 ? TEAM[z.own].c3 : z.cap > 0 ? 0xffb3b3 : z.cap < 0 ? 0xb3d4ff : 0xffffff, pulse = z.cnt && z.cnt[0] && z.cnt[1] ? .5 + .5*Math.sin(frame*.3) : 1;
        M.ring.material.color.setHex(col); M.fillM.material.color.setHex(col); M.beam.material.color.setHex(col); M.flag.material.color.setHex(z.own >= 0 ? TEAM[z.own].c3 : 0xe9ecef);
        M.ring.material.opacity = .55 + .3*pulse; M.beam.material.opacity = (z.flash > 0 ? .25 : .07)*pulse; M.flag.position.y = 1.2 + 2.5*Math.abs(z.cap)/100;
        if (frame % 2 === 0){ const p = M.flag.geometry.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i); p.setZ(i, Math.sin(frame*.12 + x*3)*.08*(x + .7)); } p.needsUpdate = true; } });
      if (!this.IT && ITM.length) this.items(T);
      if (this.IT) ITM.forEach((it, j) => { const o = this.IT[j]; if (!o) return; o.sp.visible = o.ring.visible = !!it.on; if (it.on){ o.sp.position.set(it.x, it.y + .75 + Math.sin(frame*.06 + j)*.12, it.z); o.ring.rotation.z = frame*.03; } });
      if (this.flags && frame % 2 === 0) this.flags.forEach(f => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i); p.setZ(i, Math.sin(frame*.1 + x*2.4)*.12*(x + 1.1)); } p.needsUpdate = true; });
      /* 궤적 · 튀는 물감 (묶음) */
      const d = this.dummy; let n = 0;
      for (let i = this.TR.length - 1; i >= 0; i--){ const t = this.TR[i]; if (--t.t <= 0){ this.TR.splice(i, 1); continue; } const [sx, sy, sz] = t.s, [ex, ey2, ez] = t.e, L = Math.hypot(ex - sx, ey2 - sy, ez - sz);
        d.position.set(sx, sy, sz); d.rotation.set(0, 0, 0); d.lookAt(ex, ey2, ez); d.scale.set(t.w, t.w, L); d.updateMatrix(); this.trm.setMatrixAt(n, d.matrix); this.trm.setColorAt(n, this.col.setHex(t.c)); n++; }
      this.trm.count = n; this.trm.instanceMatrix.needsUpdate = true; if (this.trm.instanceColor) this.trm.instanceColor.needsUpdate = true;
      n = 0; for (let i = this.P.length - 1; i >= 0; i--){ const p = this.P[i]; p.vy -= .35; p.x += p.vx/60; p.y += p.vy/20; p.z += p.vz/60; const fy = Math.floor(p.y); if (p.vy < 0 && solid(Math.floor(p.x), fy, Math.floor(p.z)) && !solid(Math.floor(p.x), fy + 1, Math.floor(p.z))){ p.y = fy + 1.03; p.vx *= .5; p.vz *= .5; p.vy = 0; }
        if (--p.t <= 0){ this.P.splice(i, 1); continue; } d.position.set(p.x, p.y, p.z); d.rotation.set(p.t*.2, p.t*.3, 0); d.scale.setScalar(Math.min(1, p.t/12)); d.updateMatrix(); this.par.setMatrixAt(n, d.matrix); this.par.setColorAt(n, this.col.setHex(p.c)); n++; }
      this.par.count = n; this.par.instanceMatrix.needsUpdate = true; if (this.par.instanceColor) this.par.instanceColor.needsUpdate = true;
      if (this.XM){ const o = this.XM; o.t++; if (o.sn) o.sn.position.y = -((o.t*.028) % o.HS); if (o.t % 34 === 0) o.L.forEach((m, i) => m.material.color.setScalar((Math.floor(o.t/34) + i) % 2 ? 1 : .38)); }
      if (this.cg){ this.cg.position.x += .012; if (this.cg.position.x > 60) this.cg.position.x = -60; }
      /* 💣 날아가는 폭탄 · 💥 폭발 · ✨ 반짝이 */
      for (const p of PJ){ if (p.dead) continue; const m = p.m || this.proj(p); m.position.set(p.x, p.y, p.z);
        if (p.K.rocket){ m.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz); this.fxAdd("glow", .45, 1, p.x - p.vx*.012, p.y - p.vy*.012, p.z - p.vz*.012, (Math.random() - .5), (Math.random() - .5) + .4, (Math.random() - .5), 18, frame % 2 ? 0xffa94d : 0xbfbfbf, -.5, .95); }
        else { if (!p.stuck) m.rotation.set(p.t*.2, p.t*.13, 0); if (p.k === 7 && frame % 2 === 0) this.fxAdd("glow", .3, 1, p.x, p.y, p.z, 0, .2, 0, 12, 0xcfcfcf, 0, 1);
          if (p.K.fuse && p.t > p.K.fuse - 50 && frame % 6 < 3) this.fxAdd("glow", .4, 1, p.x, p.y + .12, p.z, 0, .5, 0, 5, 0xff4d4f, 0, 1); } }
      for (const b of this.BM){ if (b.t <= 0){ b.sp.visible = b.rg.visible = false; continue; } b.t--; const k = 1 - b.t/22; b.sp.visible = b.rg.visible = true; b.sp.scale.setScalar(.4 + b.r*.75*Math.min(1, k*2.2)); b.sp.material.opacity = Math.max(0, .95 - k*1.1); b.rg.scale.setScalar(.5 + b.r*1.1*k); b.rg.material.opacity = .8*(1 - k); }
      if (this.blT > 0){ this.blT--; this.bl.intensity *= .78; if (this.blT === 0) this.bl.intensity = 0; }
      if (this.BOLT){ const B2 = this.BOLT; B2.m.visible = B2.t > 0; if (B2.t > 0){ B2.t--; B2.m.material.opacity = B2.t % 3 ? .9 : .4; B2.m.scale.x = B2.m.scale.z = .7 + Math.random()*.6; } }
      this.fxStep();
      if (this.shk > .01){ cam.position.x += (Math.random() - .5)*this.shk*.5; cam.position.y += (Math.random() - .5)*this.shk*.4; cam.position.z += (Math.random() - .5)*this.shk*.5; this.shk *= .86; } else this.shk = 0;
      if (ZOM()){ if (!this.hl) this.bld(T); this.trapsDraw(); this.dropsDraw(T); this.spcDraw(T);
        const t = bm && me.alive ? BTG : null; this.hl.visible = !!t; this.gh.visible = !!(t && bm);
        if (t){ this.hl.position.set(t.x + .5, t.y + .5, t.z + .5); this.hl.material.color.setHex(t.mine ? (mineP > 0 ? 0xff6b6b : 0xffffff) : 0x868e96); const sk = 1 + (mineP > 0 ? Math.sin(frame*.9)*.02*mineP : 0); this.hl.scale.setScalar(sk);
          const fl_ = BD[bm].tr != null; let px = t.px, py = t.py, pz = t.pz; if (fl_ && t.n[1] !== 1){ px = t.x; py = t.y + 1; pz = t.z; } const ok = placeOK(me, bm, px, py, pz) === "";
          this.gh.position.set(px + .5, fl_ ? py + .12 : py + .5, pz + .5); this.gh.scale.set(1, fl_ ? .24 : 1, 1); this.gh.material.color.setHex(ok ? 0x69db7c : 0xff6b6b); this.gh.material.opacity = ok ? .3 : .16; }
        if (this.pick){ this.pick.visible = !!bm && me.alive; this.cub.visible = bm > 0 && BD[bm].tr == null && me.alive && (me.mat | 0) > 0; const sw = swing > 0 ? Math.sin(swing/14*Math.PI) : 0; this.pick.rotation.set(-.2 - sw*1.1, .3, -.5 + sw*.3); this.cub.rotation.y = frame*.02; }
        const S_ = this.S.fog, far = ZW.ev === 1 && ZW.ph ? 24 : 118, near = ZW.ev === 1 && ZW.ph ? 4 : 34; S_.far += (far - S_.far)*.03; S_.near += (near - S_.near)*.03; }
      if (this.view && bm) this.view.visible = false;
      this.flushW();
      this.R.render(this.S, cam);
      /* ⚡ 자동 해상도: 버벅이면 낮추고, 넉넉하면 다시 올려요 */
      const now = performance.now(); this.ft.push(now); if (this.ft.length > 90) this.ft.shift();
      if (this.ft.length === 90 && (this.fc = (this.fc || 0) + 1) % 45 === 0){ const fps = 89000/(now - this.ft[0]), mxp = this.mxp || 1;
        /* ⚡ 버벅이면 바로 낮추고, 올리는 건 '여러 번 연달아 넉넉할 때만' 천천히 (예전엔 올렸다 내렸다를 반복하며 화면 크기를 자꾸 다시 만들어서 그때마다 뚝 끊겼어요) */
        /* ⚡ (2026.12.23) 버벅이면 먼 병사 모형을 먼저 더 가깝게 써요(그리기 수가 확 줄어요) → 그래도 버벅이면 해상도를 낮춰요 · 넉넉해지면 해상도부터 되돌려요 */
        const L0 = this.lod0();
        if (fps < 42 && this.lodD > 9){ this.good = 0; this.lodD = Math.max(9, this.lodD - (fps < 28 ? 6 : 3)); }
        else if (fps < 42 && this.pr > .5){ this.good = 0; this.pr = Math.max(.5, this.pr - (fps < 28 ? .25 : .1)); this.R.setPixelRatio(this.pr); this.fit(); }
        else if (fps > 57 && (this.pr < mxp || this.lodD < L0)){ if (++this.good >= 4){ this.good = 0; if (this.pr < mxp){ this.pr = Math.min(mxp, this.pr + .1); this.R.setPixelRatio(this.pr); this.fit(); } else this.lodD = Math.min(L0, this.lodD + 2); } }
        else this.good = 0; } },
    /* 🔥 판이 시작될 때 병사들을 미리 만들어 두고 그림 재료(셰이더)를 미리 준비해요 → 처음 몇 초 뚝뚝 끊기던 것 줄이기 */
    warm(){ if (!this.ok) return; try { for (const b of A) if (!b.me) this.char(b); this.R.compile(this.S, this.cam); } catch(e){ console.warn("[페인트 대작전] 미리 준비", e); } },
    destroy(){ this.IT = null; this.CO = null; this.FXP = {}; this.BM = []; this.BOLT = null; this.shk = 0; try { this.R && this.R.dispose(); this.R && this.R.forceContextLoss && this.R.forceContextLoss(); } catch(e) {} this.chars.clear(); this.ok = false; }
  };

  /* ======================= 🖥️ 화면 (HUD) ======================= */
  const CSS = `<style>
  #fpRoot{position:absolute;inset:0;overflow:hidden;background:#cdb994;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"Jua",sans-serif;color:#fff;--pn:rgba(12,16,22,.68);--ln:rgba(255,255,255,.14)}
  #fpRoot .fp-cv{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}
  .fp-hud{position:absolute;inset:0;pointer-events:none}
  .fp-vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,transparent 58%,rgba(20,14,6,.42))}
  .fp-pn{background:var(--pn);border:1px solid var(--ln);clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
  .fp-x{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px;transition:transform .08s}
  .fp-x i{position:absolute;background:#fff;box-shadow:0 0 2px rgba(0,0,0,.9)}
  .fp-x i:nth-child(1){left:14px;top:0;width:2px;height:9px}.fp-x i:nth-child(2){left:14px;bottom:0;width:2px;height:9px}.fp-x i:nth-child(3){top:14px;left:0;height:2px;width:9px}.fp-x i:nth-child(4){top:14px;right:0;height:2px;width:9px}.fp-x i:nth-child(5){left:14px;top:14px;width:2px;height:2px;background:#ff6b6b}
  .fp-hit{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;opacity:0}.fp-hit i{position:absolute;left:16px;top:-3px;width:3px;height:12px;background:#fff;transform-origin:1.5px 20px}.fp-hit.hd i{background:#ffd43b}
  .fp-scope{position:absolute;inset:0;display:none;background:radial-gradient(circle at 50% 50%,transparent 0 31vmin,rgba(0,0,0,.92) 31.4vmin)}
  .fp-scope:before,.fp-scope:after{content:"";position:absolute;background:rgba(0,0,0,.85)}.fp-scope:before{left:50%;top:19vmin;bottom:19vmin;width:2px}.fp-scope:after{top:50%;left:calc(50% - 31vmin);right:calc(50% - 31vmin);height:2px}
  .fp-top{position:absolute;top:calc(6px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:6px 16px}
  .fp-tm{display:flex;flex-direction:column;align-items:center;min-width:86px}.fp-tm b{font-size:30px;line-height:1;letter-spacing:1px}.fp-tm .bar{width:86px;height:5px;background:rgba(255,255,255,.15);margin-top:4px;overflow:hidden}.fp-tm .bar i{display:block;height:100%}
  .fp-zf{position:absolute;inset:0;pointer-events:none;z-index:6}.fp-zf i{position:absolute;font-style:normal;font-weight:900;color:#fff;background:rgba(220,30,30,.88);border:2px solid #fff;border-radius:999px;padding:3px 10px;font-size:15px;white-space:nowrap;box-shadow:0 2px 10px rgba(0,0,0,.45);animation:fpzf 1s ease-in-out infinite}.fp-zf i.out{display:flex;flex-direction:column;align-items:center;padding:6px 8px;border-radius:14px}.fp-zf i s{text-decoration:none;font-size:24px;line-height:1;display:inline-block}.fp-zf i b{font-size:13px}
  @keyframes fpzf{50%{box-shadow:0 0 0 6px rgba(255,60,60,.35)}}
  .fp-zw{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:280px}.fp-zw .t{font-size:17px}.fp-zw .t b{font-size:22px;color:#8ce99a}
  .fp-zw .cb{display:flex;align-items:center;gap:8px;font-size:15px}.fp-zw .cb .bar{width:200px;height:9px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden}.fp-zw .cb .bar i{display:block;height:100%;transition:width .2s}.fp-zw .cb .bar{width:130px}.fp-zw .lv{display:flex;align-items:center;gap:6px;margin-left:10px;font-size:14px;color:#ffe9a8;white-space:nowrap}.fp-zw .lv .bar{width:70px}.fp-zw .cb.hit{animation:fpShake .25s infinite}
  @keyframes fpShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
  .fp-tm.r b{color:#ff8787}.fp-tm.b b{color:#74c0fc}.fp-tm.r .bar i{background:#ff4d4f;margin-left:auto}.fp-tm.b .bar i{background:#339af0}
  .fp-zs{display:flex;gap:6px;justify-content:center}.fp-z{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:19px;border:2px solid rgba(255,255,255,.55);background:conic-gradient(var(--c) calc(var(--p)*1%),rgba(255,255,255,.12) 0);text-shadow:0 1px 2px #000;position:relative}
  .fp-z:after{content:"";position:absolute;inset:4px;border-radius:50%;background:var(--bg)}.fp-z span{position:relative;z-index:1}.fp-z.fight{animation:fpb .5s infinite alternate}
  @keyframes fpb{to{border-color:#ffd43b;box-shadow:0 0 10px #ffd43b}}
  .fp-clk{font-size:14px;opacity:.9;text-align:center;margin-top:3px}
  .fp-mm{position:absolute;left:calc(8px + env(safe-area-inset-left));top:calc(50px + env(safe-area-inset-top));border:1px solid rgba(255,255,255,.35);background:rgba(10,14,20,.6);clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
  .fp-feed{position:absolute;right:calc(10px + env(safe-area-inset-right));top:calc(8px + env(safe-area-inset-top));display:flex;flex-direction:column;align-items:flex-end;gap:4px}
  .fp-feed div{background:var(--pn);padding:3px 10px;font-size:15px;white-space:nowrap;border-left:3px solid transparent}.fp-feed div.me{border-left-color:#ffd43b;background:rgba(60,48,10,.7)}
  .fp-hp{position:absolute;left:calc(12px + env(safe-area-inset-left));bottom:calc(12px + env(safe-area-inset-bottom));padding:8px 14px;min-width:210px}
  .fp-hp .nm{font-size:14px;opacity:.85}.fp-hp b{font-size:30px;line-height:1}.fp-hp .bar{height:8px;background:rgba(255,255,255,.15);margin-top:5px;overflow:hidden}.fp-hp .bar i{display:block;height:100%;background:linear-gradient(90deg,#51cf66,#a9e34b)}
  .fp-hp .st{font-size:13px;margin-top:3px;color:#ffe066}.fp-hp .bar{height:12px;border-radius:6px}
  /* ❤️ 큰 체력 막대 (2026.12.10): 화면 아래 가운데(컴퓨터) · 태블릿은 엄지에 가리지 않게 위쪽 점수판 바로 아래 */
  .fp-hpb{position:absolute;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);width:clamp(220px,32vw,420px);height:30px;border-radius:16px;background:rgba(10,12,18,.72);border:3px solid rgba(255,255,255,.9);box-shadow:0 3px 12px rgba(0,0,0,.5);overflow:hidden}
  .fp-hpb i{position:absolute;left:0;top:0;bottom:0;width:100%;transition:width .18s ease-out;box-shadow:inset 0 -6px 0 rgba(0,0,0,.18),inset 0 4px 0 rgba(255,255,255,.28)}
  .fp-hpb b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:20px "Jua",sans-serif;color:#fff;text-shadow:0 0 3px #000,0 2px 0 #000,0 0 6px #000;letter-spacing:.5px}
  .fp-hpb.low{animation:fpHpLow .7s ease-in-out infinite alternate}.fp-hpb.hit{animation:fpHpHit .3s ease-out}
  .fp-hpb.low.hit{animation:fpHpHit .3s ease-out,fpHpLow .7s ease-in-out .3s infinite alternate}
  @keyframes fpHpLow{to{border-color:#ff6b6b;box-shadow:0 0 0 4px rgba(255,77,79,.45),0 3px 12px rgba(0,0,0,.5)}}@keyframes fpHpHit{0%{transform:translateX(-50%) scale(1.08)}100%{transform:translateX(-50%) scale(1)}}
  .fp-touch .fp-hpb{bottom:auto;top:calc(88px + env(safe-area-inset-top));height:26px;width:clamp(200px,30vw,360px)}.fp-touch .fp-hpb b{font-size:18px}
  @media (max-height:520px){.fp-touch .fp-hp{display:none}.fp-touch .fp-am{transform:scale(.78);transform-origin:left bottom}.fp-touch .fp-hpb{top:calc(84px + env(safe-area-inset-top));height:22px}.fp-touch .fp-hpb b{font-size:15px}}
  .fp-am{position:absolute;right:calc(12px + env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));padding:8px 16px;text-align:right;min-width:190px}
  .fp-am b{font-size:38px;line-height:1}.fp-am small{font-size:16px;opacity:.7}.fp-am .wn{font-size:15px;margin-top:2px}.fp-am .sl{display:flex;gap:5px;justify-content:flex-end;margin-top:5px}.fp-am .sl span{font-size:12px;padding:1px 7px;border:1px solid rgba(255,255,255,.3);opacity:.6}.fp-am .sl span.on{opacity:1;border-color:#ffd43b;color:#ffd43b}
  .fp-msg{position:absolute;left:0;right:0;top:22%;text-align:center;text-shadow:0 2px 0 #000,0 0 10px #000}
  .fp-msg div{font-size:28px;margin:4px 0}.fp-msg div.big{font-size:40px}
  .fp-capb{position:absolute;left:50%;top:60%;transform:translateX(-50%);width:240px;text-align:center;font-size:17px;text-shadow:0 1px 2px #000;display:none}
  .fp-capb .bar{height:8px;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.4);margin-top:4px;overflow:hidden}.fp-capb .bar i{display:block;height:100%}
  .fp-dmg{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 50%,transparent 52%,rgba(255,40,40,.55))}
  .fp-dmgA{position:absolute;left:50%;top:50%;width:0;height:0}.fp-dmgA i{position:absolute;left:-34px;top:-180px;width:68px;height:20px;border-radius:50%;background:rgba(255,60,60,.85);opacity:0}
  .fp-dead{position:absolute;left:50%;top:60%;transform:translateX(-50%);padding:10px 22px;font-size:24px;display:none}
  /* 🔫 탈락 중 총 고르기 */
  .fp-gpick{position:absolute;left:50%;top:31%;transform:translateX(-50%);width:min(720px,72vw);padding:10px 12px;display:none;pointer-events:auto;z-index:9}
  .fp-gpick h4{margin:0 0 8px;font-size:16px;font-weight:900;color:#ffe066;text-align:center}.fp-gpick h4 b{color:#ffa8a8}
  .fp-gpick .gl{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-height:min(212px,42vh);overflow-y:auto;-webkit-overflow-scrolling:touch;scrollbar-width:thin}
  .fp-gpick button{flex:0 0 auto;min-width:70px;padding:6px 7px;border-radius:12px;border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font:inherit;font-size:12px;font-weight:800;cursor:pointer;line-height:1.25}
  .fp-gpick button i{display:block;font-style:normal;font-size:24px}
  .fp-gpick button.on{border-color:#ffe066;background:rgba(255,224,102,.25);box-shadow:0 0 12px rgba(255,224,102,.5)}
  @media (max-height:520px){.fp-gpick{top:24%;width:min(640px,64vw)}.fp-gpick .gl{max-height:34vh}.fp-gpick button i{font-size:19px}}
  .fp-tab{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:14px 18px;display:none;min-width:420px}
  .fp-tab table{border-collapse:collapse;width:100%;font-size:16px}.fp-tab td{padding:3px 8px}.fp-tab tr.me td{color:#ffd43b}.fp-tab h4{margin:6px 0 4px;font-size:18px}
  .fp-btn{position:absolute;pointer-events:auto;border:2px solid rgba(255,255,255,.6);background:rgba(12,16,22,.45);color:#fff;border-radius:50%;font:22px "Jua",sans-serif;display:none;align-items:center;justify-content:center;touch-action:none}
  .fp-btn.on{background:rgba(255,212,59,.55)}.fp-touch .fp-btn{display:flex}
  /* 📱 태블릿 단추 (2026.12.09): 크게 '발사' 하나를 오른손 엄지 자리에 · 누른 채 끌면 조준도 같이 돼요 · 나머지는 그 둘레에 작게 */
  .fp-btn b{display:block;font:13px "Jua",sans-serif;line-height:1;margin-top:2px;text-shadow:0 1px 2px #000}.fp-btn{flex-direction:column;text-shadow:0 1px 3px rgba(0,0,0,.6)}
  /* 🎨 발사 단추 (2026.12.10 효석쌤 요청): 더 크게 · 오른쪽 단추 무리의 맨 위에 · 다른 것에 가리지 않게 맨 앞으로 — 작은 단추(점프·조준·앉기·무기)는 그 아래 한 줄로 */
  #fpRoot{--F:clamp(150px,25vmin,210px);--S:70px;--s:58px;--B:28px}
  .fp-fire{z-index:2;right:calc(24px + env(safe-area-inset-right));bottom:calc(var(--B) + var(--S) + 22px + env(safe-area-inset-bottom));width:var(--F);height:var(--F);font-size:calc(var(--F)*.36);background:radial-gradient(circle at 50% 40%,rgba(255,107,107,.8),rgba(201,42,42,.66));border:5px solid rgba(255,255,255,.9);box-shadow:0 0 0 8px rgba(255,77,79,.28),0 8px 22px rgba(0,0,0,.45)}
  .fp-fire b{font-size:calc(var(--F)*.13)}.fp-fire.on{background:radial-gradient(circle at 50% 40%,rgba(255,212,59,.85),rgba(240,140,0,.7));transform:scale(.95)}
  .fp-fire2{z-index:2;left:calc(26px + env(safe-area-inset-left));bottom:calc(232px + env(safe-area-inset-bottom));width:clamp(96px,15vmin,124px);height:clamp(96px,15vmin,124px);font-size:40px;background:radial-gradient(circle at 50% 40%,rgba(255,107,107,.66),rgba(201,42,42,.55));border:4px solid rgba(255,255,255,.8)}
  .fp-jmp{right:calc(24px + env(safe-area-inset-right));bottom:calc(var(--B) + env(safe-area-inset-bottom));width:var(--S);height:var(--S);font-size:28px}
  .fp-aim{right:calc(24px + var(--S) + 14px + env(safe-area-inset-right));bottom:calc(var(--B) + env(safe-area-inset-bottom));width:var(--S);height:var(--S);font-size:26px}
  .fp-crb{right:calc(24px + var(--S)*2 + 28px + env(safe-area-inset-right));bottom:calc(var(--B) + (var(--S) - var(--s))/2 + env(safe-area-inset-bottom));width:var(--s);height:var(--s);font-size:22px}
  .fp-sw{right:calc(24px + var(--S)*2 + var(--s) + 40px + env(safe-area-inset-right));bottom:calc(var(--B) + (var(--S) - var(--s))/2 + env(safe-area-inset-bottom));width:var(--s);height:var(--s);font-size:22px}
  .fp-rld,.fp-tb{width:50px;height:50px;font-size:20px}
  /* 💣 폭탄 단추 (2026.12.11): 발사 단추 왼쪽 아래 · 폭탄이 없으면 흐리게 */
  .fp-gr{right:calc(24px + var(--F) + 20px + env(safe-area-inset-right));bottom:calc(var(--B) + var(--S) + 30px + env(safe-area-inset-bottom));width:var(--S);height:var(--S);font-size:26px;background:rgba(232,89,12,.55);border-color:rgba(255,255,255,.85)}
  .fp-gr.none{opacity:.35}
  /* 🧱 짓기 단추 (2026.12.11 좀비 막기): 무기 단추 왼쪽 · 짓기 손일 땐 발사 = ⛏️ 캐기 · 조준 = 🧱 쌓기 */
  .fp-bld{right:calc(24px + var(--S)*2 + var(--s)*2 + 52px + env(safe-area-inset-right));bottom:calc(var(--B) + (var(--S) - var(--s))/2 + env(safe-area-inset-bottom));width:var(--s);height:var(--s);font-size:22px;background:rgba(176,121,63,.7);border-color:rgba(255,255,255,.85)}
  .fp-bld.on{background:rgba(255,212,59,.75)}.fp-fire.mine,.fp-fire2.mine{background:radial-gradient(circle at 50% 40%,rgba(255,192,120,.85),rgba(176,121,63,.75))}.fp-aim.bld{background:rgba(64,192,87,.7)}
  .fp-mine{position:absolute;left:50%;top:calc(50% + 26px);width:70px;height:8px;margin-left:-35px;border-radius:5px;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.6);display:none;overflow:hidden}.fp-mine i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd43b,#ff922b)}
  #fpRoot:not(.fp-touch) .fp-bld{display:none!important}
  /* 🧰 블록 고르는 칸 (2026.12.24): 컴퓨터는 체력 막대 위 · 태블릿은 위쪽 체력 막대 아래 */
  .fp-bar{position:absolute;left:50%;bottom:calc(58px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;gap:5px;pointer-events:auto;z-index:4;padding:5px;border-radius:14px;background:rgba(10,14,20,.62)}
  .fp-bar button{position:relative;width:52px;height:56px;padding:0;border-radius:11px;border:2px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;font:12px "Jua",sans-serif;cursor:pointer;touch-action:none}
  .fp-bar button i{display:block;font-style:normal;font-size:25px;line-height:30px}.fp-bar button span{white-space:nowrap}.fp-bar button u{position:absolute;left:4px;top:1px;font-size:10px;opacity:.7;text-decoration:none}.fp-touch .fp-bar u{display:none}
  .fp-bar button.on{border-color:#ffd43b;background:rgba(255,212,59,.4);box-shadow:0 0 10px rgba(255,212,59,.55)}.fp-bar button.po{opacity:.55}.fp-bar button.lk{opacity:.5}.fp-bar button.lk i{filter:grayscale(1)}
  .fp-bm .fp-rld{display:none!important}.fp-touch .fp-bar{bottom:auto;top:calc(124px + env(safe-area-inset-top))}
  @media (max-height:520px){.fp-touch .fp-bar{top:calc(110px + env(safe-area-inset-top));gap:3px;padding:3px}.fp-touch .fp-bar button{width:42px;height:44px;font-size:10px}.fp-touch .fp-bar button i{font-size:19px;line-height:23px}}
  @media (orientation:portrait){.fp-touch .fp-bar{top:calc(190px + env(safe-area-inset-top));flex-wrap:wrap;justify-content:center;width:min(300px,86vw)}}
  /* 📋 점수판 단추 (2026.12.10 효석쌤 요청): 휴대폰·태블릿에서도 누가 몇 킬·몇 데스인지 — 한 번 누르면 열고, 다시 누르거나 점수판을 누르면 닫혀요 */
  .fp-tb{left:calc(14px + env(safe-area-inset-left));top:38%;width:62px;height:62px;font-size:26px;background:rgba(124,92,255,.55);border-color:rgba(255,255,255,.85)}
  .fp-tb.on{background:rgba(255,212,59,.7)}#fpRoot.fp-touch .fp-tab{pointer-events:auto;z-index:5;max-height:72vh;overflow:auto}
  @media (max-height:420px){#fpRoot.fp-touch .fp-tb{top:44%;width:54px;height:54px;font-size:22px}#fpRoot.fp-touch .fp-tab table{font-size:14px}#fpRoot.fp-touch .fp-tab h4{font-size:15px}}
  /* 🔄 장전 단추 (2026.12.10): 발사 단추 왼쪽 위 — 엄지를 살짝 옮기면 닿아요 · 총알이 적으면 노랗게 반짝 */
  .fp-rld{right:calc(24px + var(--F) - var(--S)*.1 + env(safe-area-inset-right));bottom:calc(var(--B) + var(--S) + 22px + var(--F) - var(--S)*.62 + env(safe-area-inset-bottom));width:var(--S);height:var(--S);font-size:26px;background:rgba(40,120,200,.55);border-color:rgba(255,255,255,.8)}
  .fp-rld.need{background:rgba(250,176,5,.8);animation:fpRld .6s ease-in-out infinite alternate}.fp-rld.busy{background:rgba(255,255,255,.25);opacity:.7}
  @keyframes fpRld{to{box-shadow:0 0 0 6px rgba(255,212,59,.45)}}
  @media (max-height:520px){#fpRoot{--F:132px;--S:58px;--s:50px;--B:14px}.fp-fire2{bottom:calc(112px + env(safe-area-inset-bottom));width:84px;height:84px;font-size:32px}}
  /* 📱 휴대폰 화면 비율 맞추기 (2026.12.10) */
  @media (max-height:420px){#fpRoot.fp-touch .fp-mm{transform:scale(.74);transform-origin:left top;top:calc(46px + env(safe-area-inset-top))}#fpRoot.fp-touch .fp-top{transform:translateX(-50%) scale(.86);transform-origin:center top}
    #fpRoot.fp-touch .fp-feed{transform:scale(.85);transform-origin:right top}#fpRoot.fp-touch .fp-msg div{font-size:22px}#fpRoot.fp-touch .fp-msg div.big{font-size:30px}}
  @media (max-width:700px) and (max-height:420px){#fpRoot.fp-touch .fp-top{left:calc(50% + 30px)}}
  @media (max-height:420px) and (orientation:landscape){#fpRoot.fp-touch .fp-fire2{bottom:calc(64px + env(safe-area-inset-bottom));width:80px;height:80px;font-size:30px}}
  @media (orientation:portrait) and (max-width:370px){#fpRoot.fp-touch .fp-hud .fp-top{transform:scale(.64)}}
  /* 세로 화면: 위쪽은 작은 지도(왼쪽) + 점수판(오른쪽) + 체력 막대 · 아래쪽은 단추들 · 큰 정보 칸은 숨겨요 */
  @media (orientation:portrait){#fpRoot.fp-touch{--F:118px;--S:58px;--s:50px;--B:18px}
    #fpRoot.fp-touch .fp-mm{transform:scale(.62);transform-origin:left top;top:calc(48px + env(safe-area-inset-top))}
    #fpRoot.fp-touch .fp-top{left:auto;right:calc(6px + env(safe-area-inset-right));transform:scale(.7);transform-origin:right top}
    #fpRoot.fp-touch .fp-hpb{left:calc(122px + env(safe-area-inset-left));right:calc(10px + env(safe-area-inset-right));width:auto;transform:none;top:calc(66px + env(safe-area-inset-top));height:24px}
    #fpRoot.fp-touch .fp-hpb.hit{animation:none}#fpRoot.fp-touch .fp-feed{top:calc(98px + env(safe-area-inset-top));transform:scale(.8);transform-origin:right top}
    #fpRoot.fp-touch .fp-hp{display:none}#fpRoot.fp-touch .fp-am{left:calc(8px + env(safe-area-inset-left));right:auto;bottom:auto;top:calc(126px + env(safe-area-inset-top));min-width:0;transform:scale(.68);transform-origin:left top}
    #fpRoot.fp-touch .fp-msg{top:30%}#fpRoot.fp-touch .fp-msg div{font-size:20px}#fpRoot.fp-touch .fp-msg div.big{font-size:26px}
    #fpRoot.fp-touch .fp-fire2{bottom:calc(150px + env(safe-area-inset-bottom));width:88px;height:88px;font-size:32px}
    #fpRoot.fp-touch .fp-tab{min-width:0;width:92vw}#fpRoot.fp-touch .fp-rot{display:flex}}
  .fp-rot{display:none;position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:4;pointer-events:auto;flex-direction:column;align-items:center;gap:8px;padding:14px 18px;border-radius:18px;background:rgba(12,16,24,.86);border:2px solid #ffd43b;font:17px "Jua",sans-serif;text-align:center;width:min(300px,80vw)}
  .fp-rot .ic{font-size:40px;animation:fpRot 1.6s ease-in-out infinite}.fp-rot button{font:16px "Jua",sans-serif;border:0;border-radius:12px;padding:8px 14px;cursor:pointer;color:#1c2430;background:#ffd43b}.fp-rot button.s{background:rgba(255,255,255,.18);color:#fff}
  .fp-rot.off{display:none!important}@keyframes fpRot{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}
  .fp-joy{position:absolute;width:124px;height:124px;margin:-62px 0 0 -62px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:rgba(12,16,22,.25);display:none}
  .fp-joy i{position:absolute;left:37px;top:37px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.75)}
  .fp-touch .fp-am{right:auto;left:calc(240px + env(safe-area-inset-left));min-width:150px}
  .fp-tip{position:absolute;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));transform:translateX(-50%);padding:6px 16px;font-size:15px;white-space:nowrap;transition:opacity .6s}
  .fp-touch .fp-tip{display:none}
  .fp-menu{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,rgba(40,34,20,.5),rgba(10,12,16,.85));pointer-events:auto;z-index:3}
  .fp-menu .box{background:rgba(250,247,240,.97);color:#1c2430;border-radius:18px;padding:20px 24px;max-width:560px;width:92%;box-shadow:0 12px 40px rgba(0,0,0,.45)}
  .fp-menu h2{margin:0 0 6px;font-size:28px}.fp-menu p{margin:4px 0;font-size:15px;color:#495057;line-height:1.5}
  .fp-menu .go{width:100%;margin-top:12px;font:24px "Jua",sans-serif;padding:10px;background:linear-gradient(#e8590c,#c92a2a);color:#fff;border:0;border-radius:14px;cursor:pointer}
  .fp-load{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;font-size:24px;text-shadow:0 2px 0 #000;background:linear-gradient(180deg,#4f6f96,#cdb994)}
  </style>`;
  let root = null, el = {}, mm = null, mmBG = null;
  function html(){
    return CSS + `<div id="fpRoot"><div class="fp-hud"><div class="fp-vig"></div>
      <div class="fp-scope"></div><div class="fp-dmg"></div><div class="fp-dmgA"><i></i></div>
      <div class="fp-x"><i></i><i></i><i></i><i></i><i></i></div><div class="fp-hit"><i style="transform:rotate(45deg)"></i><i style="transform:rotate(135deg)"></i><i style="transform:rotate(225deg)"></i><i style="transform:rotate(315deg)"></i></div>
      <div class="fp-top fp-pn"></div><canvas class="fp-mm" width="168" height="116"></canvas><div class="fp-feed"></div><div class="fp-msg"></div><div class="fp-capb"></div><div class="fp-dead fp-pn"></div><div class="fp-gpick fp-pn"></div><div class="fp-tab fp-pn"></div>
      <div class="fp-hp fp-pn"></div><div class="fp-hpb"><i></i><b></b></div><div class="fp-am fp-pn"></div><div class="fp-tip fp-pn">🖱️ 화면을 클릭하면 마우스로 조준 · ←→ 방향키로도 돌아요 · WASD 이동 · Space 점프 · C 앉기 · Shift 달리기 · R 재장전 · G 💣 폭탄 · V 🖌️ 미술 도구 · 1·2 무기 · B 🧱 짓기(좀비 막기) · Tab 점수판</div>
      <div class="fp-joy"><i></i></div>
      <div class="fp-rot"><span class="ic">📱</span><div>휴대폰을 <b>가로로</b> 돌리면<br>화면이 훨씬 크게 보여요!</div><div><button data-rot="full">↔️ 가로 꽉 찬 화면</button> <button class="s" data-rot="no">세로로 할래요</button></div></div>
      <div class="fp-btn fp-fire" data-b="fire">🎨<b>발사</b></div><div class="fp-btn fp-fire2" data-b="fire">🎨<b>발사</b></div><div class="fp-btn fp-aim" data-b="aim">🎯<b>조준</b></div><div class="fp-btn fp-jmp" data-b="jump">⤴<b>점프</b></div>
      <div class="fp-btn fp-crb" data-b="cr">🧎<b>앉기</b></div><div class="fp-btn fp-rld" data-b="rld">🔄<b>장전</b></div><div class="fp-btn fp-sw" data-b="sw">🔁<b>무기</b></div><div class="fp-btn fp-tb" data-b="tab">📋<b>점수</b></div><div class="fp-btn fp-gr" data-b="gr">💣<b>폭탄</b></div><div class="fp-btn fp-bld" data-b="bld" style="display:none">🧱<b>짓기</b></div><div class="fp-mine"><i></i></div><div class="fp-bar"></div>
    </div><div class="fp-load">🧱 군사 기지를 짓는 중…</div></div>`; }
  /* 시작 창을 거치지 않고 열렸을 때 */
  function menu(){ const m = document.createElement("div"); m.className = "fp-menu";
    m.innerHTML = `<div class="box"><h2>🎯 블록 페인트 대작전</h2><p>🏳️ <b>점령지전</b>: A·B·C 깃발 고리 안에 서 있으면 점령! 점령한 곳이 많을수록 점수가 빨리 올라요.</p><p>💻 WASD 이동 · 마우스 조준 · 클릭 발사 · Space 점프 · C 앉기 · R 재장전 · G 💣 폭탄 · V 🖌️ 미술 도구 · 1·2 무기</p><button class="go">▶ 출동!</button></div>`;
    m.addEventListener("pointerdown", e => { e.stopPropagation(); if (e.target.closest(".go")){ m.remove(); start(); } }); root.appendChild(m); }
  function start(){ if (!HM){ buildMap(); buildWalk(); } A = []; resetEdits(); TRP = []; trVer++; DROPS = []; TNTQ.length = 0; bm = 0; bmL = 1; BTG = null; XPC.clear(); bmUI();
    const H = NG.sids.slice(0, 12), TM = Array.isArray(BL.tm) ? BL.tm : Array.isArray(O.tm) ? O.tm : null, tOf = j => ZOM() ? 0 : TM && (TM[j] === 0 || TM[j] === 1) ? TM[j] : j % 2;   // 🔴🔵 방장이 나눈 팀 (🧟 좀비 막기는 모두 한 팀)
    const hc = [0, 1].map(t => H.filter((_, j) => tOf(j) === t).length), cnt = [0, 0], N = Math.max(TS, hc[0], hc[1]);   // 👥 팀 인원 (한 팀 사람이 더 많으면 그만큼 늘려요)
    H.forEach((sid, j) => { const t = tOf(j); A.push(mkActor(t, cnt[t]++, j, sid)); });
    if (ZOM()){ if (FILL || H.length < 2) while (cnt[0] < TS) A.push(mkActor(0, cnt[0]++, A.length)); for (let i = 0; i < ZPOOL; i++) A.push(mkZombie(i, A.length));   // 🤖 우리 편 + 🧟 좀비 자리
      TEAM[1] = {n: "좀비 떼", e: "🧟", c: "#69db7c", c3: 0x69db7c}; TEAM[0] = {n: "생존자 팀", e: "🛡️", c: "#ff6b6b", c3: 0xff4d4f}; ZW = {w: 0, ph: 0, t: 15*60, core: CORE, left: 0, st: 0, n: 0, hitT: 0, ev: 0, gold: 0}; }
    else if (FILL || H.length < 2) [0, 1].forEach(t => { while (cnt[t] < N) A.push(mkActor(t, cnt[t]++, A.length)); });   // 🤖 빈자리는 컴퓨터로
    me = A[myIdx] || A[0]; me.me = true;
    ZN = ZOM() ? [] : ZONES0.map(z => Object.assign({}, z, {own: -1, cap: 0, cnt: [0, 0], flash: 0})); capT = 0; itemsInit();
    for (const a of A) { a.mat = ZOM() && a.team === 0 ? 20 : 0; a.zl = 1; a.zx = 0; a.zk = 0; a.lhT = -999; } if (ZOM()) zObstacles();
    PJ.forEach(p => G3.unproj(p)); PJ = []; GRQ = [];
    sc = [0, 0]; tLeft = ZOM() ? 90*60*60 : FPM.mins(mode, goal)*60*60; feed = []; msgs = []; kills = deaths = heads = caps = 0; streak = 0; state = "play"; frame = 0;
    if (oldHost) say("⚠️ 방장 기기와 버전이 달라요! 방장과 모두 🔄 새로고침한 뒤 다시 방을 만들어요", "#ffa94d", 1);
    if (ZOM()) setTimeout(() => { if (state === "play") say("⭐ 좀비를 잡고 · ⛏️ 캐고 · 🧱 지을수록 레벨이 올라 강해져요! B(📱 🧱 짓기)를 눌러요", "#ffd8a8", 1); }, 2600);
    say(ZOM() ? `🧟 좀비 막기! 🎁 보급 상자를 지키며 ${goal}번의 파도를 막아요` : mode === "dom" ? `🏳️ 점령지전! ${goal}점을 먼저 모으는 팀이 승리` : `⚔️ 팀 데스매치! ${goal}킬을 먼저 하는 팀이 승리`, "#ffe066", 1); say(`${MAPS[mapI].e} ${MAPS[mapI].n} · ${TEAM[me.team].e} 나는 ${TEAM[me.team].n}!`, TEAM[me.team].c);
    G3.gun(); G3.good = 0; if (G3.ok) setTimeout(() => { if (state === "play") G3.warm(); }, 0); try { SFX.gold(); } catch(e) {} }
  function endGame(){ if (state !== "play") return; state = "end"; endT = 0; scoped = false; try { document.exitPointerLock && document.exitPointerLock(); } catch(e) {}
    if (ZOM()){ const win = sc[0] > sc[1]; say(win ? `🏆 ${goal}번의 파도를 모두 막았어요!!` : `😢 보급 상자가 무너졌어요… ${ZW.w}번째 파도`, win ? "#ffe066" : "#ffa8a8", 1); return; }
    const red = sc[0] > sc[1], draw_ = sc[0] === sc[1], win = !draw_ && red === (me.team === 0); say(draw_ ? "🤝 무승부!" : `${red ? "🔴 빨강" : "🔵 파랑"} 팀 승리!! ${win ? "🏆" : "😢"}`, win ? "#ffe066" : "#d0bfff", 1); }
  function finish(){ if (state === "over") return; state = "over";
    const draw_ = sc[0] === sc[1], win = !draw_ && (sc[0] > sc[1]) === (me.team === 0), zw = ZOM() ? Math.max(0, ZW.w - (win ? 0 : 1)) : 0, score = ZOM() ? kills*40 + heads*20 + zw*150 + (win ? 600 + lv*200 + goal*20 : 0) : kills*100 + heads*50 + caps*150 + (win ? 500 + lv*200 : draw_ ? 200 : 0);
    if (party === "host") try { PARTY.sendSnap(snap(), EVQ.splice(0), 0); PARTY.sendAll({t: "end", w: sc[0] > sc[1] ? 0 : 1, wins: [], sc}); } catch(e) {}
    const board = `<div style="margin-top:6px;text-align:left;font-size:14px">${(ZOM() ? [0] : [0, 1]).map(t => `<div>${TEAM[t].e} ${A.filter(a => a.team === t).sort((x, y) => y.k - x.k).map(a => `${a.ani}${esc(a.name)} <b>${a.k}</b>`).join(" · ")}</div>`).join("")}</div>`;
    /* 🏆 온라인 판이면 내 처치·탈락을 반 순위에 더해요 (내 기기에서 내 것만 한 번) */
    let recHTML = ""; if (party && !O.spec && me && me.sid && !ZOM()){ const r = {k: me.k | 0, d: me.d | 0, hk: me.hk | 0, hd: me.hd | 0, win: win ? 1 : 0}; FPM.rec(me.sid, r);
      recHTML = `<div style="margin:4px 0;color:#ffe066">🏆 반 순위에 더했어요 · 처치 <b>${r.k}</b> · 탈락 <b>${r.d}</b> · 친구 처치 <b>${r.hk}</b></div>`; }
    if (party === "guest"){ const mine = NG.sids[myIdx]; NG.sids = [mine].concat(NG.sids.filter((_, j) => j !== myIdx)); }   // 내 기기에는 내 기록으로
    /* 📈 이번 판에 쓴 동물이 경험치를 받아요 (싸울수록 자라요) */
    let grow = ""; if (me && me.hum && me.sid){ const ani = me.look.ani, an = FPG.item("ani", ani) || FPG.ANI[0], lv0 = FPG.lvOf(me.sid, ani), xp = Math.min(200, 20 + kills*10 + heads*5 + caps*15 + (win ? 30 : draw_ ? 10 : 0));
      FPG.addXp(me.sid, ani, xp); const lv1 = FPG.lvOf(me.sid, ani), nx = FPG.LVXP[lv1];
      grow = `<div>${an.e} ${an.n} 경험치 <b>+${xp}</b> · Lv ${lv1}${lv1 > lv0 ? " 🎉 레벨 업!" : ""}${nx != null ? ` <small style="opacity:.75">(다음 레벨까지 ${nx - FPG.xpOf(me.sid, ani)})</small>` : " <small>(최고 레벨!)</small>"}</div>`; }
    NG.over(score, recHTML + `<div>${ZOM() ? (win ? `🏆 ${goal}번의 파도를 모두 막았어요!` : `😢 상자가 무너졌어요 · 막아 낸 파도 <b>${zw}</b> / ${goal}`) : win ? "🏆 우리 팀 승리!" : draw_ ? "🤝 무승부" : "😢 아쉽게 졌어요"}${ZOM() ? "" : ` · 🔴 ${sc[0]} : ${sc[1]} 🔵`} · ${MAPS[mapI].e} ${MAPS[mapI].n} · ${ZOM() ? "🧟 좀비 막기" : mode === "dom" ? "🏳️ 점령지전" : "⚔️ 데스매치"}${party ? " · 🌐 온라인" : ` · ${ZOM() ? "🧟" : "🤖"} ${LV[lv].n}`}</div><div>${ZOM() ? `🧟 막은 좀비 <b>${kills}</b>` : `🎨 탈락시킨 수 <b>${kills}</b>`} · 🎯 헤드샷 <b>${heads}</b>${ZOM() ? "" : ` · 🏳️ 점령 <b>${caps}</b>`} · 😵 탈락 <b>${deaths}</b></div>${grow}${board}`);
    if (party){ const box = $("#ngOver"), ag = box && box.querySelector('[data-ng="again"]'), hm = box && box.querySelector('[data-ng="home"]');
      if (ag){ if (party === "host") ag.onclick = e => { e.stopPropagation(); PARTY.again(); }; else { ag.textContent = "⏳ 방장이 다시 시작하길 기다려요"; ag.onclick = e => e.stopPropagation(); } }
      if (hm) hm.onclick = e => { e.stopPropagation(); PARTY.leave(); NG.close(); }; }
    FPM.againPanel(party); }

  /* ======================= 🌐 온라인 ======================= */
  function snap(){ const ak = {}; for (const k in lastQ) ak[k] = lastQ[k];
    return {st: state, t: tLeft, sc, g: goal, m: mode, ak, tr: TRQ.splice(0, 40), gr: GRQ.length ? GRQ.splice(0, 16) : 0, it: ITM.map(i => i.on ? 1 : 0).join(""), Z: ZN.map(z => [Math.round(z.cap), z.own]), W: ZOM() ? [ZW.w, ZW.ph, ZW.t, Math.round(ZW.core), ZW.left, ZW.hitT, ZW.ev] : 0, ...zSnap(), lk: frame % 60 < 4 ? A.map(a => a.lk) : 0,
      A: A.map(a => [r2(a.x), r2(a.y), r2(a.z), Math.round(a.yaw*1000)/1000, Math.round(a.pitch*1000)/1000, Math.ceil(a.hp), a.alive ? 1 : 0, a.w, Math.round(a.mv*10)/10, a.inv > 0 ? 1 : 0, a.life, a.k, a.d, a.cr ? 1 : 0, a.hk || 0, a.hd || 0, a.zb ? a.zt : -1, a.mat | 0, a.zl || 1, a.zx | 0])}; }
  /* ⛏️🧱 좀비 막기: 바뀐 블록 · 가시 덫 · 보급 상자 (바뀔 때 + 1.5초마다 한 번 → 늦게 들어온 친구도 똑같이) */
  let bkSent = -1, trSent = -1;
  function zSnap(){ if (!ZOM()) return {}; const o = {}, all = frame % 90 < 4;
    if (bkVer !== bkSent || all){ bkSent = bkVer; o.bk = bkStr(); }
    if (trVer !== trSent || all){ trSent = trVer; o.tp = TRP.map(t => `${t.x}.${t.z}.${t.y}.${t.k | 0}`).join(","); }
    o.dp = DROPS.map(d => [d.x, d.z, r2(d.y)]); return o; }
  function applySnap(s){ if (!A.length) return;
    sc = s.sc; tLeft = s.t; goal = s.g || goal; mode = s.m || mode; if (s.st === "end" && state === "play") endGame();
    const ak = s.ak && s.ak[myIdx]; if (ak != null) outbox = outbox.filter(o => o[0] > ak);
    if (s.Z) s.Z.forEach(([cap, own], j) => { const z = ZN[j]; if (!z) return; z.cap = cap; z.own = own; });
    if (s.W){ const [w, ph, t, core, left, hit, ev] = s.W; ZW.w = w; ZW.ph = ph; ZW.t = t; ZW.core = core; ZW.left = left; ZW.hitT = hit; ZW.ev = ev | 0; }
    if (s.bk != null) bkApply(s.bk);
    if (s.tp != null){ TRP = s.tp ? s.tp.split(",").map(e => { const [x, z, y, k] = e.split(".").map(Number); return {x, z, y, k: k | 0, hp: 1, o: -1}; }) : []; trVer++; }
    if (s.dp) DROPS = s.dp.map(([x, z, y]) => ({x, z, y, ty: y, t: 0}));
    if (s.it) for (let j = 0; j < ITM.length; j++) ITM[j].on = s.it[j] === "1" ? 1 : 0;
    if (s.lk) s.lk.forEach((lk, j) => { const a = A[j]; if (a && !a.me) setLook(a, lk); });
    s.A.forEach((v, j) => { const a = A[j]; if (!a) return; const [x, y, z, yw, pt, hp, al, w, mv, inv, life, k, d, cr, hk, hd, zt, mat, zl, zx] = v; if (a.zb && zt >= 0) zSetType(a, zt); a.mat = mat | 0; if (zl && !a.zb){ const l0 = a.zl || 1; a.zl = zl; a.zx = zx | 0; if (zl > l0 && frame > 30){ if (a.me) for (let l = l0 + 1; l <= zl; l++) zLvMsg(l); zLvFx(a); } } a.hp = hp; a.inv = inv ? 30 : 0; a.k = k; a.d = d; a.hk = hk || 0; a.hd = hd || 0;
      if (a.me){ if (life !== myLife){ myLife = life; a.x = x; a.y = y; a.z = z; a.yaw = yw; a.pitch = pt; a.vx = a.vy = a.vz = 0; if (al && !a.alive && frame > 30) say("💪 다시 출동!", "#69db7c"); if (a.pri && GUN[a.pri] && a.w !== a.pri){ a.w = a.pri; G3.gun(); } a.wa = {}; a.ammo = GUN[a.w].mag; a.rl = 0; a.bombs = bombN(a); }
        a.alive = !!al; if (!al) a.respT = Math.max(1, a.respT || FP_RESP); return; }
      if (!a.alive && al){ a.x = x; a.y = y; a.z = z; a.yaw = yw; }
      a.nx = x; a.ny = y; a.nz = z; a.nyaw = yw; a.pitch = pt; a.alive = !!al; if (GUN[w]) a.w = w; a.mv = mv; a.cr = !!cr; });
    ZN.forEach(z => { z.cnt = [0, 0]; for (const a of A) if (zoneIn(a, z)) z.cnt[a.team]++; });
    (s.gr || []).forEach(([i, k, ox, oy, oz, vx, vy, vz, sd]) => { const a = A[i]; if (a && !a.me) spawnProj(a, k, ox, oy, oz, vx, vy, vz, sd, false); });
    (s.tr || []).forEach(([i, ex, ey, ez, th]) => { const a = A[i]; if (!a || a.me) return; a.shotT = frame; if (th === 2){ a.swT = frame; return; } G3.tracer(a, ex, ey, ez, th); wallMark(a, ex, ey, ez);
      if (Math.hypot(a.x - me.x, a.z - me.z) < 26) farShot(); }); }
  function wallMark(a, ex, ey, ez){ const ox = a.x, oy = eyeOf(a), oz = a.z, dx = ex - ox, dy = ey - oy, dz = ez - oz, d = Math.hypot(dx, dy, dz); if (d < .1) return;
    const h = ray(ox, oy, oz, dx/d, dy/d, dz/d, d + .3); if (h && Math.abs(h.d - d) < .4){ G3.decal(ex, ey, ez, h.n, TEAM[a.team].c3); return h; } return null; }
  function applyEv(L){ L.forEach(e => { if (e[0] === "W"){ zMsg(e[1], e[2], e[3]); return; } if (e[0] === "T"){ turShot(e[1], e[2], e[3], e[4], e[5], e[6]); return; } if (e[0] === "X"){ boomFx(e[1], e[2], e[3], e[4], e[5]); return; } if (e[0] === "b"){ wallFx(e[1], !!e[2]); return; } if (e[0] === "D"){ const a = A[e[1]]; if (a) dropFx(a); return; } if (e[0] === "x"){ const a = A[e[1]]; if (a && a.me){ hitT = 10; hitSnd(0); } return; } if (e[0] === "i"){ const it = ITM[e[1]], a = A[e[2]]; if (it){ it.on = 0; if (a && a.me) itemFx(a, it.t); } return; }
    if (e[0] === "z"){ const z = ZN[e[1]]; if (z){ const was = z.prev != null ? z.prev : -1; z.own = e[2]; z.prev = e[2]; z.flash = 60; zoneMsg(z, was); } return; }
    const a = A[e[1]], b = A[e[2]]; if (!a || !b) return;
    if (e[0] === "k"){ b.alive = false; b.respT = FP_RESP; killed(a, b, !!e[3]); } else if (e[0] === "d" && b.me) hurt(a); }); }
  function readRemote(){
    for (const a of A){ if (!a.hum || a.me) continue; const r = O.remote && O.remote[a.ix] != null ? PARTY.remoteIn(a.ix) : null, m = r && r.m;
      if (m && m.n !== inN[a.ix]){ inN[a.ix] = m.n; a.inT = frame; }
      a.bot = !r || !r.open || frame - (a.inT || 0) > 300;   // 5초 넘게 소식이 없으면 🤖가 대신
      if (!m || a.bot) continue;
      if (m.lk) setLook(a, m.lk);
      if (m.v !== FP_NET && !a.oldW){ a.oldW = 1; say(`⚠️ ${a.name} 기기는 예전 버전이라 맵이 달라 보여요 · 그 친구는 🔄 새로고침 후 다시 들어와요`, "#ffa94d", 1); }
      if (m.p && a.alive && m.p[7] === a.life){ const [x, y, z, yw, pt, mv, w, , cr] = m.p; a.x = x; a.y = y; a.z = z; a.yaw = yw; a.pitch = pt; a.mv = mv; if (GUN[w]) a.w = w; a.cr = !!cr; }
      (m.q || []).forEach(e => { if (e[0] <= (lastQ[a.ix] || 0)) return; lastQ[a.ix] = e[0];
        if (e[1] === "s"){ TRQ.push([a.ix, 0, 0, 0, 2]); a.swT = frame; a.shotT = frame; }
        else if (e[1] === "f"){ TRQ.push([a.ix, e[2], e[3], e[4], e[5] || 0]); G3.tracer(a, e[2], e[3], e[4], e[5]); const wh = wallMark(a, e[2], e[3], e[4]); if (wh && ZOM()) blockShot(wh.x, wh.y, wh.z, a); a.shotT = frame; }
        else if (e[1] === "m"){ if (a.alive) hostMine(a, e[2] | 0, e[3] | 0, e[4] | 0); }
        else if (e[1] === "p"){ if (a.alive) hostPlace(a, e[2] | 0, e[3] | 0, e[4] | 0, BD[e[5] | 0] ? e[5] | 0 : 1); }
        else if (e[1] === "g"){ const k = e[2] | 0; if (k >= 0 && k <= 7 && a.alive){ spawnProj(a, k, +e[3], +e[4], +e[5], +e[6], +e[7], +e[8], e[9] | 0, true); GRQ.push([a.ix, k, e[3], e[4], e[5], e[6], e[7], e[8], e[9] | 0]); } }
        else if (e[1] === "h"){ const b = A[e[2]]; if (b && b.alive && b.team !== a.team && a.alive) damage(b, Math.min(100, +e[3] || 0), a, !!e[4], [e[5], e[6]]); } }); } }

  /* ======================= ⏱️ 진행 ======================= */
  function tickCommon(){ if (flash > 0) flash--; if (hitT > 0) hitT--; if (dmgT > 0) dmgT--; ZN.forEach(z => { if (z.flash > 0) z.flash--; });
    if (feed.length){ feed.forEach(f => f.t--); const n = feed.length; feed = feed.filter(f => f.t > 0); if (n !== feed.length) msgV++; }
    if (msgs.length){ msgs.forEach(m => m.k--); const n = msgs.length; msgs = msgs.filter(m => m.k > 0); if (n !== msgs.length) msgV++; } }
  function guestStep(){
    frame++; if (state === "end"){ if (++endT > 400) finish(); return; }
    for (const a of A){ if (a.me){ burstTick(a); if (a.fcd > 0) a.fcd--; if (a.rl > 0 && --a.rl === 0) a.ammo = GUN[a.w].mag; if (a.alive) meStep(); else if (a.respT > 0) a.respT--; }
      else if (a.nx != null && a.alive){ const dx = a.nx - a.x, dz = a.nz - a.z; if (Math.hypot(dx, dz) > 4){ a.x = a.nx; a.z = a.nz; a.y = a.ny; } else { a.x += dx*.3; a.y += (a.ny - a.y)*.3; a.z += dz*.3; }
        let dy = a.nyaw - a.yaw; while (dy > Math.PI) dy -= Math.PI*2; while (dy < -Math.PI) dy += Math.PI*2; a.yaw += dy*.35; }
      if (a.inv > 0) a.inv--; if (a.hitT > 0) a.hitT--; a.step += a.mv*.26; }
    projStep();
    if (++sendT >= 2){ sendT = 0; PARTY.sendIn({v: FP_NET, p: [r2(me.x), r2(me.y), r2(me.z), Math.round(me.yaw*1000)/1000, Math.round(me.pitch*1000)/1000, Math.round(me.mv*10)/10, me.w, myLife, me.cr ? 1 : 0], q: outbox, lk: me.lk}, outbox.length > 0 && frame % 6 === 0); }
    tickCommon(); }
  function step(){
    if (state === "menu" || state === "done" || state === "over" || !me) return;
    if (party === "guest") return guestStep();
    frame++;
    if (party === "host" && ++sendT >= 4){ sendT = 0; PARTY.sendSnap(snap(), EVQ.splice(0), 0); }
    if (state === "end"){ if (++endT > 150){ state = "done"; finish(); } return; }
    if (--tLeft <= 0){ endGame(); return; }
    if (party === "host") readRemote();
    for (const a of A){ if (a.fcd > 0) a.fcd--; if (a.inv > 0) a.inv--; if (a.hitT > 0) a.hitT--;
      if (a.rl > 0 && --a.rl === 0) a.ammo = GUN[a.w].mag;
      if (!a.alive){ if (a.zb) continue; if (--a.respT <= 0){ spawnAt(a); if (a.me) say("💪 다시 출동!", "#69db7c"); } continue; }
      if (a.zb){ zStep(a); a.step += a.mv*.3; continue; }
      burstTick(a); if (a.me) meStep(); else if (a.bot) botStep(a); a.step += a.mv*.26; }
    projStep(); zonesStep(); itemsStep(); if (ZOM() && state === "play") zomStep();
    if (!ZOM() && (sc[0] >= goal || sc[1] >= goal)) endGame();
    tickCommon(); }

  /* ---------- 글자판 (바뀔 때만 다시 써요) ---------- */
  const H_ = {}; const setH = (k, e, v) => { if (H_[k] !== v){ H_[k] = v; e.innerHTML = v; } };
  function drawMini(){ if (!mm) return; const g = mm.getContext("2d"), k = 2;
    if (!mmBG){ mmBG = document.createElement("canvas"); mmBG.width = SX*k; mmBG.height = SZ*k; const b = mmBG.getContext("2d");
      for (let x = 0; x < SX; x++) for (let z = 0; z < SZ; z++){ const h = hAt(x, z), t = get(x, Math.max(0, h - 1), z); b.fillStyle = h < 0 ? "rgba(215,212,200,.92)" : h >= 3 ? "rgba(196,184,150,.95)" : h === 2 ? "rgba(150,140,110,.9)" : t === B.ROAD ? "rgba(70,72,76,.8)" : t === B.CONC ? "rgba(140,140,132,.65)" : t === B.DIRT ? "rgba(140,105,70,.55)" : t === B.SNOW || t === B.SNOWB || t === B.SNOWP ? "rgba(235,240,245,.6)" : t === B.ICE ? "rgba(150,200,230,.7)" : t === B.DUNE ? "rgba(225,200,150,.6)" : t === B.PLANK ? "rgba(168,118,63,.6)" : "rgba(95,130,60,.55)"; b.fillRect(x*k, z*k, k, k); } }
    g.clearRect(0, 0, mm.width, mm.height); g.drawImage(mmBG, 0, 0);
    if (mode === "dom") ZN.forEach(z => { g.beginPath(); g.arc(z.x*k, z.z*k, z.r*k, 0, 7); g.fillStyle = z.own >= 0 ? TEAM[z.own].c + "66" : "rgba(255,255,255,.22)"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = z.own >= 0 ? TEAM[z.own].c : "#fff"; g.stroke();
      g.fillStyle = "#fff"; g.font = "bold 11px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(z.n, z.x*k, z.z*k); });
    for (const it of ITM){ if (!it.on) continue; g.fillStyle = ITYPE[it.t].cs; g.fillRect(it.x*k - 2, it.z*k - 2, 4, 4); }
    if (ZOM()){ g.fillStyle = ZW.hitT > 0 && frame % 8 < 4 ? "#ff4d4f" : "#ffd43b"; g.fillRect(CORE_P[0]*k - 4, CORE_P[1]*k - 4, 8, 8); g.strokeStyle = "#000"; g.lineWidth = 1; g.strokeRect(CORE_P[0]*k - 4, CORE_P[1]*k - 4, 8, 8); }
    if (zFindOn()) for (const a of A){ if (!a.zb || !a.alive) continue; const r_ = 7 + 3*Math.sin(frame*.15); g.beginPath(); g.arc(a.x*k, a.z*k, r_, 0, 7); g.lineWidth = 2.5; g.strokeStyle = "#ff2d2d"; g.stroke(); }
    for (const a of A){ if (!a.alive || a.me) continue; const ally = a.team === me.team; if (!ally && !a.zb && !(frame - (a.shotT || -999) < 90)) continue; g.fillStyle = TEAM[a.team].c; g.beginPath(); g.arc(a.x*k, a.z*k, 3.2, 0, 7); g.fill(); g.lineWidth = 1; g.strokeStyle = "#000"; g.stroke(); }
    if (me.alive){ g.save(); g.translate(me.x*k, me.z*k); g.rotate(Math.PI - me.yaw); g.fillStyle = "#ffe066"; g.strokeStyle = "#000"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 5); g.lineTo(-5, 5); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  /* ⚡ (2026.12.10) 글자판: 점수·이름·총알처럼 글자가 많은 칸은 1초에 20번만 새로 만들어요(예전엔 60번) · 체력·조준점처럼 바로 보여야 하는 것은 매번 */
  const STY_ = new Map(), sty = (e, k, v) => { let m = STY_.get(e); if (!m) STY_.set(e, m = {}); if (m[k] !== v){ m[k] = v; e.style[k] = v; } };
  function hpBig(){ const b = el.hpb; if (!b) return; const hp = Math.max(0, Math.ceil(me.alive ? me.hp : 0)), sh = me.alive && me.inv > 0 ? Math.ceil(me.inv/60) : 0;
    if (b._hp === hp && b._al === me.alive && b._sh === sh) return; b._sh = sh; const low = hp <= 35, mid = hp <= 65;
    if (b._hp != null && hp < b._hp){ b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); }
    b._hp = hp; b._al = me.alive; b.classList.toggle("low", low && me.alive);
    b.firstChild.style.width = hp + "%"; b.firstChild.style.background = low ? "linear-gradient(180deg,#ff8787,#e03131)" : mid ? "linear-gradient(180deg,#ffe066,#f59f00)" : "linear-gradient(180deg,#8ce99a,#2f9e44)";
    b.lastChild.textContent = me.alive ? (sh ? `🛡️ 보호 중 ${sh}초 · ❤️ ${hp}` : `❤️ ${hp}`) : "😵 탈락";
    b.firstChild.style.background = sh ? "linear-gradient(180deg,#a5d8ff,#339af0)" : b.firstChild.style.background; }
  function hudDraw(full){ if (!root || !me || !A.length) return;
    hpBig();
    const W = GUN[me.w], tsec = Math.max(0, Math.ceil(tLeft/60));
    if (full !== false && full !== true) full = true;
    if (full){
    const zb = mode === "dom" ? `<div class="fp-zs">${ZN.map(z => { const fight = z.cnt && z.cnt[0] && z.cnt[1], c = z.cap >= 0 ? "#ff4d4f" : "#339af0", bg = z.own >= 0 ? (z.own ? "#1d4f80" : "#7a1f22") : "#20262d"; return `<div class="fp-z${fight ? " fight" : ""}" style="--c:${c};--p:${Math.abs(Math.round(z.cap))};--bg:${bg}"><span>${z.n}</span></div>`; }).join("")}</div>` : `<div style="font-size:15px;opacity:.85;text-align:center">⚔️ 데스매치</div>`;
    if (ZOM()){ const zl = A.reduce((n, a) => n + (a.zb && a.alive ? 1 : 0), 0) + ZW.left, cp = Math.max(0, ZW.core)/CORE*100, boss = A.find(a => a.zb && a.alive && ZBOSS(a.zt)), E_ = ZW.ph ? ZEV[ZW.ev] : null;
      setH("top", el.top, `<div class="fp-zw"><div class="t">🌊 <b>${ZW.w}</b> / ${goal} 파도 · ${ZW.ph ? `🧟 남은 좀비 <b>${zl}</b>${zFindOn() ? ' · <span style="color:#ff8787">🔍 빨간 표시를 따라가요!</span>' : ''}` : `⏳ 다음 파도 <b>${Math.ceil(ZW.t/60)}</b>초 · ⛏️🧱 짓기!`}${E_ ? ` · ${E_.e} ${E_.n}` : ""}</div>
        <div class="cb${ZW.hitT > 0 ? " hit" : ""}">🎁 <div class="bar"><i style="width:${cp}%;background:${cp < 30 ? "#ff6b6b" : cp < 60 ? "#ffd43b" : "#69db7c"}"></i></div><b>${Math.ceil(ZW.core)}</b><span class="lv">⭐ <b>Lv ${me.zl || 1}</b><div class="bar"><i style="width:${(me.zl || 1) >= ZLMAX ? 100 : Math.min(100, (me.zx || 0)/zNeed(me.zl || 1)*100)}%;background:linear-gradient(90deg,#ffd43b,#ff922b)"></i></div>💪 +${Math.round((zPow(me) - 1)*100)}%</span></div>
        ${boss ? `<div class="cb">${boss.ani} <div class="bar"><i style="width:${Math.max(0, boss.hp)/boss.mhp*100}%;background:${boss.zt === 8 ? "#9775fa" : "#ff922b"}"></i></div></div>` : ""}</div>`); barUI(); }
    else setH("top", el.top, `<div class="fp-tm r"><b>${sc[0]}</b><div class="bar"><i style="width:${Math.min(100, sc[0]/goal*100)}%"></i></div></div><div>${zb}<div class="fp-clk">⏱ ${Math.floor(tsec/60)}:${String(tsec % 60).padStart(2, "0")} · 목표 ${goal}</div></div><div class="fp-tm b"><b>${sc[1]}</b><div class="bar"><i style="width:${Math.min(100, sc[1]/goal*100)}%"></i></div></div>`);
    el.top.classList.toggle("zom", ZOM());
    const tr_ = FPG.trait(me.look.ani), bf_ = (me.bspd > frame ? ` · 👟 ${Math.ceil((me.bspd - frame)/60)}` : "") + (me.bsh > frame ? ` · 🫧 ${Math.ceil((me.bsh - frame)/60)}` : "");
    setH("hp", el.hp, `<div class="nm">${me.ani} ${esc(me.name)} · ${TEAM[me.team].e} ${TEAM[me.team].n}</div><div class="st" style="color:#ffe066">${tr_.e} ${tr_.n} Lv ${stOf(me).lv}${bf_}</div><b>${Math.ceil(me.hp)}</b> <small>/ 100</small><div class="bar"><i style="width:${me.hp}%;${me.hp < 35 ? "background:linear-gradient(90deg,#ff6b6b,#ffa8a8)" : ""}"></i></div><div class="st" style="color:#ced4da">${(() => { const h = FPG.item("helm", me.look.helm), ar = FPG.item("armor", me.look.armor); return `${h ? h.e + " " + h.n : ""}${ar && ar.k !== "vest" ? " · " + ar.e + " " + ar.n : ""}`; })()}</div>${me.cr ? `<div class="st">🧎 앉아 있어요 · 덜 맞고 더 정확해요</div>` : ""}`);
    if (bm && ZOM()) setH("am", el.am, `<b>🧱 ${me.mat | 0}</b> <small>블록</small><div class="wn">${BD[bm].e} ${BD[bm].n} (${BD[bm].c}개) · ⛏️ 꾹 = 캐기</div><div class="sl"><span class="on">${touchUI ? "놓기 단추 = 짓기" : "E·오른쪽 클릭 = 놓기"}</span><span>${touchUI ? "🔫 단추 = 총" : "숫자·휠 고르기 · B 총"}</span></div>`);
    else setH("am", el.am, `${W.mel ? `<b>🖌️</b> <small>근접</small>` : `<b>${me.rl > 0 ? "🔄" : me.ammo}</b> <small>/ ${W.mag}</small>`}<div class="wn">${W.e} ${W.n}${me.rl > 0 ? " · 물감 채우는 중" : W.mel ? " · 뒤에서 치면 더 세게!" : ""}</div><div class="sl"><span class="${me.w !== "sn" && !W.mel ? "on" : ""}">1 ${GUN[me.pri].e}</span><span class="${me.w === "sn" ? "on" : ""}">2 🔭</span><span class="${W.mel ? "on" : ""}">V ${GUN[melOf(me)].e}</span><span class="${me.bombs > 0 ? "on" : ""}">G ${(FPG.item("bomb", me.look.bomb) || FPG.BOMB[0]).e}×${me.bombs | 0}</span>${ZOM() ? `<span class="on">B 🧱×${me.mat | 0}</span>` : ""}</div>`);
    if (el.gr){ const nb = me.bombs | 0; if (el.gr._n !== nb){ el.gr._n = nb; el.gr.classList.toggle("none", !nb); el.gr.lastChild.textContent = `폭탄 ${nb}`; el.gr.firstChild.textContent = (FPG.item("bomb", me.look.bomb) || FPG.BOMB[0]).e; } } }
    if (H_.fv !== msgV){ H_.fv = msgV;
      el.feed.innerHTML = feed.map(f => `<div class="${f.a.me || f.b.me ? "me" : ""}"><span style="color:${TEAM[f.a.team].c}">${f.a.ani} ${esc(f.a.name)}</span> ${f.hd ? "🎯" : f.w === "bomb" ? "💣" : GUN[f.w] ? GUN[f.w].e : "🎨"} <span style="color:${TEAM[f.b.team].c}">${f.b.ani} ${esc(f.b.name)}</span></div>`).join("");
      el.msg.innerHTML = msgs.map(m => `<div class="${m.big ? "big" : ""}" style="color:${m.c}">${m.t}</div>`).join(""); }
    if (msgs.length){ const ch = el.msg.children; for (let i = 0; i < ch.length; i++){ const m = msgs[i]; if (m) ch[i].style.opacity = Math.min(1, m.k/25); } }
    const zin = mode === "dom" && me.alive ? ZN.find(z => zoneIn(me, z)) : null;
    if (zin){ sty(el.capb, "display", "block"); const mine = zin.own === me.team, fight = zin.cnt[0] && zin.cnt[1], p = Math.abs(Math.round(zin.cap)), col = zin.cap >= 0 ? "#ff4d4f" : "#339af0";
      setH("capb", el.capb, `${fight ? `⚔️ ${zin.n} 점령지 다툼 중!` : mine && p >= 100 ? `🏳️ ${zin.n} 지키는 중` : `🏳️ ${zin.n} 점령 중 ${p}%`}<div class="bar"><i style="width:${p}%;background:${col}"></i></div>`); }
    else sty(el.capb, "display", "none");
    sty(el.hit, "opacity", String(hitT > 0 ? hitT/10 : 0)); el.hit.classList.toggle("hd", hitT > 10);
    sty(el.dmg, "opacity", String(dmgT > 0 ? dmgT/26 : 0)); if (dmgT > 0){ sty(el.dmgA, "transform", `rotate(${Math.round((dmgDir - me.yaw)*-180/Math.PI)}deg)`); sty(el.dmgA.firstChild, "opacity", String(dmgT/26)); } else sty(el.dmgA.firstChild, "opacity", "0");
    const sc_ = scoped && W.scope && me.alive; sty(el.scope, "display", sc_ ? "block" : "none"); sty(el.x, "display", sc_ || !me.alive ? "none" : "block");
    sty(el.x, "transform", `scale(${(1 + (me.mv > .5 ? .5 : 0) + recoil*20 - (me.cr ? .2 : 0) + (W.pel ? .8 : 0)).toFixed(2)})`);
    if (el.mine){ const show = bm && mineP > 0 && me.alive; sty(el.mine, "display", show ? "block" : "none"); if (show) sty(el.mine.firstChild, "width", Math.round(mineP*100) + "%"); }
    if (el.bld) sty(el.bld, "display", ZOM() ? "" : "none");
    const gpShow = !!el.gpick && !me.alive && state === "play" && !me.zb && me.respT < 1e8;   // 🔫 총 고르기 창이 보이면 남은 시간은 창 위쪽에 써요
    sty(el.dead, "display", me.alive || gpShow ? "none" : "block"); if (!me.alive && !gpShow) setH("dead", el.dead, `😵 탈락! ${Math.ceil((me.respT || 0)/60)}초 뒤 다시 출동`);
    if (el.gpick){ const show = gpShow; sty(el.gpick, "display", show ? "block" : "none");
      if (show){ const h = el.gpick.querySelector("b.cd"), tx = `😵 ${Math.ceil((me.respT || 0)/60)}초 뒤 다시 출동`; if (h && h.textContent !== tx) h.textContent = tx; }
      if (show && gpV !== me.pri){ gpV = me.pri; const sc0 = el.gpick.querySelector(".gl"), sl = sc0 ? sc0.scrollTop : 0;
        el.gpick.innerHTML = `<h4><b class="cd"></b> · 🔫 들고 나갈 총을 골라요</h4><div class="gl">${myGuns().map(g => `<button data-g="${g.k}" class="${g.k === me.pri ? "on" : ""}"><i>${g.e}</i>${g.n}</button>`).join("")}</div>`;
        const gl = el.gpick.querySelector(".gl"); if (gl) gl.scrollTop = sl; } }
    if (el.aim) el.aim.classList.toggle("on", scoped); if (el.crb) el.crb.classList.toggle("on", !!me.cr);
    if (el.rld){ const need = me.alive && !(me.rl > 0) && me.ammo <= Math.max(1, Math.floor(W.mag*.25)), busy = me.rl > 0; if (el.rld._n !== need){ el.rld._n = need; el.rld.classList.toggle("need", need); } if (el.rld._b !== busy){ el.rld._b = busy; el.rld.classList.toggle("busy", busy); } }
    if (el.tip) sty(el.tip, "opacity", frame < 60*9 && !locked && !bm ? "1" : "0");
    sty(el.tab, "display", showTab ? "block" : "none");
    if (showTab && (frame % 20 === 0 || tabNow) && !(tabNow = false)) el.tab.innerHTML = (ZOM() ? [0] : [0, 1]).map(t => `<h4 style="color:${TEAM[t].c}">${TEAM[t].e} ${TEAM[t].n}${ZOM() ? ` · 🌊 ${ZW.w}번째 파도` : ` · ${sc[t]}점`}</h4><table>${A.filter(a => a.team === t).sort((x, y) => y.k - x.k).map(a => `<tr class="${a.me ? "me" : ""}"><td>${a.ani} ${esc(a.name)}${ZOM() ? ` <b style="color:#ffd43b">⭐${a.zl || 1}</b>` : ""}</td><td>🎨 ${a.k}</td><td>😵 ${a.d}</td><td>${a.alive ? "" : "💤"}</td></tr>`).join("")}</table>`).join(""); }

  /* ======================= 🖐️ 입력 ======================= */
  function setTouch(on){ touchUI = on; root && root.classList.toggle("fp-touch", on); }
  let tabNow = false;
  function tabMark(){ tabNow = true; const t = root && root.querySelector(".fp-tb"); if (t) t.classList.toggle("on", showTab); }   // 📋 단추 색 = 점수판 열림 · 열자마자 바로 채워요
  function btn(b, d){ if (state !== "play" || !me) return;
    if (b === "fire") fireHold = d; else if (b === "tab"){ if (d){ showTab = !showTab; tabMark(); } } else if (!d) return; else if (b === "bld") bmTog(); else if (b === "aim"){ if (bm) placeAct(); else scoped = !scoped && me.alive; } else if (b === "jump") keys.__jump = true; else if (b === "rld") reload(me); else if (b === "gr") throwBomb(me); else if (b === "sw") setW(me.w === "sn" ? melOf(me) : GUN[me.w].mel ? me.pri : "sn"); else if (b === "cr") crTog = !crTog; }
  const self = {
    dom: true, full: true, maxSteps: 3,
    init(){ $("#ngDom").innerHTML = html(); const d = $("#ngDom"); d.style.cssText = "position:absolute;inset:0"; root = $("#fpRoot"); showTab = false;
      ["top", "hp", "hpb", "am", "feed", "msg", "hit", "dmg", "dmgA", "scope", "x", "dead", "tip", "joy", "aim", "capb", "tab", "crb", "rld", "gr", "gpick", "mine", "bld", "bar"].forEach(k => el[k] = root.querySelector(".fp-" + k));
      mm = root.querySelector(".fp-mm"); mmBG = null;
      try { const o = JSON.parse(localStorage.getItem("fp.opt") || "{}"); if (o.lv != null) lv = o.lv; if (o.goal) goal = o.goal; if (o.mode) mode = o.mode; } catch(e) {}
      if (O.lv != null) lv = O.lv | 0; if (O.mode) goal = O.mode | 0; if (O.gm) mode = O.gm; if (mode === "tdm" && goal > 100) goal = 20; if (mode === "dom" && goal < 100) goal = 150; if (mode === "zom" && (goal > 100 || goal < 3)) goal = 20;
      if (party) PARTY.attach(self, null);
      setTouch(matchMedia("(pointer:coarse)").matches);
      root.querySelectorAll(".fp-btn").forEach(b => { const k = b.dataset.b;
        b.addEventListener("pointerdown", e => { e.stopPropagation(); e.preventDefault(); setTouch(true); try { b.setPointerCapture(e.pointerId); } catch(er) {} btn(k, true); if (k !== "tab" && k !== "bld") b.classList.add("on"); if (k === "fire") b._p = {x: e.clientX, y: e.clientY}; });
        if (k === "fire") b.addEventListener("pointermove", e => { if (!b._p) return; e.stopPropagation(); const zk = scoped && me ? (me.w === "sn" ? .3 : .6) : 1, kk = .0062*sens*zk;   // 🎨 발사 단추를 누른 채 끌면 그쪽으로 조준해요
          look.dx += (e.clientX - b._p.x)*kk; look.dy += (e.clientY - b._p.y)*kk; b._p.x = e.clientX; b._p.y = e.clientY; });
        const up = e => { e.stopPropagation(); b._p = null; btn(k, false); if (k !== "aim" && k !== "cr" && k !== "tab" && k !== "bld") b.classList.remove("on"); }; b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); });
      if (el.gpick){ const gp = e => { e.stopPropagation(); }; el.gpick.addEventListener("pointerdown", gp); el.gpick.addEventListener("mousedown", gp); el.gpick.addEventListener("touchstart", gp, {passive: true});
        el.gpick.addEventListener("click", e => { e.stopPropagation(); const b = e.target.closest("[data-g]"); if (b) pickGun(b.dataset.g); }); }
      if (el.bar){ barV = ""; const bs = e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }; ["mousedown", "touchstart"].forEach(t => el.bar.addEventListener(t, bs, {passive: false})); el.bar.addEventListener("pointerdown", e => { bs(e); const b = e.target.closest("[data-k]"); if (b) bmSet(+b.dataset.k); }); }
      root.addEventListener("wheel", e => { if (!bm || state !== "play" || !me || !me.alive) return; e.preventDefault(); const n = performance.now(); if (n - (this._wt || 0) < 90) return; this._wt = n; bmNext(e.deltaY > 0 ? 1 : -1); }, {passive: false});
      if (el.tab) el.tab.addEventListener("pointerdown", e => { if (!touchUI) return; e.stopPropagation(); e.preventDefault(); showTab = false; tabMark(); });   // 📋 점수판을 누르면 닫혀요
      /* 📱 세로 화면 안내: 가로 꽉 찬 화면(안드로이드는 바로 돌려 줘요) · 세로로 할래요(이번만 숨김) */
      const rot = root.querySelector(".fp-rot"); if (rot){ try { if (sessionStorage.getItem("fp.rotNo")) rot.classList.add("off"); } catch(e) {}
        rot.querySelectorAll("[data-rot]").forEach(b => b.addEventListener("pointerdown", async e => { e.stopPropagation(); e.preventDefault();
          if (b.dataset.rot === "no"){ rot.classList.add("off"); try { sessionStorage.setItem("fp.rotNo", "1"); } catch(er) {} return; }
          const D = document.documentElement, fsq = D.requestFullscreen || D.webkitRequestFullscreen; let ok = false;
          try { if (fsq && !document.fullscreenElement) await fsq.call(D); if (screen.orientation && screen.orientation.lock){ await screen.orientation.lock("landscape"); ok = true; } } catch(er) {}
          if (!ok) toast("📱 휴대폰의 '화면 회전 잠금'을 끄고 가로로 돌려 주세요!"); })); }
      root.addEventListener("touchstart", e => e.preventDefault(), {passive: false}); root.addEventListener("contextmenu", e => e.preventDefault());
      this._plc = () => { locked = document.pointerLockElement === (G3.R && G3.R.domElement); }; document.addEventListener("pointerlockchange", this._plc);
      /* 🗺️ 맵: 혼자는 고른 맵 · 온라인 친구는 방장이 정한 시작 번호(seed)로 같은 맵 (seed를 맵 수로 나눈 나머지) */
      mapI = O.map != null ? (O.map | 0) % MAPS.length : O.seed ? O.seed % MAPS.length : 0; ZONES0 = MAPS[mapI].zones;
      buildMap(); buildWalk(); state = "menu";
      /* ⚡ (2026.12.10 렉 줄이기) 120Hz 태블릿(아이패드 등)은 1초에 120번 그려서 2배로 힘들었어요 → 게임은 1초에 60번 움직이니 그리기도 60번까지만.
         앱이 뒤로 가 있으면(화면이 꺼지거나 다른 앱) 그리지 않아요. */
      const loop = () => { if (NG.cur !== self) return; this._raf = requestAnimationFrame(loop);
        const now = performance.now(), dt = now - (this._lt || now); this._lt = now; this._acc = Math.min(50, (this._acc == null ? 16.7 : this._acc) + dt);
        if (this._acc < 15 || document.hidden) return; this._acc = Math.max(0, this._acc - 16.67);
        try { this.render(); } catch(e){ if (!this._errT || performance.now() - this._errT > 5000){ this._errT = performance.now(); console.error("[페인트 대작전]", e); } } };
      this._raf = requestAnimationFrame(loop);
      FPS3.load(() => { if (NG.cur !== self) return; const ld = root.querySelector(".fp-load");
        if (FPS3.st !== 2){ if (ld) ld.textContent = "😢 이 기기에서는 3D를 그릴 수 없어요 (크롬 최신 버전에서 열어 주세요)"; return; }
        G3.init(); if (ld) ld.remove(); if (party || O.go) start(); else menu(); }); },
    fit(){ G3.fit(); },
    step,
    render(){ if (!G3.ok) return; if (state !== "menu"){ applyLook(); G3.frame(); const hc = this._hc = (this._hc || 0) + 1; if (hc % 3 === 0) drawMini(); hudDraw(hc % 3 === 1); } else { if (!me) me = {x: 28, y: 4, z: 20, yaw: 0, pitch: 0, alive: false, respT: 180, w: "rf", look: FPG.def, team: 0, cr: false, mv: 0}; G3.frame(); } },
    down(x, y, id, e){ if (state !== "play" || !me) return; const t = e && e.pointerType === "touch"; if (t) setTouch(true);
      if (!t){ if (!locked && G3.R){ try { G3.R.domElement.requestPointerLock(); } catch(er) {} }
        if (e && e.button === 2){ if (bm) placeAct(); else scoped = !scoped && me.alive; return; } fireHold = true; return; }
      const Wd = window.innerWidth;
      if (x < Wd*.42 && !joy){ const rc = root.getBoundingClientRect(); joy = {id, ox: x, oy: y, x: 0, y: 0}; el.joy.style.display = "block"; el.joy.style.left = (x - rc.left) + "px"; el.joy.style.top = (y - rc.top) + "px"; el.joy.firstChild.style.transform = ""; }
      else if (!lookP) lookP = {id, x, y}; },
    move(x, y, id, e){ if (state !== "play" || !me) return; const zk = scoped ? (me.w === "sn" ? .3 : .6) : 1;
      if (locked && e && e.pointerType !== "touch"){ const mx_ = e.movementX || 0, my_ = e.movementY || 0; if (Math.abs(mx_) > 260 || Math.abs(my_) > 260) return;   // 크롬이 가끔 보내는 튀는 값
        look.dx += mx_*.0022*sens*zk; look.dy += my_*.0022*sens*zk; return; }
      if (joy && joy.id === id){ let dx = (x - joy.ox)/50, dy = (y - joy.oy)/50; const m = Math.hypot(dx, dy); if (m > 1){ dx /= m; dy /= m; } joy.x = dx; joy.y = dy; el.joy.firstChild.style.transform = `translate(${dx*37}px,${dy*37}px)`; }
      else if (lookP && lookP.id === id){ const k = .0062*sens*zk; look.dx += (x - lookP.x)*k; look.dy += (y - lookP.y)*k; lookP.x = x; lookP.y = y; } },
    up(x, y, id, e){ if (joy && joy.id === id){ joy = null; el.joy.style.display = "none"; } if (lookP && lookP.id === id) lookP = null; if (e && e.pointerType !== "touch") fireHold = false; },
    key(code, d, e){ if (code === "Escape") return false;
      const used = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "ShiftLeft", "ShiftRight", "KeyR", "KeyE", "Digit1", "Digit2", "KeyQ", "Enter", "KeyC", "ControlLeft", "Tab", "KeyG", "KeyF", "KeyB", "Digit3", "KeyV", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"];
      if (!used.includes(code)) return false; if (state === "menu"){ if (d && code === "Enter"){ const g = root && root.querySelector(".fp-menu"); if (g){ g.remove(); start(); } } return true; }
      if (d && touchUI && !(e && e.repeat)) setTouch(false);
      keys[code] = d; if (code === "Tab"){ showTab = d; return true; } if (!d || !me) return true;
      if (code === "KeyR") reload(me); else if (code === "KeyG" || code === "KeyF") throwBomb(me); else if (code === "KeyB") bmTog(); else if (bm && /^Digit\d$/.test(code)) bmSet(+code[5] || 10); else if (code === "Digit3") bmTog(); else if (code === "KeyE"){ if (bm) placeAct(); else scoped = !scoped && me.alive; } else if (code === "Digit1") setW(me.pri); else if (code === "Digit2") setW("sn"); else if (code === "KeyV" || code === "Digit4") setW(GUN[me.w].mel ? me.pri : melOf(me)); else if (code === "KeyQ") setW(me.w === "sn" ? me.pri : "sn");
      return true; },
    hud(){ return ""; },
    apply(d){ if (party !== "guest" || !d) return; if (d.s && d.s.A){ if (!A.length && G3.ok) start(); applySnap(d.s); } if (d.ev) applyEv(d.ev); },
    end(){ if (party !== "guest") return; if (state === "play") endGame(); finish(); },
    dropIdx(i){ const a = A[i]; if (a && !a.me) a.inT = -99999; },   // 🔌 연결이 끊긴 친구는 바로 🤖가 대신
    dbg: {G3, set map(v){ mapI = v; ZONES0 = MAPS[v].zones; HM = null; }, MAPS, start, step, botStep, get A(){ return A; }, get sc(){ return sc; }, get Z(){ return ZN; }, get ZW(){ return ZW; }, snap, set map2(v){ mapI = v; ZONES0 = MAPS[v].zones; }, get me(){ return me; }, keys, get state(){ return state; }, set lv(v){ lv = v; }, set goal(v){ goal = v; }, set mode(v){ mode = v; }, get tLeft(){ return tLeft; }, path, hAt, throwBomb, launch, physics, fire, damage, setLook, solid, get PJ(){ return PJ; }, set frame(v){ frame = v; }, get frame(){ return frame; }, get EDM(){ return EDM; }, get WHP(){ return WHP; }, get TRP(){ return TRP; }, get DROPS(){ return DROPS; }, get bm(){ return bm; }, get mineP(){ return mineP; }, set fh(v){ fireHold = v; }, zSpawn, zWaveStart, setB, get, B, bTarget, placeAct, bmSet, hostPlace, hostMine, zBoom, blockShot, BD, zXp, zPow, putIt, placeOK, get SPB(){ return SPB; }, get msgs(){ return msgs; }, set state(v){ state = v; }, dropAdd, bkStr, bkApply, ZT, get HM(){ return HM; }},   // 🧪 시험용
    destroy(){ cancelAnimationFrame(this._raf); try { document.removeEventListener("pointerlockchange", this._plc); document.exitPointerLock && document.exitPointerLock(); } catch(e) {} G3.destroy(); root = null; }
  };
  return self;
};

/* ======================= 🎯 시작 창 · 🛒 상점 ======================= */
const FPM = {
  lv: 1, goal: 150, gm: "dom", tab: "go", map: -1, ts: 4, fill: 1, tmp: {},
  /* 🏆 온라인 처치 순위: 지갑 fps = {k 처치, d 탈락, hk 친구 처치, hd 친구에게 탈락, g 판, w 승} */
  async rec(sid, r){ try { await Store.kidTx(sid, w => { const f = Object.assign({k: 0, d: 0, hk: 0, hd: 0, g: 0, w: 0}, w.fps || {});
      f.k += r.k; f.d += r.d; f.hk += r.hk; f.hd += r.hd; f.g++; f.w += r.win; f.t = Date.now(); w.fps = f; return w; }); } catch(e){ console.warn("fp rec", e); } },
  stat(sid){ return Object.assign({k: 0, d: 0, hk: 0, hd: 0, g: 0, w: 0}, (typeof walletOf === "function" && walletOf(sid).fps) || {}); },
  kd(f){ return f.k/Math.max(1, f.d); },
  rankRows(by){ const L = (typeof roster === "function" ? roster() : []).map(r => ({no: r.no, sid: sidOf(r.no), f: this.stat(sidOf(r.no))})).filter(x => x.f.g > 0);
    const val = x => by === "kd" ? this.kd(x.f) : by === "hk" ? x.f.hk : by === "w" ? x.f.w : x.f.k;
    return L.sort((a, b) => val(b) - val(a) || b.f.k - a.f.k || a.f.d - b.f.d); },
  /* ⭐ 홈 대표 게임 칸 (동물 프로야구 옆) */
  heroHTML(){ this.heroCss(); const R = this.rankRows("k").slice(0, 3), md = ["🥇", "🥈", "🥉"], f = this.stat(sidOf(ARC.me));
    const st = R.length ? `🏆 처치 순위 ${R.map((x, i) => `${md[i]} ${esc(who(x.no))} <b>${x.f.k}</b>`).join(" · ")}` : "🏆 온라인 방에서 친구들과 싸우면 처치 순위가 매겨져요!";
    return `<div class="fp-hero"><span class="bd">⭐ 우리반 대표 게임</span><span class="an">🎨🪖🎯</span>
      <h3>🎯 블록 페인트 대작전</h3><p>3D 동물 병사로 점령지전! 투구·갑옷·무기를 모아 꾸미고 · 친구들과 최대 6대6 온라인 팀전${f.g ? ` · 내 기록 처치 <b>${f.k}</b> · 탈락 <b>${f.d}</b>` : ""}</p>
      <div class="bt"><button class="lg" data-g="fp">🎯 출동!</button><button data-fph="rank">🏆 처치 순위</button><button data-fph="bag">🎒 내 장비</button><button data-fph="shop">🛒 상점</button></div>
      <div class="st">${st}</div></div>`; },
  heroCss(){ if ($("#fpHeroCss")) return; const c = document.createElement("style"); c.id = "fpHeroCss"; c.textContent = `.fp-hero{grid-column:1/-1;position:relative;overflow:hidden;border-radius:24px;padding:18px 22px;color:#fff;border:3px solid #ff6b6b;background:linear-gradient(135deg,#2b3a2a 0%,#3d4a2f 45%,#1f2f4a 100%);box-shadow:0 8px 24px rgba(0,0,0,.35)}
.fp-hero:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 14px,transparent 14px 28px)}.fp-hero>*{position:relative}
.fp-hero .bd{display:inline-block;background:#ff6b6b;color:#fff;font:15px "Jua";border-radius:10px;padding:3px 10px}.fp-hero h3{font:34px "Jua";margin:6px 0 2px;text-shadow:0 3px 0 #111}.fp-hero p{margin:0 0 10px;font-size:15px;color:#e9fac8;text-shadow:0 1px 2px #000}
.fp-hero .an{position:absolute;right:18px;top:12px;font-size:50px;letter-spacing:-4px;filter:drop-shadow(0 4px 4px rgba(0,0,0,.5))}.fp-hero .bt{display:flex;gap:8px;flex-wrap:wrap}
.fp-hero .bt button{border:0;border-radius:16px;padding:10px 16px;font:19px "Jua";cursor:pointer;color:#fff;background:rgba(0,0,0,.45);box-shadow:0 3px 0 rgba(0,0,0,.4)}.fp-hero .bt button.lg{background:linear-gradient(180deg,#ff8787,#e03131)}
.fp-hero .st{margin-top:8px;font:15px "Jua";color:#ffe8cc}@media (max-width:700px){.fp-hero .an{display:none}.fp-hero h3{font-size:26px}}`; document.head.appendChild(c); },
  /* 🔄 게임을 열 때 새 버전이 있으면 바로 바꿔요 (방에 들어가기 전에 · 친구와 맵·규칙이 어긋나지 않게) */
  fresh(){ const B = window.ARC_BUILD; if (!B || B.indexOf("{{") === 0 || (typeof PARTY !== "undefined" && PARTY.role)) return;
    fetch("arcade-version.json?_=" + Date.now(), {cache: "no-store"}).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.b || j.b === B || (typeof PARTY !== "undefined" && PARTY.role) || (window.ARC && ARC.busy)) return;
      toast("🔄 새 버전이 있어요! 잠깐만요, 최신으로 바꿔요"); setTimeout(() => { try { if (!PARTY.role && window.arcRefresh) arcRefresh(); } catch(e) {} }, 900); }).catch(() => {}); },
  open(tab){ this.load(); this.css(); this.tab = tab || "go"; const box = partyModal("fp"); this.render(); box.hidden = false; },
  teamOf(no, i){ return this.tmp[no] === 0 || this.tmp[no] === 1 ? this.tmp[no] : i % 2; },   // 방장이 옮긴 팀 · 아니면 번갈아
  /* 🔒 방 화면에 보인 팀 그대로 시작해요: 처음 들어온 친구는 사람이 적은 팀에 '고정'
     (예전엔 '몇 번째 자리냐(i % 2)'로 정해서, 누가 나가거나 연결이 늦어 순서가 밀리면 시작할 때 빨강·파랑이 뒤바뀌었어요) */
  teams(M){ const n = [0, 0]; M.forEach(no => { const t = this.tmp[no]; if (t === 0 || t === 1) n[t]++; });
    M.forEach((no, i) => { const t = this.tmp[no]; if (t === 0 || t === 1) return; const k = n[0] === n[1] ? i % 2 : n[0] < n[1] ? 0 : 1; this.tmp[no] = k; n[k]++; });
    return M.map(no => this.tmp[no]); },
  MAPS: [["base", "🪖 군사 기지"], ["desert", "🏜️ 사막 마을"], ["snow", "❄️ 설원 요새"], ["jungle", "🌴 정글 유적"], ["city", "🏙️ 블록 시가지"],
         ["factory", "🏭 공장 지대"], ["port", "⚓ 항구 컨테이너"], ["castle", "🏰 성채"], ["volcano", "🌋 화산 섬"], ["school", "🏫 학교 운동장"],
         ["space", "🛸 우주 기지"], ["canyon", "🏜️ 붉은 협곡"], ["river", "🌉 강 마을"], ["park", "🎡 놀이공원"], ["hills", "⛰️ 산골 마을"], ["downtown", "🌆 도심 빌딩가"], ["ruins", "🏚️ 폐허 도시"], ["apart", "🏢 아파트 단지"],
         ["mall", "🏬 백화점"], ["hotel", "🏨 호텔 거리"], ["parking", "🅿️ 주차 타워"], ["schoolhall", "🏫 3층 학교"], ["night", "🌃 밤의 고층가"], ["alley", "🏘️ 골목 마을"],
         ["xvill", "🎄 산타 마을"], ["xtoy", "🎁 산타의 장난감 공장"], ["xeve", "🌙 크리스마스 이브"]],
  /* 맵 고르는 목록: 12월에는 🎄 크리스마스 맵을 맨 위에 보여 줘요 (번호는 그대로) */
  mapOpts(){ const L = this.MAPS.map((m, i) => [i, m[1]]), X = L.filter(([i]) => this.MAPS[i][0][0] === "x"), O = L.filter(([i]) => this.MAPS[i][0][0] !== "x"); return [[-1, "🎲 랜덤"]].concat(new Date().getMonth() === 11 ? X.concat(O) : O.concat(X)); },
  pickMap(){ return this.map >= 0 ? this.map : Math.floor(Math.random()*this.MAPS.length); },
  load(){ try { const o = JSON.parse(localStorage.getItem("fp.opt") || "{}"); if (o.lv != null) this.lv = o.lv; if (o.goal) this.goal = o.goal;  if (o.mode) this.gm = o.mode; if (o.map != null) this.map = o.map; if (o.ts) this.ts = o.ts; if (o.fill != null) this.fill = o.fill; } catch(e) {} if (this.gm === "dom" && this.goal < 100) this.goal = 150; if (this.gm === "tdm" && this.goal > 100) this.goal = 20; if (this.gm === "zom" && (this.goal > 30 || this.goal < 3)) this.goal = 10; },
  mins(gm, g){ return Math.round(Math.min(15, Math.max(5, gm === "tdm" ? g/20*5 : g/150*5))); },   // ⏱ 제한 시간(분): 5분 ~ 15분
  save(){ try { localStorage.setItem("fp.opt", JSON.stringify({lv: this.lv, goal: this.goal, mode: this.gm, map: this.map, ts: this.ts, fill: this.fill})); } catch(e) {} },
  css(){ if ($("#fpmCss")) return; const s = document.createElement("style"); s.id = "fpmCss"; s.textContent = `
.fpm-tabs{display:flex;gap:6px;margin:4px 0 10px}.fpm-tabs button{flex:1;font:17px "Jua",sans-serif;padding:8px;border-radius:12px;border:2px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:inherit;cursor:pointer}.fpm-tabs button.on{border-color:#ffd43b;background:rgba(255,212,59,.18)}
.fpm-coin{text-align:right;font:16px "Jua",sans-serif;margin:-4px 0 6px}.fpm-sec{font:16px "Jua",sans-serif;margin:10px 0 6px}
.fpm-room{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 8px;padding:8px 12px;border-radius:12px;background:rgba(116,192,252,.16);border:2px solid #74c0fc;font:15px "Jua",sans-serif}.fpm-room .arc-btn{padding:6px 14px}
.fpm-bag{margin:6px 0;padding:6px 10px;border-radius:12px;background:rgba(255,255,255,.05)}.fpm-bag h4{margin:2px 0 6px;font:15px "Jua",sans-serif}.fpm-bag h4 small{opacity:.8;margin-left:6px}
.fpm-chips{display:flex;flex-wrap:wrap;gap:5px}.fpm-chips button{font:13px "Jua",sans-serif;padding:4px 9px;border-radius:10px;border:2px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:inherit;cursor:pointer}.fpm-chips button.on{border-color:#69db7c;background:rgba(105,219,124,.2)}
.fpm-rk{width:100%;border-collapse:collapse;font:15px "Jua",sans-serif}.fpm-rk th{font-size:13px;opacity:.75;padding:4px;border-bottom:1px solid rgba(255,255,255,.2)}.fpm-rk td{padding:5px 4px;text-align:center;border-bottom:1px solid rgba(255,255,255,.07)}.fpm-rk td.nm{text-align:left}.fpm-rk tr.me td{color:#ffd43b;background:rgba(255,212,59,.08)}
.fpm-sel{font:15px "Jua",sans-serif;padding:6px 10px;border-radius:10px;border:2px solid rgba(255,255,255,.25);background:#1d2533;color:#fff;min-width:180px}
.fpm-grow{margin:6px 0;padding:8px 12px;border-radius:12px;background:rgba(255,212,59,.1);border:2px solid rgba(255,212,59,.4);font:14px "Jua",sans-serif}.fpm-grow .xb{height:8px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;margin:4px 0}.fpm-grow .xb i{display:block;height:100%;background:linear-gradient(90deg,#ffd43b,#ff922b)}.fpm-grow table{width:100%;font:13px "Gowun Dodum",sans-serif;border-collapse:collapse}.fpm-grow td{padding:1px 4px}.fpm-grow td.v{text-align:right;font-weight:700}
.fpm-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px}
.fpm-it{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:12px;border:2px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05);color:inherit;cursor:pointer;font:13px "Gowun Dodum",sans-serif;text-align:center}
.fpm-it .ic{font-size:28px;line-height:1.1}.fpm-it b{font:14px "Jua",sans-serif}.fpm-it small{opacity:.8;font-size:11px}.fpm-it.on{border-color:#ffd43b;background:rgba(255,212,59,.16)}.fpm-it .pr{color:#ffd43b;font:13px "Jua",sans-serif}
.fpm-top{display:flex;gap:10px;align-items:stretch;margin-bottom:8px}.fpm-pv3{width:170px;height:210px;flex:none;border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#4f6f96,#1d2533);display:grid;place-items:center;font-size:13px}
.fpm-pv3 canvas{width:170px!important;height:210px!important;display:block}.fpm-me{flex:1;font:14px "Jua",sans-serif;line-height:1.6;min-width:0}.fpm-me .fpm-coin{text-align:left;margin:0 0 4px;font-size:16px}
.fpm-cats{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0 8px}.fpm-cats button{font:14px "Jua",sans-serif;padding:5px 10px;border-radius:10px;border:2px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:inherit;cursor:pointer}.fpm-cats button.on{border-color:#ffd43b;background:rgba(255,212,59,.18)}`; document.head.appendChild(s); },
  /* 🧍 3D 미리보기 (상점) — 빙글빙글 돌아요 */
  pv: null,
  preview(look){ const box = $("#fpmPv"); if (!box) return; this.pvL = look;
    if (FPS3.st !== 2){ FPS3.load(() => { if (this.tab !== "go") this.preview(this.pvL); }); if (FPS3.st === -1) box.innerHTML = "<span>3D를 그릴 수 없는 기기예요</span>"; return; }
    const T = FPS3.T; if (!this.pv){ const R = new T.WebGLRenderer({antialias: true, alpha: true}); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(170, 210, false); R.outputColorSpace = T.SRGBColorSpace;
      const S = new T.Scene(); S.add(new T.HemisphereLight(0xdfefff, 0x4a3a2a, 1.3)); const l = new T.DirectionalLight(0xfff1d6, 1.6); l.position.set(2, 4, 3); S.add(l);
      const cam = new T.PerspectiveCamera(32, 170/210, .1, 50); cam.position.set(0, 1.3, 5.2); cam.lookAt(0, 1.08, 0); this.pv = {R, S, cam, ch: null, k: ""}; }
    const P = this.pv; box.innerHTML = ""; box.appendChild(P.R.domElement); this.pvLook(look);
    if (!P.loop){ const loop = () => { const md = $("#mdWb"); if (this.tab === "go" || !md || md.hidden || !document.body.contains(P.R.domElement)){ P.loop = 0; return; } P.loop = requestAnimationFrame(loop); P.t = (P.t || 0) + 1; if (P.ch){ P.ch.g.rotation.y += .012; if (P.ch.fx) P.ch.fx.tick(P.t); } P.R.render(P.S, P.cam); }; P.loop = requestAnimationFrame(loop); } },
  pvLook(look){ const P = this.pv; if (!P) return; if (this.cat === "mel" && this.tab === "shop") look = Object.assign({}, look, {showMel: 1}); const k = FPG.lk(look) + (look.showMel ? "+m" : ""); if (P.k === k) return; P.k = k; const ry = P.ch ? P.ch.g.rotation.y : .5;
    if (P.ch){ P.S.remove(P.ch.g); P.ch.g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
    P.ch = FPC.build(FPS3.T, look, 0, 3); P.ch.g.rotation.y = ry; P.ch.armL.rotation.x = -1.2; P.S.add(P.ch.g); },
  /* 🔁 다시 하기 전에: 다음 판 맵 · 방식(점령지전/데스매치/좀비) · 목표(몇 점 · 몇 킬 · 몇 파도)를 판 끝 화면에서 바로 정해요 (2026.12.10)
     혼자 하기와 온라인 방장만 바꿀 수 있어요 · 친구 기기는 방장이 정한 대로 같은 맵·규칙으로 시작해요 */
  goalsOf(gm){ return gm === "zom" ? [10, 20, 30, 50, 100] : gm === "dom" ? [100, 150, 200, 300, 500] : [5, 10, 20, 30, 50, 100]; },
  goalTxt(gm, g){ return gm === "zom" ? `${g} 파도` : gm === "dom" ? `${g}점` : `${g}킬`; },
  againPanel(party){ const box = $("#ngOver"), nb = box && box.querySelector(".ng-box"), row = nb && nb.querySelector(".arc-row"); if (!row) return;
    this.load(); this.css(); let el = nb.querySelector(".fpa"); if (!el){ el = document.createElement("div"); el.className = "fpa"; row.parentNode.insertBefore(el, row); }
    if (!$("#fpaCss")){ const c = document.createElement("style"); c.id = "fpaCss"; c.textContent = `.fpa{margin:8px 0 4px;padding:8px 10px;border-radius:14px;background:rgba(255,212,59,.1);border:2px solid rgba(255,212,59,.45);text-align:left;font:14px "Jua",sans-serif}
.fpa h4{margin:0 0 6px;font:16px "Jua",sans-serif}.fpa .r{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:4px 0}.fpa .r>span{min-width:62px}.fpa .arc-seg{margin:0}.fpa .arc-seg button{padding:4px 9px;font-size:13px}.fpa select{font:14px "Jua",sans-serif;padding:4px 8px;border-radius:10px;border:2px solid rgba(0,0,0,.2);min-width:150px}`; document.head.appendChild(c); }
    if (party === "guest"){ el.innerHTML = `<h4>🔁 다음 판</h4><div>👑 방장이 다음 판의 맵 · 방식 · 목표를 정하고 시작해요</div>`; return; }
    const seg = (id, L, v) => `<div class="arc-seg" id="${id}">${L.map(([val, t]) => `<button data-v="${val}" class="${val == v ? "on" : ""}">${t}</button>`).join("")}</div>`, zom = this.gm === "zom";
    if (!this.goalsOf(this.gm).includes(this.goal)) this.goal = this.gm === "dom" ? 150 : zom ? 20 : 20;
    el.innerHTML = `<h4>🔁 다음 판 정하기 <small style="opacity:.75">${party ? "친구들도 같은 맵·규칙으로 시작해요" : "고르고 다시 하기를 눌러요"}</small></h4>
      <div class="r"><span>🗺️ 맵</span><select id="fpaP">${this.mapOpts().map(([v, t]) => `<option value="${v}"${v == this.map ? " selected" : ""}>${t}</option>`).join("")}</select></div>
      <div class="r"><span>🎮 방식</span>${seg("fpaM", [["dom", "🏳️ 점령지전"], ["tdm", "⚔️ 데스매치"], ["zom", "🧟 좀비 막기"]], this.gm)}</div>
      <div class="r"><span>🏁 ${this.gm === "tdm" ? "몇 킬까지" : zom ? "몇 파도" : "몇 점까지"}</span>${seg("fpaG", this.goalsOf(this.gm).map(g => [g, this.goalTxt(this.gm, g)]), this.goal)}${zom ? "" : `<small style="opacity:.75">⏱ ${this.mins(this.gm, this.goal)}분</small>`}</div>`;
    const stop = e => e.stopPropagation(); el.onclick = stop; el.onpointerdown = stop;
    $("#fpaP").onchange = e => { this.map = +e.target.value; this.save(); };
    $("#fpaM").onclick = e => { const b = e.target.closest("button"); if (!b) return; this.gm = b.dataset.v; this.goal = this.gm === "dom" ? 150 : this.gm === "zom" ? 20 : 20; this.save(); this.againPanel(party); };
    $("#fpaG").onclick = e => { const b = e.target.closest("button"); if (!b) return; this.goal = +b.dataset.v; this.save(); this.againPanel(party); }; },
  menu(){ this.load(); this.css(); this.tab = "go"; const box = partyModal("fp"); this.render(); box.hidden = false; },
  render(){ const body = $("#wbBody"), sid = sidOf(ARC.me);
    const seg = (id, L, v) => `<div class="arc-seg" id="${id}">${L.map(([val, t]) => `<button data-v="${val}" class="${val == v ? "on" : ""}">${t}</button>`).join("")}</div>`;
    const tabs = `<div class="fpm-tabs"><button data-t="go" class="${this.tab === "go" ? "on" : ""}">🎯 출동</button><button data-t="bag" class="${this.tab === "bag" ? "on" : ""}">🎒 내 장비</button><button data-t="shop" class="${this.tab === "shop" ? "on" : ""}">🛒 상점</button><button data-t="rank" class="${this.tab === "rank" ? "on" : ""}">🏆 순위</button></div>`
      + (this.inRoom() && this.tab !== "go" ? `<div class="fpm-room">🌐 지금 온라인 방에 있어요! 바꾼 모습 그대로 출전해요 <button class="arc-btn p" id="fpBack">▶ 방으로 돌아가기</button></div>` : "");
    if (this.tab === "go"){
      const zom = this.gm === "zom", goals = this.goalsOf(this.gm).map(g => [g, this.goalTxt(this.gm, g)]);
      body.innerHTML = tabs + (zom ? `<p class="arc-small">🧟 <b>좀비 막기</b>: 친구들과 모두 한 팀! 파랑 기지 쪽에서 좀비 떼가 몰려와요. 우리 기지의 🎁 <b>보급 상자</b>를 지키며 파도를 모두 막으면 승리!<br>⛏️ <b>B(📱 🧱 짓기)</b>로 블록을 캐서 🧱 벽 · 🪟 창문 · ❄️ 얼음판 · 🎨 <b>포탑</b> 등 10가지를 지어요 · ⭐ 잡고 캐고 지을수록 <b>레벨 업</b>해서 강해져요!<br> 🛢️ 빨간 드럼통을 쏘면 펑! · 🪂 보급 상자도 떨어져요<br>💥 폭탄 · 🤢 침 · 🦘 점프 · ⛏️ 굴착 좀비 · 5번째마다 👑 대장 · 10번째마다 🐲 좀비 왕!</p>` : "") + `<p class="arc-small"${zom ? ' style="display:none"' : ""}>🔴 빨강 팀과 🔵 파랑 팀이 <b>페인트 블래스터</b>로 대결! 🪜 사다리로 높은 곳에 오르고, 바닥의 🎁 아이템(💚📦👟🫧)을 밟아 써요. 🧎 앉으면 덜 맞아요.</p>
        <div class="wb-row"><span>🗺️ 맵 <small style="opacity:.7">${this.MAPS.length}곳</small></span><select id="fpP" class="fpm-sel">${this.mapOpts().map(([v, t]) => `<option value="${v}"${v == this.map ? " selected" : ""}>${t}</option>`).join("")}</select></div>
        <div class="wb-row"><span>🎮 방식</span>${seg("fpM", [["dom", "🏳️ 점령지전"], ["tdm", "⚔️ 데스매치"], ["zom", "🧟 좀비 막기"]], this.gm)}</div>
        <div class="wb-row"><span>🏁 목표 <small style="opacity:.7">${zom ? "🌊 파도를 모두 막으면 승리" : `⏱ ${this.mins(this.gm, this.goal)}분`}</small></span>${seg("fpG", goals, this.goal)}</div>
        <div class="wb-row"><span>👥 ${zom ? "우리 편 인원" : "팀 인원"}</span>${seg("fpT", [1, 2, 3, 4, 5, 6].map(n => [n, zom ? `${n}명` : `${n}대${n}`]), this.ts)}</div>
        <div class="wb-row"><span>🤖 빈자리 <small style="opacity:.7">(온라인)</small></span>${seg("fpF", [[1, "🤖 컴퓨터로 채우기"], [0, "🙋 사람끼리만"]], this.fill)}</div>
        <div class="wb-row"><span>${zom ? "🧟 좀비 세기" : "🤖 컴퓨터 실력"}</span>${seg("fpL", [[0, "쉬움"], [1, "보통"], [2, "어려움"]], this.lv)}</div>
        <div class="wb-row"><span>🖱️ 돌리는 감도</span>${seg("fpS", [[.6, "느리게"], [1, "보통"], [1.5, "빠르게"], [2.2, "아주 빠르게"]], (() => { try { return +localStorage.getItem("fp.sens") || 1; } catch(e){ return 1; } })())}</div>
        <p class="arc-small">💻 WASD 이동 · 클릭 후 마우스 조준 · 클릭 발사 · 오른쪽 클릭 조준 · Space 점프 · C 앉기 · R 재장전 · 1·2 무기 · Tab 점수판 &nbsp; 📱 왼쪽 엄지 이동 · 오른쪽 끌어 보기</p>
        <div class="wb-sec"><h3>🎯 혼자 하기 <small>${this.ts > 1 ? `나 + 🤖 ${this.ts - 1}명` : "나 혼자"} vs ${zom ? "🧟 좀비 떼" : `🤖 ${this.ts}명`}</small></h3><button class="arc-btn p" id="fpGo">▶ 출동!</button></div>
        <div class="wb-sec"><h3>🌐 온라인 방 <small>각자 기기로 최대 12명 · ${zom ? `모두 한 팀으로 좀비 막기 · 우리 편 ${this.ts}명` : `방장이 팀을 나눠요 · ${this.ts}대${this.ts}`}${this.fill ? " · 빈자리는 🤖" : " · 사람끼리만"}</small></h3><div id="wbRooms"></div></div>`;
      PARTY.renderRooms();
      const on = (id, f) => { $("#" + id).onclick = e => { const b = e.target.closest("button"); if (!b) return; f(b.dataset.v); this.save(); this.render(); }; };
      on("fpM", v => { this.gm = v; this.goal = v === "dom" ? 150 : v === "zom" ? 20 : 20; }); on("fpS", v => { try { localStorage.setItem("fp.sens", v); } catch(e) {} }); on("fpG", v => { this.goal = +v; }); on("fpL", v => { this.lv = +v; }); on("fpT", v => { this.ts = +v; }); on("fpF", v => { this.fill = +v; });
      $("#fpP").onchange = e => { this.map = +e.target.value; this.save(); };
      $("#fpGo").onclick = () => { $("#mdWb").hidden = true; PARTY.leave(); ARC.enter(); ARC.prep(); getAC(); NG.play("fp", [sid], {lv: this.lv, mode: this.goal, gm: this.gm, go: 1, map: this.pickMap(), ts: this.ts, fill: 1}); };
    } else if (this.tab === "rank"){
      /* 🏆 우리반 온라인 처치 순위 (온라인 판만 세요 · 혼자 컴퓨터와 한 판은 빼요) */
      const by = this.rby || "k", R = this.rankRows(by), meNo = ARC.me, md = ["🥇", "🥈", "🥉"];
      const kdT = f => (Math.round(this.kd(f)*100)/100).toFixed(2);
      body.innerHTML = tabs + `<p class="arc-small">🌐 친구들과 <b>온라인 방</b>에서 한 판만 세요. 처치 = 탈락시킨 수(컴퓨터 포함) · 친구 처치 = 친구를 탈락시킨 수 · K/D = 처치 ÷ 탈락</p>
        <div class="fpm-cats">${[["k", "🎨 처치"], ["kd", "⚖️ K/D"], ["hk", "🧑‍🤝‍🧑 친구 처치"], ["w", "🏆 승리"]].map(([k, t]) => `<button data-by="${k}" class="${k === by ? "on" : ""}">${t} 순</button>`).join("")}</div>
        ${R.length ? `<table class="fpm-rk"><tr><th>순위</th><th>이름</th><th>처치</th><th>탈락</th><th>K/D</th><th>친구 처치</th><th>판</th><th>승</th></tr>${R.map((x, i) => `<tr class="${x.no === meNo ? "me" : ""}"><td>${md[i] || i + 1}</td><td class="nm">${esc(who(x.no))}</td><td><b>${x.f.k}</b></td><td>${x.f.d}</td><td>${kdT(x.f)}</td><td>${x.f.hk}</td><td>${x.f.g}</td><td>${x.f.w}</td></tr>`).join("")}</table>`
          : `<p class="arc-empty" style="text-align:center;padding:18px">아직 기록이 없어요. 🌐 온라인 방에서 친구들과 한 판 해 봐요!</p>`}
        ${isT(ARC.me) ? `<div class="arc-row" style="margin-top:8px"><button class="arc-btn" id="fpRkReset">🧹 순위 처음부터 (선생님)</button></div>` : ""}`;
      body.querySelectorAll("[data-by]").forEach(b => b.onclick = () => { this.rby = b.dataset.by; this.render(); });
      const rs = $("#fpRkReset"); if (rs) rs.onclick = async () => { if (!confirm("모든 아이의 블록 페인트 대작전 처치 순위를 0으로 돌릴까요?")) return;
        for (const x of this.rankRows("k")) { try { await Store.kidTx(x.sid, w => { delete w.fps; return w; }); } catch(e) {} } toast("🧹 순위를 처음부터 시작해요"); this.render(); };
    } else if (this.tab === "bag"){
      /* 🎒 내 장비: 지금 입은 것 + 내가 가진 것 (눌러서 바로 갈아입기) */
      const eq = FPG.eq(sid), own = c => FPG[FPG.cats[c]].filter(it => FPG.owns(sid, c, it.k));
      const nOwn = FPG.ORD.reduce((n, c) => n + own(c).filter(it => it.c).length, 0);
      body.innerHTML = tabs + `<div class="fpm-top"><div class="fpm-pv3" id="fpmPv"><span>🧱 병사를 불러오는 중…</span></div><div class="fpm-me"><div class="fpm-coin">🎒 ${esc(who(noOf_(sid)))}의 장비</div>
          <div>🛍️ 산 아이템 <b>${nOwn}</b>개 · 🪙 코인 <b>${(walletOf(sid).coins || 0).toLocaleString()}</b></div>
          <small style="opacity:.8">한 번 입은 장비는 바꾸기 전까지 계속 입고 있어요. 아래에서 누르면 바로 갈아입어요!</small></div></div>
        ${FPM.growCard(sid, eq.ani)}
        ${FPG.ORD.map(c => { const cur = FPG.item(c, eq[c]); return `<div class="fpm-bag"><h4>${FPG.catN[c]} <small>지금: ${cur ? cur.e + " " + cur.n : "-"}</small></h4><div class="fpm-chips">${own(c).map(it =>
          `<button data-c="${c}" data-k="${it.k}" class="${eq[c] === it.k ? "on" : ""}">${it.e} ${it.n}</button>`).join("")}</div></div>`; }).join("")}`;
      body.querySelectorAll(".fpm-chips button").forEach(b => { const c = b.dataset.c, k = b.dataset.k;
        /* 🖱️ 마우스일 때만 '올려 보기' 미리보기 (태블릿은 누르면 바로 갈아입어요 — 예전엔 손가락 누름이 '올려 보기'로 먼저 잡혀서 한 번 더 눌러야 하는 기기가 있었어요) */
        b.onpointerenter = e => { if (e.pointerType === "mouse") this.pvLook(Object.assign({}, eq, {[c]: k}, c === "mel" ? {showMel: 1} : {})); }; b.onpointerleave = e => { if (e.pointerType === "mouse") this.pvLook(eq); };
        b.onclick = async () => { if (this.busy) return; if (eq[c] === k) return toast("✅ 이미 입고 있어요");
          const it = FPG.item(c, k); this.busy = 1;
          try { await FPG.wear(sid, c, k); toast(`✅ ${it ? it.e + " " + it.n : ""}(으)로 바꿨어요!`); try { tone(700, 1100, .06, "triangle", .06); } catch(er) {} } catch(e){ toast("⚠️ " + (e.message || "바꿀 수 없어요")); }
          this.busy = 0; this.render(); }; });
      this.preview(eq);
    } else {
      const coins = (walletOf(sid).coins || 0), eq = FPG.eq(sid), cat = this.cat || "gun", L = FPG[FPG.cats[cat]];
      const cats = Object.keys(FPG.cats).map(c => `<button data-cat="${c}" class="${c === cat ? "on" : ""}">${FPG.catN[c]}</button>`).join("");
      body.innerHTML = tabs + `<div class="fpm-top"><div class="fpm-pv3" id="fpmPv"><span>🧱 병사를 불러오는 중…</span></div><div class="fpm-me"><div class="fpm-coin">${FPG.free(sid) ? "🧑‍🏫 선생님은 모든 아이템 무료!" : `🪙 내 코인 <b>${coins.toLocaleString()}</b>`}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 10px">${FPG.ORD.map(c => { const it = FPG.item(c, eq[c]); return it ? `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${FPG.catN[c].split(" ")[0]} ${it.e} ${it.n}</div>` : ""; }).join("")}</div>
          <small style="opacity:.75">친구 화면에도 이 모습 그대로! 팀 띠·▼ 표시는 늘 우리 팀 색이에요</small></div></div>
        <div class="fpm-cats">${cats}</div>
        <div class="fpm-g">${L.map(it => { const own = FPG.owns(sid, cat, it.k), on = eq[cat] === it.k;
          return `<button class="fpm-it${on ? " on" : ""}" data-k="${it.k}"><span class="ic">${it.e}</span><b>${it.n}</b>${cat === "ani" ? `<small>${FPG.trait(it.k).e} ${FPG.trait(it.k).n}${own ? ` · Lv ${FPG.lvOf(sid, it.k)}` : ""}</small>` : it.t ? `<small>${it.t}</small>` : ""}<span class="pr">${on ? "✅ 쓰는 중" : own && it.c && FPG.free(sid) ? "🧑‍🏫 바로 입기" : own ? "입기" : `🪙 ${it.c.toLocaleString()}`}</span></button>`; }).join("")}</div>`;
      body.querySelectorAll(".fpm-cats button").forEach(b => b.onclick = () => { this.cat = b.dataset.cat; this.render(); });
      body.querySelectorAll(".fpm-it").forEach(b => { const k = b.dataset.k, it = FPG.item(cat, k);
        b.onpointerenter = e => { if (e.pointerType === "mouse") this.pvLook(Object.assign({}, eq, {[cat]: k})); };   // 마우스를 올리면 미리 입어 봐요 (태블릿은 누르면 바로)
        b.onpointerleave = e => { if (e.pointerType === "mouse") this.pvLook(eq); };
        b.onclick = async () => { if (this.busy) return; this.busy = 1; try { if (FPG.owns(sid, cat, k)){ if (eq[cat] !== k){ await FPG.wear(sid, cat, k); toast(`✅ ${it.e} ${it.n}(으)로 바꿨어요!`); } } else { if (!confirm(`${it.e} ${it.n}을(를) 🪙 ${it.c.toLocaleString()} 코인에 살까요?`)){ this.busy = 0; return; } await FPG.buy(sid, cat, k); toast(`🎉 ${it.e} ${it.n}! 바로 입었어요`); try { SFX.gold(); } catch(e) {} } }
          catch(e){ toast("⚠️ " + (e.message || "살 수 없어요")); } this.busy = 0; this.render(); }; });
      this.preview(eq);
    }
    body.querySelectorAll(".fpm-tabs button").forEach(b => b.onclick = () => { this.tab = b.dataset.t; this.render(); });
    const bk = $("#fpBack"); if (bk) bk.onclick = () => { this.tab = "go"; this.render(); }; },
  inRoom(){ return typeof PARTY !== "undefined" && !!PARTY.role && PARTY.gid === "fp"; },
  /* 📈 동물 키우기 카드: 특성 · 레벨 · 경험치 · 능력(기본 대비 %) */
  growCard(sid, ani){ const an = FPG.item("ani", ani) || FPG.ANI[0], tr = FPG.trait(ani), lv = FPG.lvOf(sid, ani), xp = FPG.xpOf(sid, ani), a = FPG.LVXP[lv - 1], b = FPG.LVXP[lv], st = FPG.stats(ani, lv);
    const pct = (v, inv) => { const p = Math.round(((inv ? 1/v : v) - 1)*100); return p === 0 ? "기본" : (p > 0 ? "+" : "") + p + "%"; };
    const R = [["🏃 이동 속도", pct(st.spd)], ["🎯 정확도 (덜 퍼짐)", pct(st.sp, 1)], ["🪨 반동 줄이기", pct(st.kick, 1)], ["🔄 재장전 빠르기", pct(st.rl, 1)], ["🦘 점프", pct(st.jmp)]];
    return `<div class="fpm-grow"><div>${an.e} <b>${an.n}</b> · ${tr.e} ${tr.n} · <b>Lv ${lv}</b>${b == null ? " (최고!)" : ""}</div><small style="opacity:.85">${tr.d}</small>
      <div class="xb"><i style="width:${b == null ? 100 : Math.round((xp - a)/(b - a)*100)}%"></i></div><small style="opacity:.8">경험치 ${xp}${b != null ? ` / ${b}` : ""} · 이 동물로 싸울수록 자라요</small>
      <table>${R.map(([n, v]) => `<tr><td>${n}</td><td class="v">${v}</td></tr>`).join("")}</table>
      <small style="opacity:.75">⚖️ 동물·레벨 차이는 아주 조금이에요. 승부는 조준·움직임·팀워크가 정해요!</small></div>`; },
};
(function(){
  const play = ARC.play;
  ARC.play = function(gid){ if (gid !== "fp") return play.call(this, gid); if (!LOBBY.canPlay(gid)) return; getAC(); this.game = gid; this.lastRank = gid; FPM.menu(); FPM.fresh(); };
  /* 🔁 혼자 하기 '다시 하기': 판 끝 화면에서 고른 맵·방식·목표로 (온라인은 PARTY.again → PARTY.start가 FPM 설정을 써요) */
  const ag0 = NG.again;
  NG.again = function(){ if (this.gid === "fp" && !(this.opt || {}).party){ FPM.save(); return this.play("fp", this.sids, Object.assign({}, this.opt, {mode: FPM.goal, gm: FPM.gm, map: FPM.pickMap(), go: 1})); } return ag0.apply(this, arguments); };
  /* 🔁 홈에 오면: 튕기거나 나갔던 페인트 대작전 판이 아직 하는 중이면 '다시 들어가기' 띠 (2026.12.10) */
  FPM.rejoinPill = async function(){ const old = $("#fpBack2"); if (old) old.remove();
    if (PARTY.role || !$("#ng").hidden) return; const r0 = PARTY.rjGet(); if (!r0 || r0.g !== "fp") return;
    const r = await PARTY.rjCheck(); if (!r || PARTY.role || !$("#ng").hidden || $("#scrHome").hidden) return;
    const el = document.createElement("button"); el.id = "fpBack2"; el.className = "rd-back";
    el.innerHTML = `<span>🔁</span><b>🎯 페인트 대작전으로 다시 들어가기</b><small>${esc(who(r.host))}의 방 · 아직 하는 중 · 우리 팀 그대로!</small>`;
    el.onclick = () => { el.remove(); ARC.play("fp"); setTimeout(() => { if (!PARTY.role){ PARTY.rjBack = true; PARTY.join(r.pid, r.host); } }, 50); };
    document.body.appendChild(el); setTimeout(() => el.remove(), 120000); };
  const home0 = ARC.home;
  ARC.home = function(){ const r = home0.apply(this, arguments); setTimeout(() => FPM.rejoinPill(), 700); return r; };
  PARTY.CFG.fp = {max: 12, bots: 0, min: 2, relay: 1, rejoin: 1, late: 1};   // 🔁 나갔다가 다시 들어오기 · 🚪 판 도중에 온 친구는 다음 판부터 (2026.12.10)   // 👥 최대 12명 (6대6)   // 🌉 학교 와이파이에서 기기끼리 못 이으면 Firebase 다리로
  const start = PARTY.start;
  PARTY.start = function(again){
    if (this.gid !== "fp") return start.call(this, again);
    if (this.role !== "host") return;
    const live = this.connected().map(p => p.no);
    this.members = [ARC.me].concat(this.members.filter(no => no !== ARC.me && live.includes(no))).slice(0, this.MAX);
    const M = this.members; if (M.length < 2){ toast("친구가 1명 이상 들어와야 시작할 수 있어요 (혼자면 ▶ 출동!)"); this.renderRooms(); return; }
    this.started = true; Store.fs.updateDoc(this.ref(this.pid), {st: "play", n: M.length}).catch(() => {});
    const tm = FPM.teams(M);
    const K = FPM.MAPS.length, seed = (((Math.floor(Math.random()*1e6) + 1)*2 + (FPM.fill ? 0 : 1))*7 + FPM.ts)*K + FPM.pickMap(), sids = M.map(sidOf), remote = {};   // 🗺️ 맵 번호 = seed를 맵 수로 나눈 나머지 (친구 기기도 같은 맵)
    M.forEach((no, i) => { if (i){ const P = this.peers.get(no); if (P){ P.idx = i; P.inN = 0; P.last = {}; remote[i] = no; this.send(P, {t: "start", g: "fp", sids, idx: i, seed, lv: FPM.lv, mode: FPM.goal, gm: FPM.gm, bl: {tm, v: FP_NET}}); } } });
    this.startMsg = {t: "start", g: "fp", sids, seed, lv: FPM.lv, mode: FPM.goal, gm: FPM.gm, bl: {tm, v: FP_NET}};   // 🔁 연결이 다리로 바뀐 친구도 같은 판·같은 팀으로
    this.seq = 0; this.lastGv = -1;
    const md = $("#mdWb"); if (md) md.hidden = true;
    if (!again){ ARC.game = "fp"; ARC.enter(); ARC.prep(); }
    getAC(); NG.play("fp", sids, {party: "host", local: [0], remote, seed, lv: FPM.lv, mode: FPM.goal, gm: FPM.gm, map: seed % FPM.MAPS.length, ts: FPM.ts, fill: FPM.fill, tm});
  };
  /* 👑 방장 방 화면: 🔴 빨강 · 🔵 파랑 두 줄로 보여 주고, 친구를 눌러 팀을 바꾸고 팀 인원·빈자리를 그 자리에서 고쳐요 */
  const rr = PARTY.renderRooms;
  PARTY.renderRooms = function(){ rr.call(this); if (this.gid !== "fp" || this.role !== "host") return;
    const box = $("#wbRooms"), sl = box && box.querySelector(".wb-slots"); if (!sl) return;
    const M = this.members, pend = [...this.peers.values()].filter(q => !q.spec && !q.open && !M.includes(q.no)).map(q => q.no);
    const face = no => `<span class="avf">${avHTMLof(sidOf(no), {still: true, face: true})}</span>`, T = [[], []], TT = FPM.teams(M); M.forEach((no, i) => T[TT[i]].push(no));
    const ZM = FPM.gm === "zom"; if (ZM){ T[0] = M.slice(); T[1] = []; }   // 🧟 좀비 막기: 모두 한 팀
    const N = Math.max(FPM.ts, T[0].length, T[1].length);
    const col = t => ZM && t ? `<div class="fpr-col t1" style="background:rgba(105,219,124,.1);border-color:rgba(105,219,124,.55)"><h4>🧟 좀비 떼 <small>파도마다 몰려와요</small></h4><div class="fpr-p bot"><span class="f">🧟</span><b>물감 좀비 · 🏃 · 🛡️ · 👑</b></div></div>` : `<div class="fpr-col t${t}"><h4>${ZM ? "🛡️ 우리 편 (모두 한 팀)" : t ? "🔵 파랑 팀" : "🔴 빨강 팀"} <small>${T[t].length}명${FPM.fill && N > T[t].length ? ` + 🤖 ${N - T[t].length}` : ""}</small></h4>${T[t].map(no =>
      `<button class="fpr-p" data-no="${no}">${face(no)}<b>${no === ARC.me ? "👑 " : ""}${esc(who(no))}</b>${ZM ? "" : `<i>${t ? "🔴로 ◀" : "▶ 🔵로"}</i>`}${no !== ARC.me ? `<span class="fpr-k" data-kick="${no}" title="방에서 내보내기">✕</span>` : ""}</button>`).join("")}${FPM.fill ? Array.from({length: N - T[t].length}, () => `<div class="fpr-p bot"><span class="f">🤖</span><b>컴퓨터</b></div>`).join("") : ""}</div>`;
    sl.outerHTML = `<div class="fpr"><div class="fpr-ctl"><span>👥 팀 인원</span><button class="arc-btn" data-ts="-1">−</button><b>${ZM ? `${FPM.ts}명` : `${FPM.ts}대${FPM.ts}`}</b><button class="arc-btn" data-ts="1">+</button>
        <span style="margin-left:10px">🤖 빈자리</span><div class="arc-seg" id="fprF"><button data-v="1" class="${FPM.fill ? "on" : ""}">컴퓨터로 채우기</button><button data-v="0" class="${FPM.fill ? "" : "on"}">사람끼리만</button></div>
        <button class="arc-btn" id="fprMix">🔀 골고루 나누기</button></div>
      <div class="fpr-cols">${col(0)}${col(1)}</div>${pend.length ? `<div class="arc-small">🔌 들어오는 중: ${pend.map(no => esc(who(no))).join(", ")}</div>` : ""}
      <div class="arc-small">${ZM ? "🧟 좀비 막기는 모두 한 팀이에요" : "👆 친구 이름을 누르면 다른 팀으로 옮겨요"} · 최대 ${this.MAX}명</div></div>`;
    const p = box.querySelector("p.arc-small"); if (p) p.textContent = "👥 친구들이 다 들어오면 팀을 나누고 시작을 눌러요!";
    const again = () => { FPM.save(); if (FPM.tab === "go" && $("#wbBody")) FPM.render(); else this.renderRooms(); };
    box.querySelectorAll(".fpr-p[data-no]").forEach(b => b.onclick = e => { const k = e.target.closest("[data-kick]"); if (k){ e.stopPropagation(); this.kick(+k.dataset.kick); return; } if (ZM) return; const no = +b.dataset.no, i = M.indexOf(no); FPM.tmp[no] = 1 - FPM.teams(M)[i]; again(); });
    box.querySelectorAll("[data-ts]").forEach(b => b.onclick = () => { FPM.ts = Math.min(6, Math.max(1, FPM.ts + +b.dataset.ts)); again(); });
    $("#fprF").onclick = e => { const b = e.target.closest("button"); if (b){ FPM.fill = +b.dataset.v; again(); } };
    $("#fprMix").onclick = () => { FPM.tmp = {}; again(); };
    FPM.css(); if (!$("#fprCss")){ const c = document.createElement("style"); c.id = "fprCss"; c.textContent = `.fpr-ctl{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0;font:15px "Jua",sans-serif}.fpr-ctl .arc-btn{padding:4px 12px;min-width:0}.fpr-ctl b{min-width:44px;text-align:center}
.fpr-cols{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fpr-col{border-radius:14px;padding:6px;background:rgba(255,77,79,.1);border:2px solid rgba(255,77,79,.5)}.fpr-col.t1{background:rgba(51,154,240,.1);border-color:rgba(51,154,240,.55)}
.fpr-col h4{margin:2px 4px 6px;font:16px "Jua",sans-serif}.fpr-col h4 small{opacity:.8}.fpr-p{display:flex;align-items:center;gap:6px;width:100%;box-sizing:border-box;margin:3px 0;padding:4px 8px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:inherit;font:14px "Jua",sans-serif;cursor:pointer;text-align:left}
.fpr-p .avf{width:30px;height:30px;flex:none}.fpr-p b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fpr-p i{font-style:normal;font-size:12px;opacity:.7}.fpr-p.bot{opacity:.6;cursor:default}.fpr-k{flex:none;width:24px;height:24px;border-radius:50%;background:#e03131;color:#fff;font:900 12px/24px sans-serif;text-align:center;border:2px solid #fff;margin-left:2px}.fpr-k:hover{background:#ff4d4f}.fpr-p .f{font-size:20px;width:30px;text-align:center}`; document.head.appendChild(c); } };
})();
