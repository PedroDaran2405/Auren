(function(){
'use strict';
var root=document.querySelector('.ab');if(!root)return;document.documentElement.classList.add('ab-js');
var $=function(s,c){return Array.prototype.slice.call((c||root).querySelectorAll(s));};
var KEY='auren-blog-leidos',read=[];try{read=JSON.parse(localStorage.getItem(KEY))||[];}catch(e){}

// La categoría activa siempre queda a la vista
var chips=root.querySelector('.ab-chips'),on=chips&&chips.querySelector('[aria-current]');if(on)chips.scrollLeft=on.offsetLeft-chips.clientWidth/2+on.offsetWidth/2;
// Ruta: los artículos que ya terminaste llevan una palomita (solo en este dispositivo)
$('.ab-ruta li').forEach(function(li){if(read.indexOf(+li.dataset.id)>-1){li.classList.add('ab-leido');li.querySelector('span').insertAdjacentHTML('beforeend','<span class="screen-reader-text"> (leído)</span>');}});

var txt=root.querySelector('.ab-txt');if(!txt)return;
// Índice: en celular empieza cerrado
var toc=root.querySelector('.ab-toc'),small=matchMedia('(max-width:1180px)');
if(toc){var fit=function(){toc.open=!small.matches;};fit();small.addEventListener('change',fit);toc.addEventListener('click',function(e){if(e.target.closest('a')&&small.matches)toc.open=false;});}
var links=$('.ab-toc a'),heads=links.map(function(a){return document.getElementById(decodeURIComponent(a.hash.slice(1)));}),bar=document.querySelector('.ab-avance'),id=+root.dataset.id,wait=false,cur=-1;
function move(){wait=false;var r=txt.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.55-r.top)/r.height));bar.style.setProperty('--p',p);
  var k=0;heads.forEach(function(h,i){if(h&&h.getBoundingClientRect().top<innerHeight*.32)k=i;});
  if(k!==cur){if(links[cur]){links[cur].classList.remove('ab-aqui');links[cur].removeAttribute('aria-current');}cur=k;if(links[k]){links[k].classList.add('ab-aqui');links[k].setAttribute('aria-current','true');}}
  if(p>.9&&read.indexOf(id)<0){read.push(id);try{localStorage.setItem(KEY,JSON.stringify(read));}catch(e){}}}
addEventListener('scroll',function(){if(!wait){wait=true;requestAnimationFrame(move);}},{passive:true});addEventListener('resize',move);move();

// Preguntas frecuentes plegables; sin JavaScript se leen completas
$('.rank-math-list-item').forEach(function(it,i){var q=it.querySelector('.rank-math-question'),a=it.querySelector('.rank-math-answer');if(!q||!a)return;
  var b=document.createElement('button');b.type='button';b.textContent=q.textContent.trim();q.textContent='';q.append(b);
  var w=document.createElement('div');w.className='ab-plega';w.id='ab-resp-'+i;a.before(w);w.append(a);b.setAttribute('aria-controls',w.id);
  var set=function(o){it.classList.toggle('ab-abre',o);b.setAttribute('aria-expanded',o);};set(i===0||location.hash==='#'+it.id);b.addEventListener('click',function(){set(!it.classList.contains('ab-abre'));});});

// Copiar enlace
var cp=root.querySelector('[data-ab-copiar]');if(cp)cp.addEventListener('click',function(){var s=cp.parentElement.querySelector('[role=status]'),ok=function(t){s.textContent=t;setTimeout(function(){s.textContent='';},2200);};
  if(navigator.clipboard)navigator.clipboard.writeText(cp.dataset.abCopiar).then(function(){ok('Enlace copiado');},function(){ok('No se pudo copiar');});else ok('Copia el enlace de la barra');});

// Calculadora de interés compuesto
$('[data-ab-calc]').forEach(function(f){
  var money=function(n){return '$'+Math.round(n).toLocaleString('es-MX');},out=function(k){return f.querySelector('[data-r='+k+']');},E=f.elements;
  function calc(){
    ['capital','aporte','tasa','anos'].forEach(function(k){var i=E[k],n=+i.value,t=(i.dataset.pre+n.toLocaleString('es-MX')+(k==='anos'&&n===1?' año':i.dataset.suf));f.querySelector('[data-de='+k+']').textContent=t;i.setAttribute('aria-valuetext',t);i.style.setProperty('--v',(n-i.min)/(i.max-i.min)*100+'%');});
    var c=+E.capital.value,a=+E.aporte.value,m=Math.pow(1+E.tasa.value/100,1/12)-1,y=+E.anos.value,v=c,S=[c],B=[c];
    for(var k=1;k<=y*12;k++){v=v*(1+m)+a;if(k%12===0){S.push(v);B.push(c+a*k);}}
    var top=Math.max(v,1),pt=function(L){return L.map(function(n,i){return (i/y*400).toFixed(1)+' '+(186-n/top*180).toFixed(1);}).join(' L');},put=c+a*12*y;
    out('linea').setAttribute('d','M'+pt(S));out('base').setAttribute('d','M'+pt(B));out('area').setAttribute('d','M0 190 L'+pt(S)+' L400 190Z');
    out('total').textContent=money(v);out('puesto').textContent=money(put);out('crecio').textContent=money(v-put);
  }
  f.addEventListener('input',calc);f.addEventListener('submit',function(e){e.preventDefault();});calc();
});
})();
