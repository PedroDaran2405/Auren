/* Auren · detalles del encabezado de cristal. Sin este archivo el encabezado sigue funcionando. */
(function(){
'use strict';
var head=document.getElementById('masthead'),body=document.body;
if(!head||!body.classList.contains('auren-cristal'))return;
function el(t,c,x){var e=document.createElement(t);e.className=c||'';if(x!==undefined)e.textContent=x;return e;}

// Más denso al bajar
var low=null;function scroll(){var n=scrollY>24;if(n!==low){low=n;body.classList.toggle('ae-baja',n);}}
addEventListener('scroll',scroll,{passive:true});scroll();

var bar=head.querySelector('.site-header-container');
if(bar&&matchMedia('(hover:hover)').matches){
  // Luz que sigue al cursor
  bar.prepend(el('span','ae-luz'));
  bar.addEventListener('pointermove',function(e){var r=bar.getBoundingClientRect();bar.style.setProperty('--mx',e.clientX-r.left+'px');bar.style.setProperty('--my',e.clientY-r.top+'px');bar.style.setProperty('--on',1);});
  bar.addEventListener('pointerleave',function(){bar.style.setProperty('--on',0);});
  // Pastilla que se desliza entre opciones
  var menu=document.getElementById('primary-menu');
  if(menu){
    var host=menu.parentElement;host.style.position='relative';var p2=el('span','ae-pastilla');host.prepend(p2);
    menu.addEventListener('pointerover',function(e){var li=e.target.closest('#primary-menu>li');if(!li)return;var a=li.querySelector(':scope>a');if(!a)return;var r=a.getBoundingClientRect(),h=host.getBoundingClientRect(),x=r.left-h.left;
      if(p2.style.opacity!=='1'){p2.style.transition='opacity .3s';p2.style.transform='translateX('+x+'px)';p2.style.width=r.width+'px';p2.offsetWidth;p2.style.transition='';}
      p2.style.transform='translateX('+x+'px)';p2.style.width=r.width+'px';p2.style.opacity='1';});
    menu.addEventListener('pointerleave',function(){p2.style.opacity='0';});
  }
}

// Nivel: porcentaje y ficha con lo que falta. El componente se vuelve a pintar solo, por eso se observa.
function level(w){
  var l=w.querySelector('.auren-gami__level');if(!l||l.dataset.ae)return;l.dataset.ae='1';
  var info=l.querySelector('.auren-gami__info'),track=l.querySelector('.auren-gami__track'),text=l.title||'';
  if(track&&info)info.append(el('span','ae-pct',Math.round(+track.getAttribute('aria-valuenow')||0)+'%'));
  if(!text)return;l.removeAttribute('title');
  var card=el('div','ae-ficha'),next=text.match(/^Siguiente nivel:\s*([^.]+)\./),n=text.match(/([\d.,]+)\s*\/\s*([\d.,]+)\s*([^.]*)/);card.setAttribute('aria-hidden','true');
  if(next){card.append(el('small','','Siguiente nivel'),el('b','',next[1]));}
  var line=el('p');
  if(next&&n&&text.indexOf(' / ')===text.lastIndexOf(' / ')){line.append(el('strong','',n[1]),' de '+n[2]+' '+n[3].trim());}
  else line.textContent=next?text.slice(next[0].length).trim():text;
  if(line.textContent)card.append(line);l.append(card);
}
document.querySelectorAll('#header-aside [data-auren-gami]').forEach(function(w){level(w);new MutationObserver(function(){level(w);}).observe(w,{childList:true});});
})();
