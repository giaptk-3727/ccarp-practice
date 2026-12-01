"use strict";
/* ---------------- knowledge URLs (#/kien-thuc[/D3.8[/vi-du]]) + scroll-spy for the reading page ---------------- */
let kSpy = null; // IntersectionObserver for the open reading page

const kHash = (code, sec) => "#/kien-thuc" + (code ? "/" + code : "") + (code && sec ? "/" + sec : "");
function parseKnowledgeHash(h){
  const m = /^#\/kien-thuc(?:\/(D\d\.\d+))?(?:\/([a-z-]+))?\/?$/.exec(h || "");
  return m ? {code: m[1] && kByCode(m[1]) ? m[1] : null, sec: m[2] || null} : null;
}
function setKnowledgeUrl(url, push){
  if(location.hash === url) return;
  try{ push ? history.pushState(null, "", url) : history.replaceState(null, "", url); }catch(e){ /* file:// or sandbox: ignore */ }
}

/* open the index (code = null) or an objective page, optionally scrolled to a section */
function openKnowledge(code, sec, push = true){
  KF.open = code || null; VIEW = "knowledge"; clearInterval(timerHandle);
  setKnowledgeUrl(kHash(KF.open, sec), push);
  render();
  if(sec && document.getElementById(sec)) document.getElementById(sec).scrollIntoView();
  else window.scrollTo(0, 0);
  startKnowledgeSpy();
}
function goSection(id){
  const el = document.getElementById(id); if(!el) return;
  setKnowledgeUrl(kHash(KF.open, id), false);
  markSection(id);
  el.scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
}
function markSection(id){
  document.querySelectorAll(".ktoc a").forEach(a => a.classList.toggle("on", a.dataset.sec === id));
}

/* highlight the section being read and keep the URL in sync while scrolling */
function startKnowledgeSpy(){
  if(kSpy){ kSpy.disconnect(); kSpy = null; }
  if(!KF.open || !("IntersectionObserver" in window)) return;
  const secs = [...document.querySelectorAll(".kread section[id]")]; if(!secs.length) return;
  const visible = new Set();
  kSpy = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id));
    const cur = secs.find(s => visible.has(s.id)); if(!cur || VIEW !== "knowledge") return;
    markSection(cur.id);
    setKnowledgeUrl(kHash(KF.open, cur.id), false);
  }, {rootMargin: "-80px 0px -55% 0px"});
  secs.forEach(s => kSpy.observe(s));
}

/* back / forward / manual URL edits */
function routeFromUrl(){
  const r = parseKnowledgeHash(location.hash);
  if(r){ openKnowledge(r.code, r.sec, false); return true; }
  if(VIEW === "knowledge"){ VIEW = "home"; render(); window.scrollTo(0, 0); }
  return false;
}
window.addEventListener("popstate", routeFromUrl);
window.addEventListener("hashchange", routeFromUrl);
