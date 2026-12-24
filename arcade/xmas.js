/* =====================================================================
   🎄 크리스마스 대기실 (2026.12.24 효석쌤 요청)
   - 12월 한 달 동안만 저절로 켜져요 (1월 1일이 되면 원래 모습으로 돌아가요 · 해마다 12월에 다시)
   - 첫 화면·홈·게임 방 창: 눈 덮인 밤 마을 배경 · 꼬마전구 · 내리는 눈 · 하늘을 나는 썰매 · 눈 쌓인 게임 칸
   - ⚡ 렉 줄이기: 배경은 그림 한 장, 눈은 그림 두 장을 통째로 밀기만 해요(칸마다 움직이지 않아요). 게임 중에는 모두 꺼요
   - 확인용: 주소 뒤에 #xmas=1 (켜기) · #xmas=0 (끄기)
   ===================================================================== */
const XMAS = {
  on(){ const h = (location.hash.match(/xmas=([01])/) || [])[1]; return h ? h === "1" : new Date().getMonth() === 11; },
  uri(w, h, s, x = ""){ return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' ${x}>${s}</svg>`)}")`; },
  rng(s){ return () => (s = (s*16807) % 2147483647)/2147483647; },
  /* 🏘️ 눈 덮인 밤 마을 (화면 아래에 깔려요) */
  village(){ const R = this.rng(77), W = 1600, H = 420; let s = "";
    const hill = (y, a, c, k) => { let d = `M0 ${H}V${y}`; for (let x = 0; x <= W; x += 40) d += `L${x} ${(y + Math.sin(x*k + a)*22 + Math.sin(x*k*2.3 + a)*9).toFixed(1)}`; return `<path d='${d}V${H}Z' fill='${c}'/>`; };
    const pine = (x, y, h, c, lit) => { let t = ""; for (let i = 0; i < 3; i++){ const w = h*(.2 + i*.1), y0 = y - h + i*h*.25; t += `<path d='M${x} ${y0}L${x + w} ${y0 + h*.42}H${x - w}Z' fill='${c}'/><path d='M${x} ${y0}L${x + w*.42} ${y0 + h*.18}Q${x} ${y0 + h*.12} ${x - w*.42} ${y0 + h*.18}Z' fill='#eaf3ff'/>`; }
      if (lit){ for (let i = 0; i < 9; i++){ const q = .2 + R()*.7; t += `<circle cx='${(x + (R() - .5)*h*.46*q).toFixed(1)}' cy='${(y - h + h*q*.92 + 4).toFixed(1)}' r='2.6' fill='${["#ff6b6b", "#ffd43b", "#74c0fc", "#ff9ee5"][i % 4]}'/>`; } t += `<path d='M${x} ${y - h - 13}l3.6 8.4 9 .7-6.9 5.9 2.2 8.8L${x} ${y - h + 6}l-7.9 4.8 2.2-8.8-6.9-5.9 9-.7z' fill='#ffd43b'/>`; } return t; };
    const house = (x, y, w, h, c) => { let t = `<rect x='${x}' y='${y - h}' width='${w}' height='${h + 20}' fill='${c}'/><rect x='${x + w*.68}' y='${y - h - w*.42}' width='${w*.13}' height='${w*.34}' fill='#3a2030'/><path d='M${x - 9} ${y - h + 3}L${x + w/2} ${y - h - w*.42}L${x + w + 9} ${y - h + 3}Q${x + w*.8} ${y - h + 13} ${x + w*.62} ${y - h + 4}T${x + w*.3} ${y - h + 5}T${x - 9} ${y - h + 3}Z' fill='#f4f8ff'/>`;
      const n = Math.max(1, Math.floor(w/34)); for (let i = 0; i < n; i++) t += `<rect x='${(x + w*(i + .5)/n - 7).toFixed(1)}' y='${y - h*.72}' width='14' height='17' rx='2' fill='${R() < .8 ? "#ffd98a" : "#5a4a78"}'/>`; return t; };
    s += hill(210, 1, "#33457f", .006); for (let i = 0; i < 26; i++) s += pine(i*64 + R()*40, 232 + R()*18, 44 + R()*26, "#1c2f5e");
    s += hill(272, 3, "#7d92c8", .005);
    [[90, 74, 46, "#5b3350"], [205, 58, 58, "#3f4a80"], [470, 84, 50, "#6a3a46"], [590, 60, 40, "#40558a"], [930, 70, 60, "#5b3350"], [1035, 90, 44, "#6a4440"], [1310, 66, 54, "#3f4a80"], [1420, 82, 48, "#6a3a46"]].forEach(([x, w, h, c]) => s += house(x, 296 + Math.sin(x*.01)*8, w, h, c));
    [[330, 120], [780, 168], [1210, 128]].forEach(([x, h]) => s += pine(x, 318, h, "#1f5a3c", 1));
    s += hill(322, 5, "#dfe9fb", .004); for (let i = 0; i < 14; i++) s += pine(i*118 + 20 + R()*50, 366 + R()*24, 60 + R()*34, "#1f4d42");
    s += hill(372, 2, "#f6f9ff", .0055);
    /* ⛄ 눈사람 · 🎁 선물 */
    s += `<g transform='translate(1105 338)'><circle cy='34' r='25' fill='#fff'/><circle cy='-2' r='17' fill='#fff'/><circle cx='-6' cy='-6' r='2.2' fill='#26304f'/><circle cx='6' cy='-6' r='2.2' fill='#26304f'/><path d='M0-1l12 4-12 2z' fill='#ff922b'/><path d='M-17 9q17 11 34 0v8q-17 10-34 0z' fill='#e03131'/><rect x='-12' y='-34' width='24' height='17' fill='#26304f'/><rect x='-18' y='-19' width='36' height='5' fill='#26304f'/></g>`;
    [[395, 366, 34, "#e03131", "#ffe066"], [432, 372, 26, "#2f9e5b", "#fff"], [838, 366, 30, "#4263eb", "#ffe066"], [870, 372, 24, "#e03131", "#fff"]].forEach(([x, y, w, a, b]) => s += `<rect x='${x}' y='${y - w*.8}' width='${w}' height='${w}' rx='3' fill='${a}'/><rect x='${x + w*.4}' y='${y - w*.8}' width='${w*.2}' height='${w}' fill='${b}'/><path d='M${x + w/2} ${y - w*.8}q-${w*.4}-${w*.4}-${w*.42}-${w*.05}zM${x + w/2} ${y - w*.8}q${w*.4}-${w*.4} ${w*.42}-${w*.05}z' fill='${b}'/>`);
    return this.uri(W, H, s, "preserveAspectRatio='xMidYMax slice'"); },
  /* ✨ 별과 달 */
  sky(){ const R = this.rng(9); let s = ""; for (let i = 0; i < 110; i++) s += `<circle cx='${(R()*1200).toFixed(0)}' cy='${(R()*700).toFixed(0)}' r='${(.6 + R()*1.3).toFixed(1)}' fill='#fff' opacity='${(.3 + R()*.6).toFixed(2)}'/>`; return this.uri(1200, 700, s); },
  /* ❄️ 눈송이 한 판 (위아래로 이어 붙여도 티가 안 나요) */
  flakes(n, r0, r1, sd){ const R = this.rng(sd); let s = ""; for (let i = 0; i < n; i++){ const r = r0 + R()*(r1 - r0), y = r + R()*(600 - 2*r); s += `<circle cx='${(R()*600).toFixed(0)}' cy='${y.toFixed(0)}' r='${r.toFixed(1)}' fill='#fff' opacity='${(.45 + R()*.5).toFixed(2)}'/>`; } return this.uri(600, 600, s); },
  /* 🎇 꼬마전구 줄 (가로로 이어져요) */
  bulbs(k){ const C = ["#ff6b6b", "#ffd43b", "#69db7c", "#74c0fc", "#ff9ee5", "#ffa94d"]; let s = k ? "" : `<path d='M0 4Q60 34 120 4T240 4T360 4' transform='scale(1 1)' fill='none' stroke='#1f5a3c' stroke-width='3'/>`;
    for (let i = 0; i < 12; i++){ if (k && i % 2 !== k - 1) continue; const t = ((i % 4) + .5)/4, up = Math.floor(i/4), x = up*120 + t*120, y = 4 + 60*t*(1 - t)*(up === 1 ? 1 : 1), c = C[i % 6]; s += k ? `<circle cx='${x}' cy='${y + 11}' r='13' fill='${c}' opacity='.38'/><circle cx='${x}' cy='${y + 11}' r='6' fill='#fff' opacity='.55'/>` : `<rect x='${x - 3}' y='${y}' width='6' height='6' fill='#2b3a34'/><path d='M${x} ${y + 5}q-8 7 0 17q8-10 0-17z' fill='${c}'/>`; }
    return this.uri(360, 44, k ? s : s.replace("T240 4T360 4", "Q180 34 240 4Q300 34 360 4")); },
  /* 🛷 달빛 아래 썰매 */
  sleigh(){ const deer = x => `<g transform='translate(${x} 0)'><path d='M4 26q10-6 24-3l7-12 5 2-3 9q-2 9-8 10l5 12-3 1-7-11-13 1-5 11-3-1 3-12z' fill='#d9a873'/><path d='M36 11l-3-9m3 9l6-8m-3 5l5 0' stroke='#d9a873' stroke-width='2' fill='none'/></g>`;
    return this.uri(300, 64, `<path d='M58 24L196 26' stroke='#c9a15a' stroke-width='1.5'/><circle cx='43' cy='14' r='3.4' fill='#ff4d4d'/><g transform='translate(48 0) scale(-1 1)'></g>${deer(8)}${deer(62)}${deer(116)}<circle cx='160' cy='15' r='3.6' fill='#ff4d4d'/><path d='M196 22q4 20 22 20h48q14 0 16-26q-12-3-14 10h-46q-10 0-12-8z' fill='#c92a2a' stroke='#ffd43b' stroke-width='2'/><path d='M200 52h78q10 0 10-9' fill='none' stroke='#ffd43b' stroke-width='3'/><circle cx='232' cy='13' r='7' fill='#ffd8b8'/><path d='M223 11q9-16 20-3l6 3-4 3-4-3q-9-3-18 0z' fill='#e03131'/><path d='M221 22h24v10h-24z' fill='#e03131'/><path d='M225 15q7 12 14 0z' fill='#fff'/><path d='M252 8q14 2 12 20h-20q-2-16 8-20z' fill='#8a5a3a'/>`); },
  /* 게임 칸 위에 쌓인 눈 */
  cap(){ return this.uri(320, 30, `<path d='M0 0H320V9Q306 24 290 11Q276 4 262 15Q246 29 230 12Q214 3 198 14Q184 24 168 11Q150 4 136 17Q120 30 104 12Q88 4 74 13Q58 24 44 11Q28 3 14 14Q6 19 0 9Z' fill='#fff'/><path d='M0 9Q6 19 14 14Q28 3 44 11Q58 24 74 13Q88 4 104 12Q120 30 136 17Q150 4 168 11Q184 24 198 14Q214 3 230 12Q246 29 262 15Q276 4 290 11Q306 24 320 9' fill='none' stroke='#c9dcf5' stroke-width='2.5'/>`); },
  go(){ if (!this.on() || $("#xmBg")) return;
    const st = document.documentElement.style; [["--xm-vil", this.village()], ["--xm-sky", this.sky()], ["--xm-f1", this.flakes(26, 1.2, 2.6, 3)], ["--xm-f2", this.flakes(9, 2.6, 4.4, 21)], ["--xm-b0", this.bulbs(0)], ["--xm-b1", this.bulbs(1)], ["--xm-b2", this.bulbs(2)], ["--xm-sl", this.sleigh()], ["--xm-cap", this.cap()]].forEach(([k, v]) => st.setProperty(k, v));
    document.body.classList.add("arc-xmas");
    document.body.insertAdjacentHTML("afterbegin", `<div id="xmBg" aria-hidden="true"><i class="xm-moon"></i><i class="xm-sl"></i><i class="xm-vil"></i><i class="xm-sn a"></i></div><div id="xmFr" aria-hidden="true"><i class="xm-sn b"></i></div>`);
    document.querySelectorAll("#scrLogin, #scrHome").forEach(s => s.insertAdjacentHTML("afterbegin", `<div class="xm-bul" aria-hidden="true"><i></i><i></i></div>`));
    document.querySelectorAll("#scrLogin .arc-logo .e, #scrHome .arc-logo .e").forEach(e => { e.textContent = "🎄"; });
    $("#hmFilter").insertAdjacentHTML("beforebegin", `<button type="button" class="xm-ban" id="xmBan"><span class="g">🎁</span><span class="t"><b>메리 크리스마스! 블록 페인트 새 맵 3곳</b><small>🎄 산타 마을 · 🎁 산타의 장난감 공장 · 🌙 크리스마스 이브</small></span><span class="p">🎯 출동!</span></button>`);
    $("#xmBan").onclick = () => { if (typeof FPM === "undefined") return; if (!gameOn("fp")) return toast("🔒 선생님이 블록 페인트 대작전을 꺼 두었어요"); FPM.load(); const X = FPM.MAPS.map((m, i) => m[0][0] === "x" ? i : -1).filter(i => i >= 0); if (!X.includes(FPM.map)){ FPM.map = X[Math.floor(Math.random()*X.length)]; FPM.save(); } if (window.FPS3 && FPM.fresh) FPM.fresh(); ARC.game = "fp"; FPM.menu(); };
  }
};
XMAS.go();
