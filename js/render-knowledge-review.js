"use strict";
/* ---------------- knowledge review: index page + one reading page per exam objective ---------------- */
let KF = {open:null, q:""}; // open = objective code shown on the reading page, q = index search text

const ANSWER_TIPS = [
  ["Tìm ràng buộc cứng trước", "Vùng lưu trữ dữ liệu, SLA, trần chi phí, hành động không hoàn tác được, nghĩa vụ tuân thủ loại phương án trước mọi tiêu chí khác."],
  ["Đáp án đúng thường có đánh đổi", "Phương án tuyên bố đạt mọi yêu cầu mà không mất gì gần như luôn là bẫy."],
  ["Sửa cơ chế, đừng giảm tần suất", "Tăng timeout, bớt retry, nâng ngưỡng chỉ làm lỗi hiếm hơn; idempotency key, schema, allow-list mới chặn tận gốc."],
  ["Kiểm soát bằng code hơn lời dặn", "Điều phải đúng mọi lần thì dùng hook, deny rule, schema, phân quyền — không dựa vào câu dặn trong prompt hay mức tự tin model tự báo."],
  ["Chặn trước hành động không đảo ngược", "Audit log chỉ đủ cho thay đổi sửa lại được; trừ tiền, xoá dữ liệu, gửi ra ngoài cần cổng duyệt trước."],
  ["Đừng làm quá tay", "Duyệt mọi tool call, chặn mọi nội dung hay gỡ hết tool đều sai — đáp án tốt giữ được luồng hợp lệ."],
  ["Đo đúng thứ đề hỏi", "Đề nói groundedness thì đo groundedness, nói chi phí thì đo chi phí — không chọn metric dễ đo nhất."],
  ["Câu hỏi \"trước khi…\"", "Thường đáp án là xác định yêu cầu, tiêu chí thành công, ranh giới; dashboard, runbook, đào tạo là bước sau."],
  ["Người giữ trách nhiệm", "Quyết định tác động lớn và quyết định merge code thuộc về người; AI phân tích, đề xuất."],
];
const SECTIONS = [["y-chinh","Ý chính"],["chon-gi","Gặp tình huống này → chọn gì"],["vi-du","Ví dụ minh hoạ"],["bay","Bẫy hay gặp"],["luyen","Luyện mục tiêu này"]];

function objectiveStats(code){
  const qs = BANK.filter(q=>q.objective===code);
  let ok=0, n=0; qs.forEach(q=>{ const r=DB.qres[q.id]; if(r){ ok+=r.ok; n+=r.n; } });
  return {count:qs.length, p: n ? Math.round(ok/n*100) : null};
}
const kByCode = code => KNOWLEDGE.find(k=>k.objective===code);
const domainOf = code => +code.slice(1, code.indexOf("."));
const norm = s => String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").toLowerCase();

/* ---------- index ---------- */
function knowledgeRows(d){
  const q = norm(KF.q);
  return KNOWLEDGE.filter(k=>domainOf(k.objective)===d)
    .filter(k=>!q || norm([k.objective,k.title_vi,k.summary_vi,OBJECTIVES[k.objective]].join(" ")).includes(q))
    .map(k=>{ const st = objectiveStats(k.objective);
      return `<button class="krow" onclick="openKnowledge('${k.objective}')">
        <span class="kcode">${k.objective.slice(1)}</span>
        <span class="kmain"><b>${esc(k.title_vi)}</b><span>${esc(k.summary_vi)}</span></span>
        <span class="kside">${st.count} câu${st.p===null?"":` · <i style="color:${accColor(st.p)}">${st.p}%</i>`}${ic("right")}</span></button>`; }).join("");
}
function renderKnowledgeIndex(){
  const groups = Object.entries(DOMAINS).map(([d,o])=>{
    const rows = knowledgeRows(+d); if(!rows) return "";
    return `<section class="kdomain"><header><span class="kdl">Domain ${d}</span><h2>${esc(o.name)}</h2><span class="kdm">${KNOWLEDGE.filter(k=>domainOf(k.objective)===+d).length} mục tiêu · ${o.w}% đề</span></header>${rows}</section>`;
  }).join("") || `<p class="empty">Không có mục tiêu nào khớp “${esc(KF.q)}”.</p>`;
  $("#app").innerHTML = `
  <div class="kindex">
    <nav class="crumb"><a href="#" onclick="go('home');return false">Trang chủ</a>${ic("right")}<span>Kiến thức CCAR-P</span></nav>
    <h1 class="ktitle">Kiến thức CCAR-P</h1>
    <span class="eyebrow">Exam Guide v1.1 · đề từ 07/12/2026</span>
    <div class="kstats"><span>${ic("book")} <b>${KNOWLEDGE.length}</b> mục tiêu</span><span>${ic("layers")} <b>7</b> domain</span><span>${ic("file")} <b>${BANK.length}</b> câu luyện</span></div>
    <div class="ksearch">${ic("filter")}<input id="kq" type="search" placeholder="Tìm mục tiêu: cache, injection, ADR, idempotency…" value="${esc(KF.q)}" oninput="KF.q=this.value;renderKnowledgeList()" aria-label="Tìm mục tiêu"></div>
    <section class="kformat-card">
      <h2>Đề thi gồm những gì</h2>
      <div class="kformat">
        <div><b>${EXAM_ITEMS}</b><span>câu, trong đó 10 câu thử không tính điểm</span></div>
        <div><b>${EXAM_MINUTES}′</b><span>có giám thị</span></div>
        <div><b>720</b><span>điểm đậu / thang 100–1000</span></div>
        <div><b>1 dạng</b><span>trắc nghiệm theo tình huống, ghi rõ chọn mấy đáp án</span></div>
      </div>
      <details class="ktips-d"><summary>${ic("right")} ${ANSWER_TIPS.length} mẹo chọn đáp án khi phân vân</summary>
      <ol class="ktips">${ANSWER_TIPS.map(([t,d])=>`<li><b>${t}.</b> ${d}</li>`).join("")}</ol></details>
    </section>
    <div id="klist">${groups}</div>
  </div>`;
}
function renderKnowledgeList(){
  const el = $("#klist"); if(!el) return;
  el.innerHTML = Object.entries(DOMAINS).map(([d,o])=>{ const rows = knowledgeRows(+d);
    return rows ? `<section class="kdomain"><header><span class="kdl">Domain ${d}</span><h2>${esc(o.name)}</h2><span class="kdm">${o.w}% đề</span></header>${rows}</section>` : ""; }).join("")
    || `<p class="empty">Không có mục tiêu nào khớp “${esc(KF.q)}”.</p>`;
}

/* ---------- reading page ---------- */
function knowledgeSidebar(cur){
  const d = domainOf(cur);
  return Object.entries(DOMAINS).map(([dd,o])=>{
    const items = KNOWLEDGE.filter(k=>domainOf(k.objective)===+dd);
    const open = +dd===d;
    return `<details class="kside-d" ${open?"open":""}><summary><span>D${dd} · ${esc(o.name)}</span><small>${items.length}</small></summary>
      ${items.map(k=>`<a href="${kHash(k.objective)}" class="${k.objective===cur?"on":""}" onclick="openKnowledge('${k.objective}');return false"><i>${k.objective.slice(1)}</i>${esc(k.title_vi)}</a>
        ${k.objective===cur?`<div class="ktoc">${SECTIONS.map(([id,t])=>`<a href="${kHash(cur,id)}" data-sec="${id}" onclick="goSection('${id}');return false">${t}</a>`).join("")}</div>`:""}`).join("")}
    </details>`;
  }).join("");
}
function renderKnowledgeDetail(k){
  const st = objectiveStats(k.objective), d = domainOf(k.objective);
  const i = KNOWLEDGE.indexOf(k), prev = KNOWLEDGE[i-1], next = KNOWLEDGE[i+1];
  const pts = (k.key_points_vi||[]).map(x=>`<li>${ic("check")}<span>${esc(x)}</span></li>`).join("");
  const rows = (k.choose_table||[]).map(r=>`<tr><td>${esc(r.situation_vi)}</td><td>${esc(r.choose_vi)}</td></tr>`).join("");
  const exs = (k.examples||[]).map((e,j)=>`<article class="kex"><div class="kex-h"><span>Ví dụ ${j+1}</span><b>${esc(e.title_vi)}</b></div>
      <div class="kex-s">${richText(e.scenario_vi)}</div><div class="kex-a"><span class="kex-l">${ic("bulb")} Phân tích</span>${esc(e.analysis_vi)}</div></article>`).join("");
  const traps = (k.traps_vi||[]).map(x=>`<li>${ic("x")}<span>${esc(x)}</span></li>`).join("");
  $("#app").innerHTML = `
  <div class="kpage">
    <aside class="knav"><a href="${kHash()}" class="kback" onclick="openKnowledge(null);return false">${ic("list")} Tất cả mục tiêu</a>${knowledgeSidebar(k.objective)}</aside>
    <article class="kread">
      <nav class="crumb"><a href="${kHash()}" onclick="openKnowledge(null);return false">Kiến thức</a>${ic("right")}<span>Domain ${d} · ${esc(DOMAINS[d].name)}</span></nav>
      <div class="kover">Domain ${d} · Mục tiêu ${k.objective.slice(1)}</div>
      <h1 class="ktitle">${esc(k.title_vi)}</h1>
      <p class="klede">${esc(k.summary_vi)}</p>
      <div class="kchips"><span>${esc(OBJECTIVES[k.objective]||"")}</span><span>${st.count} câu luyện</span>${st.p===null?"":`<span style="color:${accColor(st.p)}">Đúng ${st.p}%</span>`}</div>
      <section class="kbox" id="y-chinh"><h2>Đọc xong bạn nắm được</h2><ul class="kcheck">${pts}</ul></section>
      ${rows?`<section id="chon-gi"><h2>Gặp tình huống này → chọn gì</h2><div class="tscroll"><table class="kt"><thead><tr><th>Khi đề cho</th><th>Chọn</th></tr></thead><tbody>${rows}</tbody></table></div></section>`:""}
      ${exs?`<section id="vi-du"><h2>Ví dụ minh hoạ</h2>${exs}</section>`:""}
      <section id="bay"><h2>Bẫy hay gặp</h2><ul class="ktraps">${traps}</ul></section>
      <section class="kcta" id="luyen"><div><b>Luyện ${st.count} câu mục tiêu ${k.objective.slice(1)}</b><span>Xem đáp án và giải thích ngay sau mỗi câu.</span></div>
        <button class="btn primary lg" onclick="practiceObjective('${k.objective}')" ${st.count?"":"disabled"}>${ic("play")} Bắt đầu luyện</button></section>
      <nav class="kpn">${prev?`<a href="${kHash(prev.objective)}" onclick="openKnowledge('${prev.objective}');return false"><small>${ic("left")} Trước</small><b>${prev.objective.slice(1)} · ${esc(prev.title_vi)}</b></a>`:"<span></span>"}
        ${next?`<a href="${kHash(next.objective)}" class="nx" onclick="openKnowledge('${next.objective}');return false"><small>Tiếp ${ic("right")}</small><b>${next.objective.slice(1)} · ${esc(next.title_vi)}</b></a>`:""}</nav>
    </article>
  </div>`;
}
function renderKnowledge(){ const k = KF.open && kByCode(KF.open); return k ? renderKnowledgeDetail(k) : renderKnowledgeIndex(); }
