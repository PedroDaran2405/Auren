(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],cfg=window.aurenRutas||{};
const usd=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('es-MX');
const guardar=(paso,valor)=>fetch(cfg.url,{method:'POST',credentials:'same-origin',body:new URLSearchParams({action:'auren_rutas',nonce:cfg.nonce,paso,valor})}).then(r=>r.json()).then(j=>{if(!j.success)throw 0;return j.data});
const falla=el=>{let p=$('.au-error',el);if(!p){p=document.createElement('p');p.className='au-error';p.setAttribute('role','alert');el.append(p)}p.textContent='No se pudo guardar. Recarga la página e intenta otra vez.'};

function pasos(w){
  const pinta=d=>{let n=0,ahora=false;$$('.au-paso',w).forEach(li=>{const ok=d.hechos.includes(li.dataset.paso);if(ok)n++;li.classList.toggle('es-hecho',ok);li.classList.toggle('es-ahora',!ok&&!ahora);if(!ok)ahora=true;
      const b=$('.au-hecho',li);if(b){b.setAttribute('aria-pressed',ok);$('span',b).textContent=ok?'Hecho':'Ya lo hice'}});
    w.dataset.camino=d.camino;$('[data-hechos]',w).textContent=n;$('.au-pasos__barra',w).setAttribute('aria-valuenow',n);barra(n);$('.au-pasos__fin',w).hidden=n<5;
    $$('[data-si]',w).forEach(a=>a.hidden=a.dataset.si!==(d.camino||'propio'))};
  const barra=n=>$$('.au-pasos__barra i',w).forEach((i,k)=>i.classList.toggle('es-lleno',k<n));
  barra(+$('[data-hechos]',w).textContent);
  const manda=(p,v,li)=>{li.setAttribute('aria-busy','true');guardar(p,v).then(d=>{$('.au-error',li)?.remove();pinta(d)}).catch(()=>falla($('.au-paso__c',li))).finally(()=>li.removeAttribute('aria-busy'))};
  $$('.au-hecho',w).forEach(b=>b.addEventListener('click',()=>{const li=b.closest('.au-paso');if(!li.hasAttribute('aria-busy'))manda(li.dataset.paso,b.getAttribute('aria-pressed')==='true'?'0':'1',li)}));
  $$('[name=au-camino]',w).forEach(r=>r.addEventListener('change',()=>manda('camino',r.value,r.closest('.au-paso'))));
}

function tabs(w){const t=$$('[role=tab]',w),ir=(b,f)=>{t.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on});if(f)b.focus()};
  t.forEach((b,i)=>{b.addEventListener('click',()=>ir(b));b.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();ir(t[(i+k+t.length)%t.length],1)}})});
  if($('#t-iphone',w)){const u=navigator.userAgent;ir($('#t-'+(/Android/.test(u)?'android':/iPhone|iPad/.test(u)?'iphone':/Mac/.test(u)?(navigator.maxTouchPoints>1?'iphone':'mac'):/Windows/.test(u)?'windows':'iphone')))}}

const sims={
  copia(v,r){const cap=v.capital,m=Math.max(v.mov,-v.freno),paro=v.mov<-v.freno;
    r('est',usd(10000*(1+v.mov/100)));r('estp',(v.mov>0?'+':v.mov<0?'−':'')+Math.abs(v.mov)+'%',v.mov);r('tu',usd(cap*(1+m/100)));r('tup',(m>0?'+':m<0?'−':'')+Math.abs(m)+'%',m);
    r('frase',paro?`La estrategia siguió bajando, pero tu límite detuvo la copia cerca de −${v.freno}%. Perdiste ${usd(-cap*m/100)}.`:m<0?`Tu cuenta baja en la misma proporción: ${usd(-cap*m/100)} menos.`:m>0?`Tu cuenta sube en la misma proporción: ${usd(cap*m/100)} más.`:'Sin movimiento, tu cuenta se queda igual.');
    return{capital:usd(cap),mov:(v.mov>0?'+':v.mov<0?'−':'')+Math.abs(v.mov)+'%',freno:v.freno+'%'}},
  fondeo(v,r){const d=Math.floor(5/v.riesgo+1e-9),t=Math.floor(10/v.riesgo+1e-9),f=n=>'<i></i>'.repeat(n),s=n=>n===1?'1 pérdida':n+' pérdidas seguidas';
    r('dia',usd(v.cuenta*.05));r('tot',usd(v.cuenta*.1));r('diat',s(d)+' en un día');r('tott',s(t)+' en total');r('diaf',f(d),0,1);r('totf',f(t),0,1);
    r('frase',`Con ${v.riesgo}% arriesgas ${usd(v.cuenta*v.riesgo/100)} en cada operación. ${v.riesgo>=2?'Una mala racha corta te deja fuera.':v.riesgo<=.5?'Tienes mucho espacio para equivocarte y seguir.':'Tienes espacio para una mala racha normal.'}`);
    return{cuenta:usd(v.cuenta),riesgo:v.riesgo+'%'}}};
function sim(w){const f=sims[w.dataset.sim],I=$$('[data-i]',w),go=()=>{const v={};I.forEach(i=>{v[i.dataset.i]=+i.value;i.style.setProperty('--p',(i.value-i.min)/(i.max-i.min)*100+'%')});
    const o=f(v,(k,t,s,h)=>{const e=$(`[data-r=${k}]`,w);h?e.innerHTML=t:e.textContent=t;if(s!==undefined&&!h)e.className=s<0?'es-baja':s>0?'es-sube':''});
    I.forEach(i=>{$(`[data-o=${i.dataset.i}]`,w).textContent=o[i.dataset.i];i.setAttribute('aria-valuetext',o[i.dataset.i])})};I.forEach(i=>i.addEventListener('input',go));go()}

function inicio(r=document){
  const una=(s,f)=>$$(s,r).forEach(e=>{if(!e.dataset.listo){e.dataset.listo=1;f(e)}});
  una('.au-pasos',pasos);una('[data-tabs]',tabs);una('[data-sim]',sim);
  una('[data-revision]',w=>w.addEventListener('change',()=>{const n=$$('input',w),k=n.filter(i=>i.checked).length;w.classList.toggle('es-listo',k===n.length);$('[data-fin]',w).textContent=k===n.length?'Listo. Ya puedes hacer tu depósito con calma.':`Llevas ${k} de ${n.length}.`}));
  una('[data-aviso]',b=>b.addEventListener('click',()=>{b.disabled=true;guardar('aviso',b.dataset.aviso).then(()=>{$('span',b).textContent='Estás en la lista';$('.au-i',b).innerHTML='<path d="M4.5 12.5l5 5L19.5 7"/>'}).catch(()=>{b.disabled=false;falla(b.parentElement)})}));
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',()=>inicio()):inicio();
window.addEventListener('elementor/frontend/init',()=>window.elementorFrontend?.hooks?.addAction('frontend/element_ready/global',s=>inicio(s[0])));
})();
