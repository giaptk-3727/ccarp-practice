"use strict";
/* ---------------- home ---------------- */
const accColor = p => p===null ? "var(--dim)" : p>=PASS*100 ? "var(--ok)" : "var(--bad)";
function renderHome(){
  const counts = {}; BANK.forEach(q=>counts[q.domain]=(counts[q.domain]||0)+1);
  const typeCounts = {}; BANK.forEach(q=>typeCounts[q.type]=(typeCounts[q.type]||0)+1);
  const seenN = BANK.filter(q=>DB.seen[q.id]).length;
  const s = DB.session;
  const resume = s && !s.submitted ? `<div class="banner" role="status">
      <span class="msg">${ic(s.mode==="exam"?"clock":"book")} Bạn đang có một ${s.mode==="exam"?"đề thi thử":"phiên luyện tập"} dở · ${Object.keys(s.answers).length}/${s.qs.length} câu</span>
      <span class="acts"><button class="btn sm primary" onclick="go('session')">${ic("play")} Tiếp tục</button><button class="btn sm" onclick="abandon()">Bỏ</button></span></div>` : "";
  const domRows = Object.entries(DOMAINS).map(([d,o])=>{
    const st = DB.stats[d]||{ok:0,total:0}, p = st.total ? Math.round(st.ok/st.total*100) : null;
    return `<div class="dom"><span class="code">D${d}</span><span class="nm">${o.name}</span><span class="meta">${o.w}% đề · ${counts[d]||0} câu</span>
      <div class="bars">${p===null ? `<span class="kbd">Chưa làm câu nào</span>`
        : `<div class="bar" title="Tỉ lệ đúng ${st.ok}/${st.total}"><div style="width:${p}%;background:${accColor(p)}"></div></div><span class="acc" style="color:${accColor(p)}">${p}%</span>`}</div></div>`;
  }).join("");
  const feats = [
    ["lang", `<b>${BANK.length} câu</b> tiếng Anh theo phong cách đề thật, kèm bản dịch tiếng Việt`],
    ["bulb", "Giải thích tiếng Việt 5 phần cho từng câu"],
    ["highlight", "Từ khoá trong đáp án đúng được tô đỏ"],
    ["layers", `Đúng hình thức đề mới: câu tình huống, ghi rõ chọn mấy đáp án · 1 đáp án (${typeCounts.single||0}), nhiều đáp án (${typeCounts.multi||0})`],
    ["file", "Nhiều câu kèm log, trace, config, ADR để suy luận như đề thật"],
    ["book", `Ôn nhanh ${KNOWLEDGE.length} mục tiêu: ý chính, bảng tình huống → chọn gì, bẫy hay gặp`],
    ["filter", "Lọc theo domain, mục tiêu, dạng câu khi luyện"],
    ["chart", "Thống kê đúng/sai theo domain để biết phần cần ôn"],
  ].map(([i,t])=>`<li><span class="ic">${ic(i)}</span><span>${t}</span></li>`).join("");
  const hist = (DB.history||[]).slice(-10).reverse().map(h=>{ const ok = h.correct/h.total>=PASS;
    return `<tr><td>${new Date(h.at).toLocaleString("vi-VN")}</td><td>${esc(h.title||"Đề thi thử")}</td><td class="num">${h.correct}/${h.total}</td><td class="num">${Math.round(h.correct/h.total*100)}%</td><td><span class="pill ${ok?"ok":"no"}">${ok?"ĐẬU":"TRƯỢT"}</span></td><td class="num">${fmtTime(h.used)}</td></tr>`; }).join("");
  $("#app").innerHTML = `
  ${resume}
  <section class="panel hero">
    <div>
      <span class="eyebrow">${ic("award")} Exam Guide v1.1 · đề từ 07/12/2026</span>
      <h1>Luyện thi CCAR-P</h1>
      <p class="lead">${BANK.length} câu hỏi song ngữ Anh–Việt theo ${Object.keys(OBJECTIVES).length} mục tiêu của Exam Guide v1.1, có giải thích chi tiết. Bạn đã làm ${seenN}/${BANK.length} câu.</p>
      <div class="cta">
        <button class="btn primary lg" onclick="startExam()">${ic("play")} Thi thử ngẫu nhiên</button>
        <button class="btn lg" onclick="go('practice-setup')">${ic("target")} Luyện theo chủ đề</button>
        <button class="btn lg" onclick="openKnowledge(null)">${ic("book")} Ôn kiến thức</button>
      </div>
    </div>
    <div class="stats3">
      <div class="stat"><span class="ic">${ic("file")}</span><div><b>${EXAM_ITEMS} câu</b><span>mỗi đề · đề thật có 10 câu không tính điểm</span></div></div>
      <div class="stat"><span class="ic">${ic("clock")}</span><div><b>${EXAM_MINUTES} phút</b><span>thời gian làm bài</span></div></div>
      <div class="stat"><span class="ic">${ic("award")}</span><div><b>72%</b><span>ngưỡng đậu (720/1000)</span></div></div>
    </div>
  </section>

  <div class="sec-head"><h2>Ôn nhanh</h2></div>
  <div class="tiles">
    <button class="tile" onclick="startList('wrong')" ${DB.wrong.length?"":"disabled"}><div class="top"><span class="ic">${ic("rotate")}</span><span class="count">${DB.wrong.length}</span></div><b>Làm lại câu sai</b><span>Ôn những câu bạn đang trả lời sai</span></button>
    <button class="tile" onclick="startList('bookmarks')" ${DB.bookmarks.length?"":"disabled"}><div class="top"><span class="ic">${ic("star")}</span><span class="count">${DB.bookmarks.length}</span></div><b>Câu đã lưu</b><span>Các câu khó bạn đánh dấu sao</span></button>
    <button class="tile" onclick="openKnowledge(null)"><div class="top"><span class="ic">${ic("book")}</span><span class="count">${KNOWLEDGE.length}</span></div><b>Ôn kiến thức</b><span>Ý chính và bẫy đề theo từng mục tiêu</span></button>
    <button class="tile" onclick="startExam()"><div class="top"><span class="ic">${ic("clock")}</span></div><b>Đề ngẫu nhiên</b><span>${EXAM_ITEMS} câu, ưu tiên câu ít gặp</span></button>
  </div>

  ${examCards()}

  <div class="grid2 section" style="margin-top:36px">
    <section class="panel">
      <h2>Tiến độ theo domain</h2>
      <p class="kbd" style="margin:-6px 0 6px">Tỉ trọng trong đề thật · số câu trong ngân hàng · tỉ lệ đúng của bạn (mốc ${PASS*100}%)</p>
      ${domRows}
      <details class="obj" style="margin-top:14px"><summary>${ic("right")} Độ bao phủ theo ${Object.keys(OBJECTIVES).length} mục tiêu của Exam Guide</summary>${objectiveTable()}</details>
    </section>
    <section class="panel">
      <h2>Có gì trong bộ ôn</h2>
      <ul class="feat">${feats}</ul>
    </section>
  </div>

  ${hist?`<section class="panel section"><h2>Lịch sử thi thử</h2><div class="tscroll"><table class="t"><thead><tr><th>Thời điểm</th><th>Đề</th><th class="num">Đúng</th><th class="num">%</th><th>Kết quả</th><th class="num">Thời gian</th></tr></thead><tbody>${hist}</tbody></table></div></section>`:""}
  <div style="margin-top:20px;text-align:right"><button class="btn sm ghost" onclick="resetAll()">${ic("trash")} Xoá toàn bộ tiến độ</button></div>`;
}
function examCards(){
  if(!EXAMS.length) return "";
  const cards = EXAMS.map((ids,k)=>{
    const hs = (DB.history||[]).filter(h=>h.examNo===k);
    const best = hs.length ? Math.round(Math.max(...hs.map(h=>h.correct/h.total))*100) : null;
    const st = best===null ? `<span class="state">Chưa làm</span>` : `<span class="state ${best>=PASS*100?"ok":"no"}">${best>=PASS*100?"Đậu":"Chưa đậu"}</span>`;
    const body = best===null
      ? `<span class="go">${ic("play")} Bắt đầu làm</span><span>${EXAM_ITEMS} câu · ${EXAM_MINUTES} phút</span>`
      : `<span class="big" style="color:${accColor(best)}">${best}%</span><div class="bar"><div style="width:${best}%;background:${accColor(best)}"></div></div><span>Điểm cao nhất · ${hs.length} lượt</span>`;
    return `<button class="tile exam" onclick="startFixed(${k})"><div class="top"><span class="no">Đề ${k+1}</span>${st}</div>${body}</button>`;
  }).join("");
  return `<div class="sec-head"><h2>Bộ đề cố định</h2><p>${EXAMS.length} đề × ${EXAM_ITEMS} câu · không trùng câu · đúng tỉ trọng domain</p></div>
    <div class="tiles">${cards}</div>`;
}
function objectiveTable(){
  const rows = Object.entries(OBJECTIVES).map(([code,name])=>{
    const qs = BANK.filter(q=>q.objective===code);
    let ok=0,n=0; qs.forEach(q=>{ const r=DB.qres[q.id]; if(r){ ok+=r.ok; n+=r.n; } });
    const p = n? Math.round(ok/n*100) : null;
    return `<tr class="click" tabindex="0" onclick="practiceObjective('${code}')" onkeydown="if(event.key==='Enter')practiceObjective('${code}')"><td><b>${code}</b></td><td>${esc(name)}</td><td class="num">${qs.length}</td><td class="num">${ok}/${n}</td><td class="num" style="color:${accColor(p)};font-weight:700">${p===null?"–":p+"%"}</td></tr>`;
  }).join("");
  return `<div class="tscroll"><table class="t" style="margin-top:10px"><thead><tr><th>Mã</th><th>Mục tiêu</th><th class="num">Câu</th><th class="num">Đúng/lượt</th><th class="num">%</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="kbd">Bấm vào một dòng để luyện riêng mục tiêu đó.</p>`;
}
function practiceObjective(code){ PF = {domains:new Set(), types:new Set(), objectives:new Set([code]), source:"all"}; go('practice-setup'); }
function startFixed(k){
  if(DB.session && !DB.session.submitted && !confirm("Bỏ phiên đang làm dở và bắt đầu đề mới?")) return;
  newSession("exam", EXAMS[k].slice(), "Đề " + (k+1));
  DB.session.examNo = k; save();
}
function resetAll(){ if(!confirm("Xoá toàn bộ thống kê, câu sai, câu đã lưu và lịch sử?")) return; const keep={hideVi:DB.hideVi,theme:DB.theme,font:DB.font}; DB=Object.assign({stats:{},qres:{},bookmarks:[],wrong:[],seen:{},history:[],session:null},keep); save(); render(); }
function abandon(){ DB.session=null; save(); render(); }

/* ---------------- session creation ---------------- */
function newSession(mode, ids, title){
  DB.session = {mode, title, qs:ids, idx:0, answers:{}, revealed:{}, flags:[], start:Date.now(), duration: mode==="exam"? EXAM_MINUTES*60 : 0, submitted:false};
  save(); go("session");
}
function startExam(){
  if(DB.session && !DB.session.submitted && !confirm("Bỏ phiên đang làm dở và bắt đầu đề mới?")) return;
  let ids = [];
  for(const [d,n] of Object.entries(EXAM_COUNTS)){
    const pool = shuffle(BANK.filter(q=>q.domain==d)).sort((a,b)=>(DB.seen[a.id]||0)-(DB.seen[b.id]||0)); // ưu tiên câu ít gặp
    ids.push(...pool.slice(0,n).map(q=>q.id));
  }
  newSession("exam", shuffle(ids), "Đề ngẫu nhiên");
}
function startList(which){
  const ids = (which==="wrong"?DB.wrong:DB.bookmarks).filter(id=>BY_ID[id]);
  if(!ids.length) return;
  newSession("practice", shuffle(ids), which==="wrong"?"Làm lại câu sai":"Câu đã lưu");
}
function renderPracticeSetup(){
  const chip = (on, label, fn) => `<button class="chip ${on?"on":""}" aria-pressed="${on}" onclick="${fn}">${label}</button>`;
  const pool = practicePool();
  $("#app").innerHTML = `<section class="panel">
    <h1>Luyện tập theo chủ đề</h1>
    <p class="muted" style="margin:-4px 0 4px">Xem đáp án và giải thích ngay sau mỗi câu. Bỏ trống một nhóm = lấy tất cả.</p>
    <div class="fgroup"><div class="label">Domain</div>
    <div class="filters">${Object.entries(DOMAINS).map(([d,o])=>chip(PF.domains.has(+d), "D"+d+" · "+o.name, `togF('domains',${d})`)).join("")}</div></div>
    <div class="fgroup"><div class="label">Mục tiêu đề thi${PF.domains.size?"":" · chọn domain để thu gọn"}</div>
    <div class="filters">${Object.entries(OBJECTIVES).filter(([c])=>!PF.domains.size||PF.domains.has(+c[1])).map(([c,n])=>chip(PF.objectives.has(c), c+" · "+n, `togF('objectives','${c}')`)).join("")}</div></div>
    <div class="fgroup"><div class="label">Dạng câu</div>
    <div class="filters">${Object.entries(TYPE_LABEL).map(([t,l])=>chip(PF.types.has(t), l, `togF('types','${t}')`)).join("")}</div></div>
    <div class="fgroup"><div class="label">Nguồn câu</div>
    <div class="filters">${[["all","Tất cả"],["new","Chưa làm"],["wrong","Đang sai"],["bookmarks","Đã lưu"]].map(([k,l])=>chip(PF.source===k,l,`setSrc('${k}')`)).join("")}</div></div>
    <div style="margin-top:26px;padding-top:20px;border-top:1px solid var(--line);display:flex;gap:10px;align-items:center;flex-wrap:wrap">
      <button class="btn primary lg" onclick="startPractice()" ${pool.length?"":"disabled"}>${ic("play")} Bắt đầu · ${pool.length} câu</button>
      <button class="btn lg" onclick="go('home')">Quay lại</button>
      <span class="kbd">Phím tắt: 1–5 chọn đáp án · Enter kiểm tra / câu tiếp · ← → chuyển câu</span>
    </div></section>`;
}
function togF(k,v){ PF[k].has(v)?PF[k].delete(v):PF[k].add(v); renderPracticeSetup(); }
function setSrc(k){ PF.source=k; renderPracticeSetup(); }
function practicePool(){
  return BANK.filter(q=>(!PF.domains.size||PF.domains.has(q.domain)) && (!PF.types.size||PF.types.has(q.type)) && (!PF.objectives.size||PF.objectives.has(q.objective))
    && (PF.source==="all" || (PF.source==="new" && !DB.seen[q.id]) || (PF.source==="wrong" && DB.wrong.includes(q.id)) || (PF.source==="bookmarks" && DB.bookmarks.includes(q.id))));
}
function startPractice(){ const ids = practicePool().map(q=>q.id); if(ids.length) newSession("practice", shuffle(ids), "Luyện tập"); }
