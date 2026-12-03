/* =====================================================================
   🎤 졸업 노래방 — 우리 반 졸업 랩 가사를 노래방처럼 띄워 연습해요
   - 가사는 우리 반이 직접 만든 졸업 랩이에요
   - 반주(MR) 파일은 저장소에 넣지 않아요: 선생님·아이가 자기 기기에서 골라 넣으면
     그 기기 안(IndexedDB)에만 저장돼요. 반주 없이 '박자 소리'로도 연습할 수 있어요
   - 박자: 1분에 약 99박 · 한 줄 = 한 마디(박자 4번) · 22줄 ≈ 54초
   ===================================================================== */
const KR_BPM = 99.4, KR_BAR = 4*60/KR_BPM, KR_T0 = 0.09;
const KR_PARTS = [
  {h: "👋 인사", who: "한 명이 말하듯이", c: ["#ffd166", "#f4a261"], L: [
    "안녕하세요, 우리는 6학년 4반", "6년 동안의 이야기를", "오십오 초에 담아 왔어요", "지금부터 들어 주세요!"]},
  {h: "🏫 학교에서 보낸 6년", who: "다 같이", c: ["#8ecae6", "#219ebc"], L: [
    "처음 교문 들어서던 그날엔", "가방이 나보다 더 컸는데", "급식, 체육, 수학여행 지나서", "어느새 우리가 맨 위 학년"]},
  {h: "🤝 그 곁의 친구들", who: "다 같이", c: ["#b5e48c", "#52b69a"], L: [
    "그 모든 날 곁엔 너희가 있었지", "싸운 날도 다음 날엔 웃었지", "중학교 가서 흩어진대도", "우리 우정은 계속될 거야"]},
  {h: "🧑‍🏫 우리를 지켜 준 선생님", who: "다 같이", c: ["#cdb4db", "#9d4edd"], L: [
    "그 곁을 늘 지켜 준 우리 선생님", "잔소리 속엔 사랑이 가득했죠", "흔들릴 때 잡아 준 그 손 덕분에", "여기까지 왔어요, 감사합니다! (꾸벅!)"]},
  {h: "💝 집에서 기다려 준 부모님", who: "제일 크게!", c: ["#ffafcc", "#ff5d8f"], L: [
    "집에 가면 언제나 기다리던", "엄마 아빠, 늘 내 편이 돼 줘서", "말로 다 못 한 그 마음 담아", "I love you, 정말 고마워요"]},
  {h: "🎓 새로운 출발", who: "다 같이 외치기", c: ["#ffe066", "#ff922b"], L: [
    "이제 우리 새로운 시작 앞에서", "졸업 축하해, 6학년 4반! (예!)"]}
];
const KR_LINES = []; KR_PARTS.forEach((p, pi) => p.L.forEach(t => KR_LINES.push({t, pi})));
KR_LINES.forEach((l, i) => { l.s = KR_T0 + i*KR_BAR; l.e = l.s + KR_BAR; });
const KR_END = KR_LINES[KR_LINES.length - 1].e + 1.2;

const KRDB = {
  db: null,
  open(){ if (this.db) return Promise.resolve(this.db);
    return new Promise((ok, no) => { try { const r = indexedDB.open("arcade-karaoke", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("mr");
      r.onsuccess = () => { this.db = r.result; ok(this.db); }; r.onerror = () => no(r.error); } catch(e){ no(e); } }); },
  async get(){ try { const db = await this.open(); return await new Promise(ok => { const q = db.transaction("mr").objectStore("mr").get("mr"); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); } catch(e){ return null; } },
  async put(v){ const db = await this.open(); return new Promise((ok, no) => { const tx = db.transaction("mr", "readwrite"); tx.objectStore("mr").put(v, "mr"); tx.oncomplete = ok; tx.onerror = () => no(tx.error); }); },
  async del(){ try { const db = await this.open(); return await new Promise(ok => { const tx = db.transaction("mr", "readwrite"); tx.objectStore("mr").delete("mr"); tx.oncomplete = ok; tx.onerror = ok; }); } catch(e){} }
};
const KR_PREF = () => { try { return Object.assign({off: 0, rate: 1}, JSON.parse(localStorage.getItem("arcade-karaoke") || "{}")); } catch(e){ return {off: 0, rate: 1}; } };
const KR_SAVE = p => { try { localStorage.setItem("arcade-karaoke", JSON.stringify(p)); } catch(e){} };

(function(){
  const css = `
.kr{position:absolute;inset:0;display:flex;flex-direction:column;color:#fff;font-family:"Jua",sans-serif;overflow:hidden;background:radial-gradient(120% 90% at 50% 0%,#3a1c71 0%,#1b1145 45%,#0b0a22 100%)}
.kr::before{content:"";position:absolute;inset:0;background:radial-gradient(40% 30% at 20% 80%,var(--c1,#ffd166) 0%,transparent 70%),radial-gradient(40% 30% at 80% 75%,var(--c2,#f4a261) 0%,transparent 70%);opacity:.28;transition:background 1s;pointer-events:none}
.kr-sky{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(2px 2px at 12% 18%,#fff8,transparent),radial-gradient(2px 2px at 72% 12%,#fff8,transparent),radial-gradient(1.5px 1.5px at 40% 30%,#fff6,transparent),radial-gradient(1.5px 1.5px at 88% 40%,#fff6,transparent),radial-gradient(2px 2px at 30% 55%,#fff5,transparent)}
.kr-top{position:relative;display:flex;align-items:center;gap:10px;padding:12px 18px;flex-wrap:wrap}
.kr-top .t{font-size:clamp(20px,3vw,30px);text-shadow:0 3px 0 #0006}
.kr-top .sp{flex:1}
.kr-b{font-family:inherit;font-size:clamp(14px,1.8vw,17px);border:2px solid #fff4;background:#ffffff1c;color:#fff;border-radius:14px;padding:8px 13px;cursor:pointer;white-space:nowrap}
.kr-b:hover{background:#ffffff30}.kr-b.p{background:linear-gradient(180deg,#ffd166,#f77f00);border-color:#ffe8a3;color:#3a1d00}
.kr-b.on{background:#fff;color:#2b1b5e}
.kr-mid{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,2.4vh,26px);padding:0 4vw;text-align:center}
.kr-part{font-size:clamp(18px,2.6vw,28px);padding:6px 18px;border-radius:999px;background:#0005;border:2px solid #fff3}
.kr-part small{font-size:.75em;opacity:.8;margin-left:8px}
.kr-cd{display:flex;gap:14px;height:22px}.kr-cd i{width:20px;height:20px;border-radius:50%;background:#ffd166;box-shadow:0 0 14px #ffd166}
.kr-ln{position:relative;font-size:clamp(28px,5.6vw,74px);line-height:1.25;white-space:nowrap;letter-spacing:.01em}
.kr-ln.cur{color:#fff;-webkit-text-stroke:2px #1a0f3d;paint-order:stroke fill;text-shadow:0 5px 0 #0007}
.kr-ln.cur .fill{position:absolute;left:0;top:0;width:0;overflow:hidden;white-space:nowrap;color:#ffd166;-webkit-text-stroke:2px #5a1e00}
.kr-ln.nx{font-size:clamp(20px,3.6vw,46px);opacity:.55}
.kr-ln.emp{opacity:.0}
.kr-bar{position:relative;margin:0 18px 14px;height:12px;border-radius:999px;background:#ffffff22;overflow:hidden;cursor:pointer}
.kr-bar b{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#ffd166,#ff5d8f)}
.kr-bar u{position:absolute;top:0;bottom:0;width:2px;background:#fff5}
.kr-ctl{position:relative;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:0 14px 16px;font-size:15px;align-items:center}
.kr-ctl .tm{min-width:92px;text-align:center;font-size:17px}
.kr-start{position:relative;margin:auto;max-width:640px;width:92%;background:#ffffff14;border:2px solid #fff3;border-radius:26px;padding:22px 24px;text-align:center;font-family:"Gowun Dodum",sans-serif;font-size:16px;line-height:1.6}
.kr-start h3{font-family:"Jua";font-weight:400;font-size:30px;margin:0 0 6px}
.kr-start .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px}
.kr-start .big{font-family:"Jua";font-size:21px;padding:12px 22px}
.kr-start .mr{margin-top:12px;padding:10px 14px;border-radius:16px;background:#0004;font-size:15px}
.kr-all{position:relative;flex:1;overflow:auto;padding:4px 4vw 20px;font-family:"Gowun Dodum",sans-serif}
.kr-all h4{font-family:"Jua";font-weight:400;font-size:22px;margin:14px 0 4px}
.kr-all p{margin:2px 0;font-size:19px;cursor:pointer;padding:3px 8px;border-radius:10px}.kr-all p:hover{background:#ffffff1a}
.kr-all p.on{background:#ffd16633;color:#ffe9a6}
@media (max-width:720px){.kr-ln{white-space:normal}.kr-ln.cur .fill{display:none}.kr-ln.cur.sing{color:#ffd166}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

NG.defs.kr = () => {
  const P = KR_PREF();
  let root, audio = null, url = null, mrName = "", mode = "menu", playing = false, clockT0 = 0, clockPos = 0, lastIdx = -2, lastBeat = -1, raf = 0, view = "sing";
  const fmt = s => { s = Math.max(0, s); return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2, "0")}`; };
  const pos = () => mode === "mr" && audio ? audio.currentTime : playing ? clockPos + (performance.now() - clockT0)/1000*P.rate : clockPos;
  const lyricT = () => pos() - P.off;
  function tick(at){   // 반주 없이 연습할 때 들리는 박자 소리 (마디 첫 박은 높게)
    try { const ac = getAC(), o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (at || 0);
      o.frequency.value = lastBeat % 4 === 0 ? 1320 : 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + .09);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .1); } catch(e){}
  }

  async function loadMR(){ const v = await KRDB.get(); if (!v || !v.blob) return false;
    if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(v.blob); mrName = v.name || "반주";
    audio = new Audio(url); audio.preload = "auto"; audio.preservesPitch = true; audio.playbackRate = P.rate;
    audio.onended = () => { playing = false; paintCtl(); }; return true; }

  function menu(){
    mode = "menu"; stopAll();
    root.innerHTML = `<div class="kr-sky"></div><div class="kr-start">
      <h3>🎤 졸업 노래방</h3>
      <div>우리 반이 함께 만든 <b>졸업 랩</b>을 노래방처럼 불러 봐요.<br>노란색이 지나가는 글자를 박자에 맞춰 따라 부르면 돼요!</div>
      <div class="mr" id="krMr">반주를 찾는 중…</div>
      <div class="row">
        <button class="kr-b p big" id="krGoMr">🎶 반주에 맞춰 부르기</button>
        <button class="kr-b big" id="krGoClk">🥁 박자 소리로 연습</button>
      </div>
      <div class="row"><label class="kr-b" style="cursor:pointer">📂 반주(MR) 파일 넣기<input type="file" accept="audio/*" id="krFile" hidden></label>
        <button class="kr-b" id="krAll">📜 가사 전체 보기</button><button class="kr-b" id="krDel" hidden>🗑️ 반주 빼기</button></div>
      <div style="font-size:13px;opacity:.75;margin-top:12px">반주 파일은 이 기기 안에만 저장돼요 · 1분에 약 99박, 한 줄이 한 마디예요</div>
    </div>`;
    const paintMr = has => { $("#krMr").innerHTML = has ? `🎶 넣어 둔 반주: <b>${esc(mrName)}</b>` : `아직 이 기기에 반주가 없어요.<br><b>📂 반주(MR) 파일 넣기</b>로 선생님이 나눠 준 파일을 골라 주세요.`;
      $("#krGoMr").disabled = !has; $("#krGoMr").style.opacity = has ? 1 : .45; $("#krDel").hidden = !has; };
    loadMR().then(paintMr);
    $("#krGoMr").onclick = () => { if (audio) start("mr"); };
    $("#krGoClk").onclick = () => start("clk");
    $("#krAll").onclick = () => { view = "all"; start(audio ? "mr" : "clk", true); };
    $("#krDel").onclick = async () => { await KRDB.del(); audio = null; mrName = ""; paintMr(false); toast("반주를 이 기기에서 뺐어요"); };
    $("#krFile").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return;
      if (f.size > 30*1024*1024){ toast("파일이 너무 커요 (30MB까지)"); return; }
      try { await KRDB.put({blob: f, name: f.name.replace(/\.[^.]+$/, ""), at: Date.now()}); await loadMR(); paintMr(true); toast("🎶 반주를 넣었어요! 이제 반주에 맞춰 불러 봐요"); }
      catch(err){ toast("반주를 저장하지 못했어요. 다른 파일로 해 볼까요?"); } };
  }

  function start(m, keepView){
    mode = m; if (!keepView) view = "sing"; lastIdx = -2; lastBeat = -1;
    root.innerHTML = `<div class="kr-sky"></div>
      <div class="kr-top"><span class="sp"></span>
        <button class="kr-b" id="krView">${view === "all" ? "🎤 노래방 화면" : "📜 가사 전체"}</button><button class="kr-b" id="krMenu">⚙️ 처음 화면</button></div>
      ${view === "all" ? `<div class="kr-all" id="krAllBox">${KR_PARTS.map((p, pi) => `<h4>${p.h} <small style="opacity:.7;font-size:15px">${p.who}</small></h4>` + KR_LINES.map((l, i) => l.pi === pi ? `<p data-i="${i}">${esc(l.t)}</p>` : "").join("")).join("")}</div>`
        : `<div class="kr-mid"><div class="kr-part" id="krPart"></div><div class="kr-cd" id="krCd"></div><div class="kr-ln cur" id="krCur"></div><div class="kr-ln nx" id="krNx"></div></div>`}
      <div class="kr-bar" id="krBar"><b id="krBarB"></b>${KR_PARTS.map((p, pi) => { const i = KR_LINES.findIndex(l => l.pi === pi); return `<u style="left:${KR_LINES[i].s/KR_END*100}%"></u>`; }).join("")}</div>
      <div class="kr-ctl" id="krCtl"></div>`;
    $("#krMenu").onclick = menu;
    $("#krView").onclick = () => { const p = pos(), was = playing; view = view === "all" ? "sing" : "all"; const t = p; pauseAll(); start(mode, true); seek(t); if (was) play(); };
    $("#krBar").onclick = e => { const r = e.currentTarget.getBoundingClientRect(); seek((e.clientX - r.left)/r.width*KR_END); };
    if (view === "all") $("#krAllBox").onclick = e => { const p = e.target.closest("[data-i]"); if (p) seek(KR_LINES[+p.dataset.i].s + P.off - .05); };
    seek(0); paintCtl(); paint(true);
    cancelAnimationFrame(raf); const loop = () => { raf = requestAnimationFrame(loop); paint(); }; raf = requestAnimationFrame(loop);
  }
  function paintCtl(){
    const c = $("#krCtl"); if (!c) return;
    c.innerHTML = `<button class="kr-b" id="krRw" title="처음부터">⏮</button><button class="kr-b" id="krBk" title="한 줄 앞으로">⏪</button>
      <button class="kr-b p" id="krPl" style="min-width:110px">${playing ? "⏸ 잠깐" : "▶ 시작"}</button>
      <button class="kr-b" id="krFw" title="한 줄 뒤로">⏩</button><span class="tm" id="krTm"></span>
      <button class="kr-b${P.rate < 1 ? " on" : ""}" id="krSlow" title="천천히 연습 (음 높이는 그대로)">🐢 ${P.rate < 1 ? "천천히 중" : "천천히"}</button>
      <span style="opacity:.85">가사 박자</span><button class="kr-b" id="krOm" title="가사를 더 빨리">◀</button><b id="krOff" style="min-width:64px;text-align:center">${P.off > 0 ? "+" : ""}${P.off.toFixed(1)}초</b><button class="kr-b" id="krOp" title="가사를 더 늦게">▶</button>
      <span style="opacity:.75">${mode === "mr" ? "🎶 " + esc(mrName) : "🥁 박자 소리"}</span>`;
    $("#krPl").onclick = () => playing ? pauseAll() : play();
    $("#krRw").onclick = () => seek(0);
    const cur = () => { const t = lyricT(); let i = KR_LINES.findIndex(l => t < l.e); return i < 0 ? KR_LINES.length - 1 : i; };
    $("#krBk").onclick = () => { const i = Math.max(0, cur() - 1); seek(KR_LINES[i].s + P.off - .05); };
    $("#krFw").onclick = () => { const i = Math.min(KR_LINES.length - 1, cur() + 1); seek(KR_LINES[i].s + P.off - .05); };
    $("#krSlow").onclick = () => { const p = pos(); P.rate = P.rate < 1 ? 1 : .8; KR_SAVE(P); if (audio) audio.playbackRate = P.rate; if (mode !== "mr"){ clockPos = p; clockT0 = performance.now(); } paintCtl(); };
    $("#krOm").onclick = () => { P.off = Math.round((P.off - .1)*10)/10; KR_SAVE(P); paintCtl(); lastIdx = -2; };
    $("#krOp").onclick = () => { P.off = Math.round((P.off + .1)*10)/10; KR_SAVE(P); paintCtl(); lastIdx = -2; };
  }
  function play(){ if (playing) return; getAC();
    if (pos() >= KR_END - .3) seek(0);
    if (mode === "mr" && audio){ audio.playbackRate = P.rate; audio.play().catch(() => toast("반주를 틀지 못했어요. 한 번 더 눌러 주세요")); }
    else { clockT0 = performance.now(); }
    playing = true; paintCtl(); }
  function pauseAll(){ if (!playing) return; if (mode === "mr" && audio) audio.pause(); else clockPos = pos(); playing = false; paintCtl(); }
  function stopAll(){ cancelAnimationFrame(raf); if (audio){ try { audio.pause(); } catch(e){} } playing = false; clockPos = 0; }
  function seek(t){ t = Math.max(0, Math.min(KR_END, t)); if (mode === "mr" && audio){ try { audio.currentTime = Math.min(t, (audio.duration || 999) - .05); } catch(e){} } clockPos = t; clockT0 = performance.now(); lastIdx = -2; lastBeat = Math.floor((t - KR_T0)/(KR_BAR/4)) - 1; }

  function paint(force){
    const p = pos(), t = p - P.off;
    if (mode !== "mr" && playing){
      const b = Math.floor((p - KR_T0)/(KR_BAR/4)); if (b > lastBeat && p >= KR_T0){ lastBeat = b; tick(); }
      if (p >= KR_END){ pauseAll(); clockPos = KR_END; } }
    const tm = $("#krTm"); if (tm) tm.textContent = `${fmt(p)} / ${fmt(mode === "mr" && audio && audio.duration ? audio.duration : KR_END)}`;
    const bb = $("#krBarB"); if (bb) bb.style.width = Math.min(100, p/KR_END*100) + "%";
    let i = KR_LINES.findIndex(l => t < l.e); if (i < 0) i = KR_LINES.length;   // 다 끝남
    if (view === "all"){ if (i !== lastIdx){ lastIdx = i; document.querySelectorAll(".kr-all p").forEach(el => el.classList.toggle("on", +el.dataset.i === i && t >= KR_LINES[i].s - .4));
        const on = document.querySelector(".kr-all p.on"); if (on && playing) on.scrollIntoView({block: "center", behavior: "smooth"}); } return; }
    const cur = $("#krCur"); if (!cur) return;
    if (i !== lastIdx || force){ lastIdx = i;
      const L = KR_LINES[i], N = KR_LINES[i + 1], part = KR_PARTS[(L || KR_LINES[KR_LINES.length - 1]).pi];
      root.style.setProperty("--c1", part.c[0]); root.style.setProperty("--c2", part.c[1]);
      $("#krPart").innerHTML = L ? `${part.h}<small>${part.who}</small>` : "🎓 졸업 축하해요!";
      cur.innerHTML = L ? `${esc(L.t)}<span class="fill">${esc(L.t)}</span>` : "짝짝짝! 정말 멋졌어요 👏";
      $("#krNx").textContent = N ? N.t : ""; }
    const L = KR_LINES[i], cd = $("#krCd");
    // ●●● 첫 줄 전 박자 세기
    const first = KR_LINES[0].s, left = first - t; let dots = 0;
    if (L && i === 0 && left > 0 && left <= KR_BAR) dots = Math.min(3, Math.ceil(left/(KR_BAR/4)));
    if (cd.dataset.n != dots){ cd.dataset.n = dots; cd.innerHTML = "<i></i>".repeat(dots); }
    if (L){ const k = Math.max(0, Math.min(1, (t - L.s)/(KR_BAR*.88))), f = cur.querySelector(".fill"); if (f) f.style.width = (k*100).toFixed(2) + "%"; cur.classList.toggle("sing", t >= L.s); }
  }

  return { dom: true,
    init(){ $("#ngDom").innerHTML = `<div class="kr" id="krRoot"></div>`; root = $("#krRoot"); root.addEventListener("pointerdown", e => { e.stopPropagation(); getAC(); });   // 판 전체가 손가락을 붙잡아 단추 클릭이 안 먹히지 않게
      const d = $("#ngDom"); d.style.cssText = "position:absolute;inset:0"; menu(); },
    fit(){},
    key(code, d){ if (!d || mode === "menu") return false;
      if (code === "Space"){ playing ? pauseAll() : play(); return true; }
      if (code === "ArrowLeft"){ $("#krBk") && $("#krBk").click(); return true; }
      if (code === "ArrowRight"){ $("#krFw") && $("#krFw").click(); return true; }
      return false; },
    hud(){ return ""; },
    destroy(){ stopAll(); if (url) URL.revokeObjectURL(url); url = null; audio = null; }
  };
};
