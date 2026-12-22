(()=>{
const $=s=>document.querySelector(s),cfg=window.AUREON;
document.querySelectorAll('[data-git]').forEach(a=>{if(/^https:\/\/github\.com\//.test(cfg.github))a.href=cfg.github;else a.hidden=true});
$('#network').textContent=cfg.network;$('#address').textContent=cfg.wallet;
if(cfg.support&&cfg.support.startsWith("https://")){
 const extra=document.createElement("a");extra.className="git";extra.textContent="Поддержать проект ↗";extra.href=cfg.support;extra.target="_blank";extra.rel="noopener";extra.style.marginRight="12px";document.querySelector(".support .git").before(extra);
}
if(!cfg.wallet||!cfg.network)$('.wallet').style.display='none';
$('#copy').onclick=async()=>{let b=$('#copy');try{await navigator.clipboard.writeText(cfg.wallet);b.textContent='Скопировано ✓'}catch{let r=document.createRange();r.selectNodeContents($('#address'));let s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Нажми Ctrl+C'}setTimeout(()=>b.textContent='Скопировать адрес',2400)};
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)};
})();