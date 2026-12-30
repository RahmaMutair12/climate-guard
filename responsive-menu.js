/* Header controls */
(()=>{
const nav=document.getElementById('cgMenuLinks'),btn=document.querySelector('.cg-menu-toggle'),lang=document.getElementById('cgLanguage');
if(!nav||!btn||!lang)return;
function close(){nav.classList.remove('cg-open');btn.setAttribute('aria-expanded','false');}
btn.addEventListener('click',()=>{const open=nav.classList.toggle('cg-open');btn.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!btn.contains(e.target))close();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
matchMedia('(max-width:600px)').addEventListener('change',close);
function label(){const en=document.documentElement.lang==='en';const v=en?'AR':'EN';if(lang.textContent!==v)lang.textContent=v;lang.setAttribute('aria-label',en?'Switch to Arabic':'Switch to English');btn.setAttribute('aria-label',en?'Menu':'القائمة');}
label();new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
/* Return to the actual beginning of the page. */
document.querySelectorAll('a[href="#home"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(location.hash!=='#home')history.pushState(null,'','#home');window.scrollTo({top:0,behavior:'smooth'});}));
