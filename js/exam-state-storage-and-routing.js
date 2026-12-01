"use strict";
/* ---------------- constants (from data/exam-blueprint-v1-1.json via questions.js) ---------------- */
const BP = window.BLUEPRINT || {domains:{}, objectives:{}, items:70, minutes:120, pass:0.72};
const DOMAINS = Object.fromEntries(Object.entries(BP.domains).map(([d,o])=>[d,{name:o.name, w:o.weight}]));
const EXAM_COUNTS = Object.fromEntries(Object.entries(BP.domains).map(([d,o])=>[d,o.per_exam]));
const EXAM_ITEMS = BP.items, EXAM_MINUTES = BP.minutes, PASS = BP.pass;
const MAX_WEIGHT = Math.max(...Object.values(DOMAINS).map(o=>o.w), 1);
const TYPE_LABEL = {single:"1 đáp án", multi:"Nhiều đáp án"};
const LETTERS = "ABCDEFGH";
const BANK = (window.QUESTIONS || []).filter(q => q && q.id && TYPE_LABEL[q.type] && hasObjective(q.objective));
const BY_ID = Object.fromEntries(BANK.map(q => [q.id, q]));
const EXAMS = (window.EXAMS || []).map(e => e.filter(id => BY_ID[id]));
const OBJECTIVES = BP.objectives;
function hasObjective(code){ return Object.prototype.hasOwnProperty.call(BP.objectives, code); }
const KNOWLEDGE = window.KNOWLEDGE || [];

/* ---------------- storage (safe) ---------------- */
const KEY = "ccarp-practice-v1.1"; // v1.1 bank: new ids, progress from the old bank is not mixed in
function load(){ try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } }
let DB = Object.assign({stats:{}, qres:{}, bookmarks:[], wrong:[], seen:{}, history:[], session:null, hideVi:false, theme:null}, load());
DB.qres = DB.qres || {};
// drop persisted references to questions that no longer exist (bank rebuilt / ids renamed)
if(DB.session && !(DB.session.qs||[]).every(id => BY_ID[id])) DB.session = null;
DB.wrong = (DB.wrong||[]).filter(id => BY_ID[id]);
DB.bookmarks = (DB.bookmarks||[]).filter(id => BY_ID[id]);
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
function emptyAnswer(){ return []; }
function isAnswered(q, a){ return !!a && a.length>0; }
function isCorrect(q, a){
  if(!isAnswered(q,a)) return false;
  return [...a].sort().join() === [...q.answer].sort().join();
}
/* stem text with optional ``` fenced artifact blocks → escaped HTML with <pre> */
function richText(text){
  return String(text ?? "").split("```").map((part,i)=>{
    if(i%2===0) return `<span class="prose">${esc(part.replace(/^\n+|\n+$/g,""))}</span>`;
    return `<pre class="artifact"><code>${esc(part.replace(/^(json|ya?ml|text|txt|log|bash|sh|diff|js|python|toml|ini|csv|md)?\n/i,"").replace(/\n+$/,""))}</code></pre>`;
  }).join("");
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
  $("#navKnowledge").innerHTML = ic("book") + '<span class="hide-xs">Kiến thức</span>';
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
function go(v){
  if(v!=="knowledge" && location.hash.startsWith("#/kien-thuc")) history.pushState(null, "", location.pathname + location.search); // leave knowledge URL
  VIEW = v; clearInterval(timerHandle); render(); window.scrollTo(0,0);
}
function render(){
  if(!BANK.length){ $("#app").innerHTML = '<div class="panel empty">Không tìm thấy dữ liệu câu hỏi (questions.js).</div>'; return; }
  if(VIEW==="home") return renderHome();
  if(VIEW==="practice-setup") return renderPracticeSetup();
  if(VIEW==="session") return renderSession();
  if(VIEW==="result") return renderResult();
  if(VIEW==="knowledge") return renderKnowledge();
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
