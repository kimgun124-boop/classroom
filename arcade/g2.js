/* =====================================================================
   🌱 2기 보드게임 (arcade2.html) — 텅 빈 게임 칸을 아이들과 함께 채워 가요
   - 1기(arcade.html)와 저장 공간·주소·명단·코인·랭킹이 모두 따로예요 (KEY = arcade2.v1 · 반 문서도 새로 만들어요)
   - 1기 게임은 📦 보관함에 들어 있고, 선생님이 고른 것만 로비에 나와요: cls.got[게임] = 불러온 때 (빼면 0)
   - 🛠️ 게임 공방: cls.ideas[id] = {n, e, d, w, p, no, at, st: idea|make|done, like: {번호: 1}, add: {id: {no, t, at}}, del}
   - 2기 아이들이 만든 게임은 g2games.js에 더하면 저절로 로비에 나와요
   ===================================================================== */
const GEN2 = {
  lib: [], own: [], ids: new Set(),
  init(before){ this.own = GAMES.filter(g => !before.has(g.id)); this.lib = GAMES.filter(g => before.has(g.id)); this.ids = new Set(this.own.map(g => g.id)); LOBBY.filter = "all"; this.sync(); },
  got(id){ return +(((Store.cls || {}).got) || {})[id] || 0; },
  has(id){ return this.ids.has(id) || this.got(id) > 0; },
  /* 로비·랭킹·관리자가 함께 보는 GAMES를 '지금 2기에 있는 게임'으로 맞춰요 */
  sync(){
    const cat = g => g.c === "board" ? 0 : 1;
    const L = this.own.concat(this.lib.filter(g => this.got(g.id)).sort((a, b) => this.got(a.id) - this.got(b.id))).sort((a, b) => cat(a) - cat(b));
    if (L.length !== GAMES.length || L.some((g, i) => g !== GAMES[i])) GAMES.splice(0, GAMES.length, ...L);
    const on = g => g === "coin" || GAMES.some(x => x.id === g);
    if (!on(LOBBY.rk.g)) LOBBY.rk.g = GAMES[0] ? GAMES[0].id : "coin";
    if (!on(ARC.lastRank)) ARC.lastRank = LOBBY.rk.g;
  },

  /* ---------- ⬜ 로비의 빈칸 ---------- */
  slots(){
    let el = $("#g2Slots"); const T = isT(ARC.me), mk = this.ideas().filter(x => x.st === "make");
    if (!el){
      $("#hmFilter").insertAdjacentHTML("beforebegin", `<div class="g2-bar" id="g2Bar"></div>`);
      $("#hmGames").insertAdjacentHTML("afterend", `<div class="arc-games g2-slots" id="g2Slots"></div>`); el = $("#g2Slots");
      const go = e => { const b = e.target.closest("[data-g2]"); if (!b) return; if (b.dataset.g2 === "lib") ARC.teacher("lib"); else this.open(); };
      el.onclick = go; $("#g2Bar").onclick = go;
    }
    const n = GAMES.length, used = n + mk.length, total = Math.max(12, Math.ceil((used + 3)/3)*3);
    LOBBY.put("g2Bar", `<div class="t"><b>🌱 ${n ? `우리 게임 ${n}개` : "아직 게임이 없어요. 우리가 채워요!"}</b><small>${n ? "빈칸은 아직 많이 남았어요. 다음 게임은 무엇일까요?" : "만들고 싶은 게임을 게임 공방에 올려 봐요"}</small></div>
      <button class="arc-btn p" data-g2="shop">🛠️ 게임 공방 <i>${this.ideas().filter(x => x.st !== "done").length || ""}</i></button>${T ? `<button class="arc-btn" data-g2="lib">📦 1기 게임 불러오기</button>` : ""}`);
    LOBBY.put("g2Slots", mk.map(x => `<button class="g2-slot mk" data-g2="shop"><span class="f">${esc(x.e)}</span><b>${esc(x.n)}</b><small>🔨 만드는 중이에요</small></button>`).join("")
      + Array.from({length: total - used}, (_, i) => `<button class="g2-slot" data-g2="${T ? "lib" : "shop"}"><span class="pl">＋</span><b>${used + i + 1}번째 게임 자리</b><small>${T ? "1기 게임 불러오기" : "아이디어 내기"}</small></button>`).join(""));
    $("#hmGames").hidden = !GAMES.length;
    $("#hmFilter").hidden = !(GAMES.some(g => g.c === "board") && GAMES.some(g => g.c !== "board"));
    if ($("#hmFilter").hidden && LOBBY.filter !== "all"){ LOBBY.filter = "all"; this.seg(); LOBBY.renderGames(); }
    const x = $("#xmBan"); if (x) x.hidden = !gameOn("fp");
  },
  seg(){ $$("#hmFilter button").forEach(b => b.classList.toggle("on", b.dataset.f === LOBBY.filter)); },

  /* ---------- 📦 1기 게임 보관함 (관리자 탭) ---------- */
  renderLib(body){
    const q = this.q || "", n = this.lib.filter(g => this.got(g.id)).length;
    const box = (t, L) => `<h4>${t}</h4><div class="g2-lib">${L.map(g => `<div class="r${this.got(g.id) ? " on" : ""}" data-n="${esc(g.n)}"><span class="f">${g.e}</span><span class="i"><b>${g.n}</b><small>${g.d}</small></span><button class="arc-btn sm${this.got(g.id) ? "" : " p"}" data-lib="${g.id}">${this.got(g.id) ? "✕ 빼기" : "📥 불러오기"}</button></div>`).join("")}</div>`;
    body.innerHTML = `<h3>📦 1기 게임 불러오기</h3><p class="arc-small">1기에서 하던 게임 <b>${this.lib.length}개</b>가 모두 들어 있어요. <b>불러오기</b>를 누르면 바로 2기 로비에 나와요 (지금 ${n}개). 게임만 가져오고 1기의 기록·코인은 가져오지 않아요. 빼도 2기 기록은 남아 있어서, 다시 불러오면 이어져요.</p>
      <input class="g2-in" id="g2Q" value="${esc(q)}" placeholder="🔍 게임 이름으로 찾기">
      ${box("🎲 보드게임", this.lib.filter(g => g.c === "board"))}${box("🕹️ 아케이드", this.lib.filter(g => g.c !== "board"))}`;
    const find = () => { this.q = $("#g2Q").value.trim(); body.querySelectorAll(".g2-lib .r").forEach(r => r.hidden = !!this.q && !r.dataset.n.replace(/\s/g, "").includes(this.q.replace(/\s/g, ""))); };
    $("#g2Q").oninput = find; find();
    body.onclick = async e => { const b = e.target.closest("[data-lib]"); if (!b) return; const id = b.dataset.lib, on = !this.got(id); b.disabled = true;
      await ADMIN.patch({got: {[id]: on ? Date.now() : 0}, off: {[id]: false}}, `${GAME[id].e} ${GAME[id].n} ${on ? "불러왔어요!" : "뺐어요"}`);
      const sc = body.parentNode, y = sc.scrollTop; this.renderLib(body); sc.scrollTop = y; };
  },

  /* ---------- 🛠️ 게임 공방 ---------- */
  EMO: ["🎲", "🃏", "🧩", "🏁", "⚔️", "🏰", "🐾", "🚀", "🧠", "🎯", "🍔", "👻"],
  P: ["혼자", "둘이서", "여럿이", "반 전체"], ST: {idea: "💡 아이디어", make: "🔨 만드는 중", done: "🎉 완성"},
  ideas(){ const o = (Store.cls || {}).ideas || {}, k = {make: 0, idea: 1, done: 2}, h = x => Object.values(x.like || {}).filter(Boolean).length;
    return Object.keys(o).map(id => Object.assign({id, st: "idea"}, o[id])).filter(x => x.n && !x.del).sort((a, b) => k[a.st] - k[b.st] || h(b) - h(a) || a.at - b.at); },
  /* 글을 올려도 되는지: 문 닫힘 · 추방 · 나쁜 말 */
  why(...t){
    if (isT(ARC.me)) return "";
    if (Store.cls.closed) return "🔒 지금은 보드게임 쉬는 시간이에요";
    if (CHAT.banned(ARC.me)) return "🚫 지금은 글을 올릴 수 없어요. 선생님께 말해요";
    return t.some(x => CHAT.bad(x)) ? "🙅 고운 말로 바꿔 주세요" : "";
  },
  async save(id, o){ try { await Store.patch({ideas: {[id]: o}}); return true; } catch(e){ console.error(e); toast("⚠️ 저장하지 못했어요. 인터넷을 확인해 주세요"); return false; } },
  open(){
    let m = $("#mdG2");
    if (!m){ m = document.createElement("div"); m.className = "arc-modal"; m.id = "mdG2"; m.hidden = true; document.body.appendChild(m);
      m.addEventListener("pointerdown", e => { if (e.target === m) m.hidden = true; });
      m.innerHTML = `<div class="g2-box" role="dialog" aria-label="게임 공방"><div class="g2-top"><h2>🛠️ 우리 반 게임 공방</h2><p>만들고 싶은 게임을 적고, 친구 아이디어에 생각을 보태요</p><button class="g2-x" data-x title="닫기">✕</button></div>
        <div class="g2-body"><details class="g2-new"><summary>💡 새 게임 아이디어 올리기</summary>
          <div class="g2-emo">${this.EMO.map((e, i) => `<button data-e="${e}" class="${i ? "" : "on"}">${e}</button>`).join("")}</div>
          <input class="g2-in" id="g2N" maxlength="16" placeholder="게임 이름">
          <textarea class="g2-in" id="g2D" maxlength="200" rows="3" placeholder="어떻게 노는 게임이에요?"></textarea>
          <input class="g2-in" id="g2W" maxlength="80" placeholder="어떻게 하면 이겨요?">
          <div class="arc-seg" id="g2P">${this.P.map((p, i) => `<button data-p="${i}" class="${i === 1 ? "on" : ""}">${p}</button>`).join("")}</div>
          <button class="arc-btn p" data-post>📮 올리기</button></details><div id="g2List"></div></div></div>`;
      m.onclick = e => this.tap(e);
      m.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter" && !e.isComposing && e.target.matches("[data-in]")) this.addTo(e.target.dataset.in); });
    }
    m.hidden = false; this.list(true);
  },
  list(force){
    const m = $("#mdG2"), el = $("#g2List"); if (!m || m.hidden) return;
    const a = document.activeElement; if (!force && a && el.contains(a) && a.value) return;   // 글을 쓰는 중이면 다시 그리지 않아요
    const T = isT(ARC.me), me = ARC.me, L = this.ideas(), nm = no => isT(+no) ? "선생님" : nameOf(+no) || `${no}번`;
    const html = L.length ? L.map(x => { const H = Object.values(x.like || {}).filter(Boolean).length, my = (x.like || {})[me], A = Object.entries(x.add || {}).filter(([, v]) => v && v.t && !v.del).sort((p, q) => p[1].at - q[1].at);
      return `<section class="g2-card ${x.st}" data-id="${x.id}"><div class="h"><span class="f">${esc(x.e)}</span><div><b>${esc(x.n)}</b><small>${esc(nm(x.no))} · ${this.P[x.p] || ""}</small></div><span class="st">${this.ST[x.st]}</span></div>
        <p>${esc(x.d)}</p>${x.w ? `<p class="w">🏆 ${esc(x.w)}</p>` : ""}
        ${A.length ? `<ul>${A.map(([k, v]) => `<li><b>${esc(nm(v.no))}</b> ${esc(v.t)}${T || v.no === me ? `<button data-dela="${k}" title="지우기">✕</button>` : ""}</li>`).join("")}</ul>` : ""}
        ${x.st === "done" ? "" : `<div class="ad"><input class="g2-in" data-in="${x.id}" maxlength="60" placeholder="생각 보태기"><button class="arc-btn sm" data-add>➕ 보태기</button></div>`}
        <div class="bt"><button class="arc-btn sm${my ? " p" : ""}" data-like>${my ? "❤️" : "🤍"} ${H}</button>${T ? Object.keys(this.ST).filter(k => k !== x.st).map(k => `<button class="arc-btn sm" data-st="${k}">${this.ST[k]}</button>`).join("") + `<button class="arc-btn sm" data-copy>📋 클로드에게 부탁할 글</button>` : ""}${T || (x.no === me && x.st === "idea") ? `<button class="arc-btn sm" data-del>🗑️ 지우기</button>` : ""}</div></section>`; }).join("")
      : `<p class="arc-empty">아직 아이디어가 없어요.<br>첫 번째 아이디어를 올려 볼까요?</p>`;
    if (force || el._h !== html){ el._h = html; el.innerHTML = html; }
  },
  async post(){
    const v = s => $(s).value.replace(/\s+/g, " ").trim(), n = v("#g2N"), d = v("#g2D"), w = v("#g2W");
    if (!n || !d) return toast("✏️ 게임 이름과 노는 방법을 적어 주세요");
    const y = this.why(n, d, w); if (y) return toast(y);
    if (!isT(ARC.me) && this.ideas().filter(x => x.no === ARC.me && x.st === "idea").length >= 5) return toast("💡 한 사람이 5개까지 올릴 수 있어요. 친구 아이디어에도 보태 봐요");
    if (!await this.save(rid(8), {n, d, w, e: $("#mdG2 .g2-emo .on").dataset.e, p: +$("#g2P .on").dataset.p, no: ARC.me, at: CLOCK.now(), st: "idea"})) return;
    ["#g2N", "#g2D", "#g2W"].forEach(s => $(s).value = ""); $("#mdG2 .g2-new").open = false; toast("📮 아이디어를 올렸어요!"); this.list(true);
  },
  async addTo(id){
    const i = $(`#mdG2 [data-in="${id}"]`), t = i.value.replace(/\s+/g, " ").trim(); if (!t) return;
    const y = this.why(t); if (y) return toast(y);
    const x = this.ideas().find(z => z.id === id); if (!x) return;
    if (Object.values(x.add || {}).filter(v => v && !v.del).length >= 30) return toast("이 아이디어에는 생각이 가득 찼어요");
    i.value = ""; await this.save(id, {add: {[rid(6)]: {no: ARC.me, t, at: CLOCK.now()}}}); this.list(true);
  },
  ask(x){
    return [`우리반 보드게임 2기(arcade2.html)에 우리 반이 정한 새 게임을 만들어 줘. arcade/g2games.js에 넣고 2기에만 나오게 해 줘.`, ``, `이름: ${x.e} ${x.n}`, `인원: ${this.P[x.p] || ""}`, `노는 방법: ${x.d}`, x.w ? `이기는 방법: ${x.w}` : "",
      ...Object.values(x.add || {}).filter(v => v && v.t && !v.del).sort((a, b) => a.at - b.at).map(v => `보탠 생각: ${v.t}`)].filter((l, i) => l || i === 1).join("\n");   // 아이 이름은 넣지 않아요
  },
  async tap(e){
    const t = e.target, q = s => t.closest(s);
    if (q("[data-x]")) return $("#mdG2").hidden = true;
    for (const s of [".g2-emo button", "#g2P button"]){ const b = q(s); if (b) return [...b.parentNode.children].forEach(x => x.classList.toggle("on", x === b)); }
    if (q("[data-post]")){ const b = q("[data-post]"); b.disabled = true; try { await this.post(); } finally { b.disabled = false; } return; }
    const c = q(".g2-card"); if (!c) return; const id = c.dataset.id, x = this.ideas().find(z => z.id === id); if (!x) return;
    if (q("[data-add]")) return this.addTo(id);
    if (q("[data-like]")){ const y = this.why(); if (y) return toast(y); await this.save(id, {like: {[ARC.me]: (x.like || {})[ARC.me] ? 0 : 1}}); }
    else if (q("[data-st]")) await this.save(id, {st: q("[data-st]").dataset.st});
    else if (q("[data-dela]")) await this.save(id, {add: {[q("[data-dela]").dataset.dela]: {del: 1, t: ""}}});
    else if (q("[data-del]")){ if (!confirm(`'${x.n}' 아이디어를 지울까요?`)) return; await this.save(id, {del: 1}); }
    else if (q("[data-copy]")) return SCHOOL.copy(this.ask(x), "📋 복사했어요! 클로드에게 붙여 넣으면 돼요");
    else return;
    this.list(true);
  },

  /* ---------- 처음 만들기: 1기와 같은 Firebase에 2기 방을 새로 ---------- */
  cfg(){ const g = f => { try { return JSON.parse(f()); } catch(e){ return null; } };
    return g(() => G2LS.getItem(KEY + ".cfg")) || (g(() => G2LS.raw().getItem("arcade.v1.join")) || {}).c || null; },
  setup(){
    const c = this.cfg(), s = $("#scrSetup"); s.classList.toggle("g2-cfg", !!c);
    $("#suName").placeholder = "예) 6학년 4반";
    if (!$("#g2Su")) s.querySelector(".arc-sub").insertAdjacentHTML("afterend", `<p class="g2-su" id="g2Su"></p>`);
    $("#g2Su").innerHTML = c ? `✅ <b>1기 저장소를 찾았어요.</b> 그 안에 <b>2기 방을 따로</b> 만들어요. 1기 명단·기록·코인은 그대로예요.` : `💡 1기를 쓰던 선생님 컴퓨터에서 열면 저절로 연결돼요. 다른 컴퓨터라면 위 칸에 <b>1기 반 입장 주소</b>를 붙여 넣어 주세요. (연결 정보만 쓰고 1기는 건드리지 않아요)`;
    const sm = $("#suRoster").closest("label").querySelector("small"); sm.textContent = '한 줄에 한 명씩 "번호 이름" · 아직 모르면 비워 두고 나중에 넣어도 돼요';
    if (c){ $("#suCfg").value = JSON.stringify(c); $('#suMode [data-v="cloud"]').click(); }
  }
};

(function(){
  const wrap = (o, k, f) => { const org = o[k]; o[k] = function(...a){ return f.call(this, org, a); }; };
  wrap(Store, "emit", function(f, a){ GEN2.sync(); return f.apply(this, a); });
  wrap(LOBBY, "visGames", function(f, a){ GEN2.sync(); return f.apply(this, a); });
  wrap(LOBBY, "renderGames", function(f, a){ const r = f.apply(this, a); GEN2.slots(); return r; });
  wrap(ARC, "teacher", function(f, a){ GEN2.sync(); return f.apply(this, a); });
  wrap(ARC, "rank", function(f, [g]){ return f.call(this, GAMES.some(x => x.id === g) ? g : LOBBY.rk.g); });
  wrap(ARC, "setup", function(f, a){ const r = f.apply(this, a); GEN2.setup(); return r; });
  /* 🔒 1기 방으로는 들어가지 않아요: 1기 주소를 넣으면 연결 정보만 기억하고 '2기 만들기'로 돌아와요 */
  const only = c => { G2LS.setItem(KEY + ".cfg", JSON.stringify(c)); G2LS.removeItem(KEY + ".join"); location.reload(); return new Promise(() => {}); };
  wrap(Store, "connect", async function(f, a){ const r = await f.apply(this, a); return this.cls && this.cls.g2 ? r : only(a[0]); });
  SCHOOL.pick = o => only(o.c);
  ADMIN.tabs.lib = "📦 1기 게임 불러오기";
  wrap(ADMIN, "render", function(f, [t, b]){ if (t !== "lib") return f.call(this, t, b); this.tab = t; GEN2.renderLib(b); });
  $('#tcTabs [data-t="game"]').insertAdjacentHTML("beforebegin", `<button data-t="lib">📦 1기 게임 불러오기</button>`);
  const sc = $('#tcTabs [data-t="school"]'); if (sc) sc.remove();   // 학교 채널은 1기에서만
  Store.subs.push(() => GEN2.list());
  GEN2.init(GEN2_LIB); GEN2.seg();
  const st = document.createElement("style"); st.textContent = `
.g2-bar{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:0 0 14px;padding:14px 18px;border-radius:20px;background:rgba(18,60,44,.9);border:1px solid rgba(140,233,154,.45)}
.g2-bar .t{flex:1;min-width:200px}.g2-bar .t b{display:block;font:400 22px "Jua",sans-serif;color:#d3f9d8}.g2-bar .t small{font:14px "Gowun Dodum",sans-serif;color:#b2d8c0}.g2-bar i{font-style:normal}
.g2-slots{margin-top:14px}#hmGames[hidden]{display:none}#hmFilter[hidden],#xmBan[hidden]{display:none!important}
.g2-slot{min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:22px;border:2px dashed rgba(200,220,255,.38);background:rgba(20,24,60,.55);color:#dfe6ff;cursor:pointer;font:400 18px "Jua",sans-serif}
.g2-slot:hover,.g2-slot:focus-visible{background:rgba(60,70,140,.6);border-color:#ffe066}.g2-slot b{font-weight:400}.g2-slot small{font:14px "Gowun Dodum",sans-serif;color:#b9c3ea}.g2-slot .pl{font-size:38px;line-height:1;color:#ffe066}.g2-slot .f{font-size:40px;line-height:1.1}
.g2-slot.mk{border-style:solid;border-color:#ffc078;background:rgba(90,50,20,.75)}
.g2-lib{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:8px;margin-bottom:16px}.g2-lib .r{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12)}.g2-lib .r[hidden]{display:none}.g2-lib .r.on{border-color:#8ce99a;background:rgba(80,200,120,.14)}
.g2-lib .f{font-size:30px}.g2-lib .i{flex:1;min-width:0}.g2-lib .i b{display:block;font:400 17px "Jua",sans-serif}.g2-lib .i small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:13px "Gowun Dodum",sans-serif;color:#c5bfe6}.g2-lib button{flex:none}
.g2-in{width:100%;box-sizing:border-box;margin:6px 0;padding:11px 13px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.28);color:#fff;font:16px "Gowun Dodum",sans-serif}.g2-in::placeholder{color:#a9a2d0}
#mdG2{z-index:950}.g2-box{width:min(640px,100%);max-height:90vh;display:flex;flex-direction:column;border-radius:24px;background:#1b1547;border:1px solid rgba(255,255,255,.16);color:#fff;overflow:hidden}
.g2-top{position:relative;padding:18px 60px 12px 20px}.g2-top h2{margin:0;font:400 25px "Jua",sans-serif;color:#ffe066}.g2-top p{margin:3px 0 0;font:14px "Gowun Dodum",sans-serif;color:#cfc6f5}.g2-x{position:absolute;right:14px;top:14px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:16px;cursor:pointer}
.g2-body{overflow-y:auto;padding:4px 16px 18px;overscroll-behavior:contain}
.g2-new{padding:12px 14px;border-radius:16px;background:rgba(255,224,102,.1);border:1px solid rgba(255,224,102,.4);margin-bottom:12px}.g2-new summary{cursor:pointer;font:400 18px "Jua",sans-serif;color:#ffe066;min-height:32px}
.g2-emo{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.g2-emo button{width:44px;height:44px;border-radius:12px;border:2px solid transparent;background:rgba(255,255,255,.09);font-size:23px;cursor:pointer}.g2-emo button.on{border-color:#ffe066;background:rgba(255,224,102,.2)}
.g2-card{padding:14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.13);margin-bottom:10px}.g2-card.make{border-color:#ffc078}.g2-card.done{border-color:#8ce99a}
.g2-card .h{display:flex;align-items:center;gap:10px}.g2-card .h>.f{font-size:32px}.g2-card .h>div{flex:1;min-width:0}.g2-card .h b{font:400 20px "Jua",sans-serif;overflow-wrap:anywhere}.g2-card .h small{display:block;font:13px "Gowun Dodum",sans-serif;color:#b9b0dd}.g2-card .st{flex:none;font:13px "Jua",sans-serif;padding:4px 10px;border-radius:99px;background:rgba(255,255,255,.12)}
.g2-card p{margin:8px 0 0;font:16px/1.5 "Gowun Dodum",sans-serif;overflow-wrap:anywhere}.g2-card .w{color:#ffe9a8}.g2-card ul{list-style:none;margin:10px 0 0;padding:8px 12px;border-radius:12px;background:rgba(0,0,0,.2)}.g2-card li{font:15px/1.6 "Gowun Dodum",sans-serif;overflow-wrap:anywhere}.g2-card li b{color:#a5d8ff}.g2-card li button{border:0;background:none;color:#b9b0dd;padding:4px 10px;cursor:pointer}
.g2-card .ad{display:flex;gap:8px;align-items:center}.g2-card .ad .g2-in{flex:1;min-width:0}.g2-card .ad button{flex:none}.g2-card .bt{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.g2-su{padding:11px 14px;border-radius:14px;background:rgba(80,200,120,.16);border:1px solid rgba(140,233,154,.5);color:#d3f9d8;font:15px/1.6 "Gowun Dodum",sans-serif}
#scrSetup.g2-cfg #suCfgBox,#scrSetup.g2-cfg #suHow{display:none!important}`;
  document.head.appendChild(st);
})();
