"use strict";
/* ---------------- constants ---------------- */
const DOMAINS = {
  1:{name:"Solution Design & Architecture", w:17},
  2:{name:"Claude Models, Prompting & Context Engineering", w:13},
  3:{name:"Integration", w:19},
  4:{name:"Evaluation, Testing & Optimization", w:16},
  5:{name:"Governance, Safety & Risk Management", w:14},
  6:{name:"Stakeholder Communication & Lifecycle Management", w:14},
  7:{name:"Developer Productivity & Operational Enablement", w:7},
};
const EXAM_COUNTS = {1:11,2:8,3:12,4:10,5:9,6:9,7:4}; // = 63
const EXAM_MINUTES = 120, PASS = 0.72;
const TYPE_LABEL = {single:"1 đáp án", multi:"Nhiều đáp án", matrix:"Matrix Yes/No", dropdown:"Dropdown ghép loại"};
const LETTERS = "ABCDEFGH";
const BANK = (window.QUESTIONS || []).filter(q => q && q.id);
const BY_ID = Object.fromEntries(BANK.map(q => [q.id, q]));
const EXAMS = (window.EXAMS || []).map(e => e.filter(id => BY_ID[id]));
const OBJECTIVES = {
  "D1.1":"Translate business problems into Claude solutions","D1.2":"End-to-end architectures & feedback loops","D1.3":"Architectural patterns (workflow / agentic / augmented LLM)","D1.4":"Multi-agent systems & orchestration","D1.5":"Decomposition (Claude / systems / humans)","D1.6":"Business value pillars & SLAs",
  "D2.1":"Model selection trade-offs","D2.2":"System prompts, templates, guardrails","D2.3":"Prompting techniques (zero/few-shot, CoT)","D2.4":"Context window & token usage","D2.5":"Prompt reuse (caching, modular prompts, Skills)",
  "D3.1":"Tool/agent configuration & capability bloat","D3.2":"Authentication & authorization gaps","D3.3":"Accuracy–latency trade-offs","D3.4":"Observability & monitoring at scale","D3.5":"RAG chunking & indexing","D3.6":"Retrieval strategy vs data shape","D3.7":"Integration mechanism (MCP, API/CLI, A2A)","D3.8":"Progressive discovery vs monolithic context",
  "D4.1":"Evaluation metrics","D4.2":"Eval datasets & test frameworks","D4.3":"A/B testing & iteration","D4.4":"Diagnosing system issues","D4.5":"Token, latency & cost optimization","D4.6":"Logging & observability tools",
  "D5.1":"Guardrails & safety controls","D5.2":"Risks & failure modes","D5.3":"Human-in-the-loop","D5.4":"Regulatory compliance","D5.5":"Ethical AI (bias, fairness, transparency)",
  "D6.1":"Discovery & requirements","D6.2":"Communicating decisions & trade-offs","D6.3":"Feedback loops, expectations & SLAs","D6.4":"Documentation & implementation guidance","D6.5":"Lifecycle phases & handoff",
  "D7.1":"Configure Claude tools for teams","D7.2":"AI-assisted developer workflows","D7.3":"Debugging & operational issues"
};

/* ---------------- storage (safe) ---------------- */
const KEY = "ccarp-practice-v1";
function load(){ try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } }
let DB = Object.assign({stats:{}, qres:{}, bookmarks:[], wrong:[], seen:{}, history:[], session:null, hideVi:false, theme:null}, load());
DB.qres = DB.qres || {};
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(DB)); }catch(e){} }

/* ---------------- helpers ---------------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function shuffle(a){ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function hl(text, kws){
  let s = esc(text);
  (kws||[]).filter(Boolean).sort((a,b)=>b.length-a.length).forEach(k=>{
    const re = new RegExp("(" + esc(k).replace(/[.*+?^${}()|[\]\\]/g,"\\$&") + ")(?![^<]*>)", "gi");
    s = s.replace(re, '<mark class="kw">$1</mark>');
  });
  return s;
}
function emptyAnswer(q){
  if(q.type==="matrix") return q.statements.map(()=>null);
  if(q.type==="dropdown") return q.items.map(()=>null);
  return [];
}
function isAnswered(q, a){
  if(!a) return false;
  if(q.type==="matrix"||q.type==="dropdown") return a.every(v=>v!==null && v!==undefined && v!=="");
  return a.length>0;
}
function isCorrect(q, a){
  if(!isAnswered(q,a)) return false;
  if(q.type==="single"||q.type==="multi"){
    const x=[...a].sort().join(), y=[...q.answer].sort().join(); return x===y;
  }
  if(q.type==="matrix") return q.statements.every((s,i)=>a[i]===s.answer);
  if(q.type==="dropdown") return q.items.every((it,i)=>Number(a[i])===it.answer);
  return false;
}
function record(q, ok){
  const st = DB.stats[q.domain] || (DB.stats[q.domain] = {ok:0,total:0});
  st.total++; if(ok) st.ok++;
  DB.seen[q.id] = (DB.seen[q.id]||0)+1;
  const r = DB.qres[q.id] || (DB.qres[q.id] = {ok:0,n:0}); r.n++; if(ok) r.ok++;
  const w = new Set(DB.wrong);
  ok ? w.delete(q.id) : w.add(q.id);
  DB.wrong = [...w];
}
function fmtTime(s){ s=Math.max(0,Math.floor(s)); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h? h+":" : "") + String(m).padStart(2,"0")+":"+String(x).padStart(2,"0"); }

/* ---------------- theme / vi ---------------- */
function curTheme(){
  if(DB.theme==="light"||DB.theme==="dark") return DB.theme;
  try{ return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }catch(e){ return "light"; }
}
function applyPrefs(){
  const t = curTheme();
  document.documentElement.setAttribute("data-theme", t);
  document.body.classList.toggle("hide-vi", !!DB.hideVi);
  const vi = $("#viToggle");
  vi.innerHTML = ic("lang") + "<span>VI</span>";
  vi.setAttribute("aria-pressed", String(!DB.hideVi));
  vi.setAttribute("aria-label", DB.hideVi ? "Hiện tiếng Việt" : "Ẩn tiếng Việt");
  const th = $("#themeToggle"), label = t==="dark" ? "Chuyển giao diện sáng" : "Chuyển giao diện tối";
  th.innerHTML = ic(t==="dark" ? "sun" : "moon");
  th.setAttribute("aria-label", label); th.title = label;
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta) meta.content = t==="dark" ? "#1C1B1A" : "#F5F4ED";
}
const FONTS = {
  "Be Vietnam Pro":"Be Vietnam Pro",
  "Inter":"Inter",
  "Lexend":"Lexend",
  "Hệ thống":"Segoe UI"
};
function applyFont(){
  const f = FONTS[DB.font] ? DB.font : "Be Vietnam Pro";
  document.documentElement.style.setProperty("--sans", `"${FONTS[f]}","Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif`);
  const sel = $("#fontPick");
  if(sel){ sel.innerHTML = Object.keys(FONTS).map(k=>`<option ${k===f?"selected":""}>${k}</option>`).join(""); }
}
function setFont(f){ DB.font = f; save(); applyFont(); }
function toggleVi(){ DB.hideVi = !DB.hideVi; save(); applyPrefs(); }
function toggleTheme(){ DB.theme = curTheme()==="dark" ? "light" : "dark"; save(); applyPrefs(); }

/* ---------------- routing ---------------- */
let VIEW = "home", timerHandle = null;
let PF = {domains:new Set(), types:new Set(), objectives:new Set(), source:"all"}; // practice filters
function go(v){ VIEW = v; clearInterval(timerHandle); render(); window.scrollTo(0,0); }
function render(){
  if(!BANK.length){ $("#app").innerHTML = '<div class="panel empty">Không tìm thấy dữ liệu câu hỏi (questions.js).</div>'; return; }
  if(VIEW==="home") return renderHome();
  if(VIEW==="practice-setup") return renderPracticeSetup();
  if(VIEW==="session") return renderSession();
  if(VIEW==="result") return renderResult();
}

/* ---------------- keyboard ---------------- */
document.addEventListener("keydown", e=>{
  if(VIEW!=="session" || !S() || e.target.tagName==="SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
  const q=curQ();
  if(/^[1-5]$/.test(e.key) && (q.type==="single"||q.type==="multi") && +e.key<=q.options.length){ pick(+e.key-1); }
  else if(e.key==="ArrowRight"){ move(1); }
  else if(e.key==="ArrowLeft"){ move(-1); }
  else if(e.key==="Enter"){
    const s=S(); if(s.mode==="exam" && !s.submitted) return move(1);
    if(!revealed(q)) check(); else if(s.idx<s.qs.length-1) move(1);
  }
});
