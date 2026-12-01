"use strict";

/* ---------------- session view ---------------- */
function S(){ return DB.session; }
function curQ(){ return BY_ID[S().qs[S().idx]]; }
function answerOf(q){ return S().answers[q.id] || emptyAnswer(q); }
function revealed(q){ const s=S(); return s.submitted || !!s.revealed[q.id]; }

function renderSession(){
  const s = S(); if(!s){ go("home"); return; }
  const q = curQ(); const a = answerOf(q); const rv = revealed(q);
  const exam = s.mode==="exam" && !s.submitted;
  const fav = DB.bookmarks.includes(q.id);
  const need = q.answer.length;
  let body = q.type==="multi" ? `<div class="howmany">${ic("list")} Chọn ${need} đáp án <span class="vi">/ Select ${need}</span></div>` : "";
  body += q.options.map((o,i)=>{
    const sel = a.includes(i), right = q.answer.includes(i);
    let cls = "opt"; if(rv){ if(right) cls+=" right"; else if(sel) cls+=" wrong"; } else if(sel) cls+=" sel";
    const en = rv && right ? hl(o.en, q.keywords) : esc(o.en);
    return `<button class="${cls}" ${rv?"disabled":""} onclick="pick(${i})"><span class="k">${LETTERS[i]}</span><span><span class="tx">${en}</span><span class="tx vi">${esc(o.vi)}</span></span></button>`;
  }).join("");
  let feedback = "";
  if(rv){
    const ok = isCorrect(q,a), e = q.explain||{};
    feedback = `<div class="result-banner ${ok?"ok":"no"}" role="status">${ok?ic("check")+" Chính xác":ic("x")+(isAnswered(q,a)?" Chưa đúng":" Chưa trả lời")}</div>
    <div class="explain">
      <h4><i>1</i>Đáp án</h4><p>${hl(e.answer_vi,q.keywords)}</p>
      <h4><i>2</i>Vì sao đúng</h4><p>${esc(e.why_correct_vi)}</p>
      <h4><i>3</i>Vì sao các lựa chọn khác sai</h4><p>${esc(e.why_wrong_vi)}</p>
      <h4><i>4</i>Khái niệm cốt lõi</h4><p>${esc(e.concept_vi)}</p>
      <h4><i>5</i>Mẹo / bẫy thường gặp</h4><p>${esc(e.tip_vi)}</p>
      <div class="src">${esc(q.objective)} · ${esc(OBJECTIVES[q.objective]||"")} · ${esc(q.topic||"")} · ${esc(q.id)} · <a href="#" onclick="openKnowledge('${q.objective}');return false">Ôn mục tiêu này</a></div>
    </div>`;
  }
  const last = s.idx === s.qs.length-1;
  const nextBtn = `<button class="btn primary" onclick="move(1)">Câu sau ${ic("right")}</button>`;
  let nav = `<button class="btn" onclick="move(-1)" ${s.idx===0?"disabled":""} aria-label="Câu trước">${ic("left")}<span class="hide-sm">Câu trước</span></button>`;
  if(exam){
    const flagged = s.flags.includes(q.id);
    nav += `<span class="grp"><button class="btn" onclick="toggleFlag()" aria-pressed="${flagged}" aria-label="Đánh dấu xem lại" style="${flagged?"color:var(--warn);border-color:var(--warn)":""}">${ic("flag")}<span class="hide-sm">${flagged?"Bỏ đánh dấu":"Đánh dấu"}</span></button>
      ${last?`<button class="btn primary" onclick="submitExam()">${ic("send")} Nộp bài</button>`:nextBtn}</span>`;
  } else if(!rv){
    nav += `<button class="btn primary" onclick="check()" ${isAnswered(q,a)?"":"disabled"}>${ic("check")} Kiểm tra</button>`;
  } else {
    nav += last ? (s.mode==="practice" && !s.submitted ? `<button class="btn primary" onclick="finishPractice()">${ic("check")} Hoàn thành</button>` : `<button class="btn primary" onclick="go('result')">Về kết quả</button>`)
                : nextBtn;
  }
  const answeredN = s.qs.filter(id=>isAnswered(BY_ID[id], s.answers[id])).length;
  const pal = s.qs.map((id,i)=>{
    const qq=BY_ID[id], aa=s.answers[id]; let c="";
    if(revealed(qq)) c = isCorrect(qq,aa)?"r-ok":"r-no"; else if(isAnswered(qq,aa)) c="ans";
    if(i===s.idx) c+=" cur"; if(s.flags.includes(id)) c+=" flag";
    return `<button class="${c}" onclick="jump(${i})" aria-label="Câu ${i+1}">${i+1}</button>`;
  }).join("");
  $("#app").innerHTML = `
  <div class="examhead">
    <div class="ttl"><b>${esc(s.title)}${s.submitted?' <span class="pill '+(s.correct/s.qs.length>=PASS?"ok":"no")+'">Xem lại</span>':""}</b>
      <div class="prog"><div class="bar"><div style="width:${answeredN/s.qs.length*100}%"></div></div><span class="kbd">${answeredN}/${s.qs.length} đã trả lời</span></div></div>
    <div class="right">${exam?`<div class="timer" id="timer" role="timer"></div>`:""}<button class="btn sm" onclick="go('home')">${ic("home")} Trang chủ</button></div>
  </div>
  <div class="layout">
    <article class="qcard">
      <div class="qmeta"><span class="tag q">Câu ${s.idx+1}/${s.qs.length}</span><span class="tag" title="${esc(OBJECTIVES[q.objective]||"")}">${esc(q.objective)} · ${esc(DOMAINS[q.domain].name)}</span><span class="tag">${TYPE_LABEL[q.type]}</span>
        <button class="star ${fav?"on":""}" aria-pressed="${fav}" onclick="toggleBm()">${ic("star")}${fav?"Đã lưu":"Lưu câu"}</button></div>
      <div class="stem">${richText(q.q_en)}</div>
      <div class="stem-vi vi">${esc(q.q_vi)}</div>
      ${body}
      ${feedback}
      <div class="navrow">${nav}</div>
    </article>
    <aside class="side">
      <div class="label">Danh sách câu</div>
      <div class="pal">${pal}</div>
      <div class="legend"><span><i class="sw"></i>Chưa làm</span><span><i class="sw ans"></i>Đã trả lời</span><span><i class="sw fl"></i>Đánh dấu</span>${s.mode!=="exam"||s.submitted?'<span><i class="sw ok"></i>Đúng</span><span><i class="sw no"></i>Sai</span>':""}</div>
      ${exam?`<button class="btn primary" style="width:100%;margin-top:16px" onclick="submitExam()">${ic("send")} Nộp bài</button>`:""}
    </aside>
  </div>`;
  if(exam){ tick(); clearInterval(timerHandle); timerHandle = setInterval(tick, 1000); }
}
function tick(){
  const s=S(); if(!s||s.submitted) return clearInterval(timerHandle);
  const left = s.duration - (Date.now()-s.start)/1000;
  const el = $("#timer"); if(el){ el.innerHTML = ic("clock") + fmtTime(left); el.classList.toggle("low", left<600); }
  if(left<=0){ clearInterval(timerHandle); alert("Hết giờ! Bài thi sẽ được nộp."); submitExam(true); }
}
function setAns(v){ const q=curQ(); S().answers[q.id]=v; save(); renderSession(); }
function pick(i){
  const q=curQ(); if(revealed(q)) return;
  let a = answerOf(q).slice();
  if(q.type==="single") a=[i];
  else { a.includes(i) ? a=a.filter(x=>x!==i) : (a.length<q.answer.length ? a.push(i) : (a.shift(), a.push(i))); }
  setAns(a);
}
function move(d){ const s=S(); s.idx=Math.min(s.qs.length-1,Math.max(0,s.idx+d)); save(); renderSession(); window.scrollTo(0,0); }
function jump(i){ S().idx=i; save(); renderSession(); window.scrollTo(0,0); }
function toggleFlag(){ const s=S(), id=curQ().id; s.flags = s.flags.includes(id)? s.flags.filter(x=>x!==id) : [...s.flags,id]; save(); renderSession(); }
function toggleBm(){ const id=curQ().id; DB.bookmarks = DB.bookmarks.includes(id)? DB.bookmarks.filter(x=>x!==id) : [...DB.bookmarks,id]; save(); renderSession(); }
function check(){ const q=curQ(), a=answerOf(q); if(!isAnswered(q,a)) return; S().revealed[q.id]=true; record(q,isCorrect(q,a)); save(); renderSession(); }
function finishPractice(){ const s=S(); s.submitted=true; s.correct=s.qs.filter(id=>isCorrect(BY_ID[id],s.answers[id])).length; s.end=Date.now(); save(); go("result"); }
function submitExam(force){
  const s=S();
  if(!force){
    const un = s.qs.filter(id=>!isAnswered(BY_ID[id], s.answers[id])).length;
    if(!confirm(un? `Còn ${un} câu chưa trả lời. Nộp bài?` : "Nộp bài?")) return;
  }
  clearInterval(timerHandle);
  s.submitted=true; s.end=Date.now();
  s.correct = 0;
  s.qs.forEach(id=>{ const q=BY_ID[id], ok=isCorrect(q,s.answers[id]); if(ok) s.correct++; record(q,ok); });
  DB.history.push({at:s.end, correct:s.correct, total:s.qs.length, used:Math.min(s.duration,(s.end-s.start)/1000), title:s.title, examNo: s.examNo ?? null});
  save(); go("result");
}

/* ---------------- result ---------------- */
function renderResult(){
  const s=S(); if(!s){ go("home"); return; }
  const total=s.qs.length, pct=s.correct/total, pass=pct>=PASS;
  const per={}; s.qs.forEach(id=>{ const q=BY_ID[id]; const p=per[q.domain]||(per[q.domain]={ok:0,n:0}); p.n++; if(isCorrect(q,s.answers[id])) p.ok++; });
  const rows=Object.keys(per).sort().map(d=>{ const p=per[d], r=Math.round(p.ok/p.n*100); return `<tr><td><b>D${d}</b> · ${DOMAINS[d].name}</td><td class="num">${p.ok}/${p.n}</td><td style="width:32%"><div class="bar"><div style="width:${r}%;background:${r>=PASS*100?"var(--ok)":"var(--bad)"}"></div></div></td><td class="num" style="font-weight:700;color:${r>=PASS*100?"var(--ok)":"var(--bad)"}">${r}%</td></tr>`; }).join("");
  const list=s.qs.map((id,i)=>{ const q=BY_ID[id], ok=isCorrect(q,s.answers[id]); return `<tr class="click" tabindex="0" onclick="reviewAt(${i})" onkeydown="if(event.key==='Enter')reviewAt(${i})"><td class="num">${i+1}</td><td style="color:${ok?"var(--ok)":"var(--bad)"}" aria-label="${ok?"Đúng":"Sai"}">${ic(ok?"check":"x")}</td><td>D${q.domain}</td><td>${TYPE_LABEL[q.type]}</td><td>${esc(q.topic||"")}</td></tr>`; }).join("");
  const used = s.mode==="exam" ? fmtTime(Math.min(s.duration,(s.end-s.start)/1000)) : fmtTime((s.end-s.start)/1000);
  const p100 = Math.round(pct*100);
  $("#app").innerHTML = `<section class="panel">
    <div class="res-top">
      <div class="ring" style="--p:${p100};--c:${pass?"var(--ok)":"var(--bad)"}"><div><div><b>${p100}%</b><small>${s.correct}/${total} đúng</small></div></div></div>
      <div class="res-info">
        <h1 style="margin:0">${esc(s.title||"Kết quả")}</h1>
        <div><span class="pill ${pass?"ok":"no"}">${pass?"ĐẬU":"CHƯA ĐẬU"}</span></div>
        <div class="kbd">${ic("clock")} ${used} · ngưỡng đậu ${PASS*100}% · điểm quy đổi ước tính ≈ ${Math.round(100+pct*900)}/1000</div>
      </div>
      <div class="res-acts"><button class="btn primary" onclick="reviewAt(0)">${ic("book")} Xem lại & giải thích</button><button class="btn" onclick="startExam()">${ic("rotate")} Đề mới</button><button class="btn" onclick="go('home')">${ic("home")} Trang chủ</button></div>
    </div>
  </section>
  <section class="panel section">
    <h2>Theo domain</h2>
    <div class="tscroll"><table class="t"><tbody>${rows}</tbody></table></div>
  </section>
  <section class="panel section">
    <h2>Từng câu</h2>
    <div class="tscroll"><table class="t"><thead><tr><th class="num">#</th><th></th><th>Domain</th><th>Dạng</th><th>Chủ đề</th></tr></thead><tbody>${list}</tbody></table></div>
    <p class="kbd" style="margin-top:12px">Bấm vào một câu để xem lại. Điểm quy đổi chỉ là ước tính tuyến tính; đề thật dùng thang điểm riêng (đậu ở 720/1000).</p>
  </section>`;
}
function reviewAt(i){ S().idx=i; save(); go("session"); }
