/* Responsive navigation and compact language switch */
(()=>{
const nav=document.querySelector('.navbar'), header=document.querySelector('.header'), lang=document.getElementById('cgLanguage');
if(!nav||!header||!lang)return;
const style=document.createElement('style');
style.textContent=`
.cg-menu-toggle{display:none}
#cgLanguage{min-width:46px!important;padding:7px 10px!important;line-height:1.4!important;font-weight:800!important;justify-content:center;align-items:center}
@media(max-width:600px){
.header{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:space-between!important;direction:ltr!important;gap:8px!important;padding:10px 4%!important}
.header .logo{order:0!important;white-space:nowrap!important;flex-shrink:0}
.header .navbar{display:flex!important;position:static!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:flex-end!important;gap:8px!important;width:auto!important;direction:ltr!important}
.header .navbar #cgLanguage{display:inline-flex!important;order:0!important}
.header .navbar .cg-menu-toggle{display:inline-flex!important;order:1!important;align-items:center;justify-content:center;width:43px;height:40px;border:1px solid #79dca0;border-radius:12px;background:#173b29;color:#fff;cursor:pointer}
.cg-menu-toggle span{display:block;width:21px;height:2px;background:currentColor;border-radius:3px;box-shadow:0 -6px currentColor,0 6px currentColor}
.header .navbar>a{display:none!important}
.header .navbar.cg-open>a{display:block!important;direction:rtl;text-align:start;white-space:normal;padding:11px 15px;border-radius:10px}
html[lang=en] .header .navbar.cg-open>a{direction:ltr}
.header .navbar.cg-open{position:static!important}
.header .navbar.cg-open>a{position:relative}
.header .navbar.cg-open .cg-links{display:flex}
.cg-links{display:none;position:absolute;top:100%;right:4%;width:min(280px,92vw);padding:10px;background:#0c1d13;border:1px solid #416b2c;border-radius:15px;box-shadow:0 12px 28px #0008;flex-direction:column;gap:3px;z-index:1001}
.header .navbar.cg-open .cg-links>a{display:block!important;direction:rtl;text-align:start;white-space:normal;padding:11px 15px;border-radius:10px}
html[lang=en] .header .navbar.cg-open .cg-links>a{direction:ltr}
}
@media(min-width:601px){.cg-menu-toggle{display:none!important}.cg-links{display:contents}}
`;
document.head.append(style);
const links=document.createElement('div');links.className='cg-links';links.id='cgMenuLinks';
[...nav.querySelectorAll(':scope > a')].forEach(a=>links.append(a));nav.append(links);
const btn=document.createElement('button');btn.type='button';btn.className='cg-menu-toggle';btn.innerHTML='<span aria-hidden="true"></span>';btn.setAttribute('aria-controls','cgMenuLinks');btn.setAttribute('aria-expanded','false');nav.append(btn);
function label(){btn.setAttribute('aria-label',document.documentElement.lang==='en'?'Menu':'القائمة');}
function close(){nav.classList.remove('cg-open');btn.setAttribute('aria-expanded','false');}
btn.addEventListener('click',()=>{const open=nav.classList.toggle('cg-open');btn.setAttribute('aria-expanded',String(open));});
links.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
document.addEventListener('click',e=>{if(!nav.contains(e.target))close();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
matchMedia('(max-width:600px)').addEventListener('change',close);
function languageLabel(){const en=document.documentElement.lang==='en';const value=en?'AR':'EN';if(lang.textContent!==value)lang.textContent=value;lang.title=en?'Switch to Arabic':'Switch to English';label();}
languageLabel();lang.addEventListener('click',languageLabel);
new MutationObserver(languageLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();