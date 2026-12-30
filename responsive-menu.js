/* Responsive navigation: compact on phones only */
(()=>{
const nav=document.querySelector('.navbar'), lang=document.getElementById('cgLanguage');
if(!nav||!lang)return;
const style=document.createElement('style');
style.textContent=`
.cg-menu-toggle{display:none}
@media (max-width:600px){
.header{display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:space-between!important;gap:8px!important}
.header .navbar{display:flex!important;align-items:center!important;justify-content:flex-end!important;flex-wrap:wrap!important;gap:8px!important;width:auto!important}
.header .navbar .cg-menu-toggle{display:inline-flex!important;align-items:center;justify-content:center;border:1px solid #79dca0;border-radius:12px;background:#173b29;color:#fff;font-size:24px;line-height:1;padding:7px 12px;cursor:pointer}
.header .navbar>a{display:none!important}
.header .navbar.cg-open>a{display:block!important;width:100%;padding:10px 14px;text-align:start}
.header .navbar.cg-open{width:100%!important}
.header .navbar #cgLanguage{display:inline-flex!important;order:0}
.header .navbar .cg-menu-toggle{order:1}
.header .navbar.cg-open>a{order:2}
}
@media (min-width:601px){.cg-menu-toggle{display:none!important}}
`;
document.head.append(style);
const btn=document.createElement('button');btn.type='button';btn.className='cg-menu-toggle';btn.textContent='☰';btn.setAttribute('aria-label','القائمة');btn.setAttribute('aria-expanded','false');nav.append(btn);
lang.setAttribute('title','Change language / تغيير اللغة');
function close(){nav.classList.remove('cg-open');btn.setAttribute('aria-expanded','false');btn.textContent='☰';}
btn.addEventListener('click',()=>{const open=nav.classList.toggle('cg-open');btn.setAttribute('aria-expanded',String(open));btn.textContent=open?'×':'☰';});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
const media=matchMedia('(max-width:600px)');media.addEventListener('change',close);
})();
