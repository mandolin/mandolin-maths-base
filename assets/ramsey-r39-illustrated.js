

(()=>{let active=null,closeTimer=null;
const tip=t=>t.querySelector(".r39-tip");
function reposition(t){let p=tip(t),r=t.getBoundingClientRect(),margin=10,gap=3,W=window.innerWidth,H=window.innerHeight,below=H-r.bottom-margin-gap,above=r.top-margin-gap;
p.style.width=Math.max(0,Math.min(310,W-2*margin))+"px";p.style.maxHeight=Math.max(0,Math.min(H*.7,Math.max(above,below)))+"px";let h=p.getBoundingClientRect().height,w=p.getBoundingClientRect().width,up=below<h&&above>below;
p.style.left=Math.max(margin,Math.min(r.left,W-margin-w))+"px";p.style.top=Math.max(margin,Math.min(up?r.top-gap-h:r.bottom+gap,H-h-margin))+"px";}
function hide(t){if(!t)return;t.dataset.visible="false";t.dataset.pinned="false";t.setAttribute("aria-expanded","false");if(active===t)active=null;}
function show(t,pin=false){clearTimeout(closeTimer);if(active&&active!==t)hide(active);active=t;t.dataset.visible="true";if(pin)t.dataset.pinned="true";t.setAttribute("aria-expanded","true");reposition(t);}
function later(t){clearTimeout(closeTimer);closeTimer=setTimeout(()=>{if(t.dataset.pinned!=="true"&&!t.matches(":hover")&&!t.contains(document.activeElement))hide(t)},180);}
document.querySelectorAll(".r39-token").forEach(t=>{t.addEventListener("mouseenter",()=>show(t));t.addEventListener("mouseleave",()=>later(t));tip(t).addEventListener("mouseenter",()=>clearTimeout(closeTimer));tip(t).addEventListener("mouseleave",()=>later(t));t.addEventListener("focusin",()=>show(t));t.addEventListener("focusout",()=>later(t));t.addEventListener("click",e=>{if(e.target.closest("a")){hide(t);return}if(t.dataset.pinned==="true"){hide(t)}else show(t,true);});t.addEventListener("keydown",e=>{if(e.target!==t)return;if(e.key==="Enter"||e.key===" "){e.preventDefault();if(t.dataset.pinned==="true")hide(t);else show(t,true)}if(e.key==="Escape"){e.preventDefault();hide(t);t.blur()}})});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active){let a=active;hide(a);a.blur()}});document.addEventListener("pointerdown",e=>{if(active&&!active.contains(e.target))hide(active)});window.addEventListener("resize",()=>{if(active)reposition(active)});window.addEventListener("scroll",()=>{if(active)reposition(active)},{passive:true,capture:true});})();

