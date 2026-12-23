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

// Barra lateral: misma luz y misma pastilla, en vertical
var dock=document.querySelector('body>.buddypanel'),dm=document.getElementById('buddypanel-menu');
if(dock&&dm&&matchMedia('(hover:hover)').matches){
  dock.addEventListener('pointermove',function(e){var r=dock.getBoundingClientRect();dock.style.setProperty('--mx',e.clientX-r.left+'px');dock.style.setProperty('--my',e.clientY-r.top+'px');dock.style.setProperty('--on',1);});
  dock.addEventListener('pointerleave',function(){dock.style.setProperty('--on',0);});
  var v=el('span','ae-pastilla-v'),box=dm.parentElement;box.style.position='relative';box.prepend(v);
  // Rayita de luz: sigue a la opción bajo el cursor y vuelve a la página activa
  var ry=el('span','ae-raya'),act=dm.querySelector(':scope>.current-menu-item:not(.bb-menu-section)');box.prepend(ry);dock.classList.add('ae-con-raya');
  var raya=function(li){if(!li){ry.style.opacity='0';return;}var t='translateY('+(li.offsetTop+(li.querySelector(':scope>a').offsetHeight-22)/2)+'px)';if(ry.style.opacity!=='1'){ry.style.transition='opacity .3s';ry.style.transform=t;ry.offsetWidth;ry.style.transition='';}ry.style.transform=t;ry.style.opacity='1';};
  raya(act);addEventListener('load',function(){if(!dm.matches(':hover'))raya(act);});
  dm.addEventListener('pointerover',function(e){var li=e.target.closest('#buddypanel-menu>li');if(li&&!li.matches('.bb-menu-section')&&li.querySelector(':scope>a'))raya(li);});
  dm.addEventListener('pointerleave',function(){raya(act);});
  dm.addEventListener('focusin',function(e){var li=e.target.closest('#buddypanel-menu>li');if(li&&e.target.matches(':focus-visible'))raya(li);});
  dm.addEventListener('focusout',function(){raya(act);});
  dm.addEventListener('pointerover',function(e){var li=e.target.closest('#buddypanel-menu>li');if(!li)return;if(li.matches('.bb-menu-section,.current-menu-item')){v.style.opacity='0';return;}
    var y='translateY('+li.offsetTop+'px)';if(v.style.opacity!=='1'){v.style.transition='opacity .3s';v.style.transform=y;v.offsetWidth;v.style.transition='';}v.style.transform=y;v.style.opacity='1';});
  dm.addEventListener('pointerleave',function(){v.style.opacity='0';});
}

// Avance del perfil: aro brillante sobre cristal
document.querySelectorAll('.elementor .profile_bit_wrapper--circle').forEach(function(w,n){
  var r=w.querySelector('.progress-bit__ring'),b=w.querySelector('.progress_bit');if(!r||!b)return;
  var p=Math.max(0,Math.min(100,parseFloat(r.dataset.percentage)||0)),id='ae-azul'+(n||'');
  b.insertAdjacentHTML('afterbegin','<svg class="ae-aro" viewBox="0 0 124 124" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1685f0"/><stop offset="1" stop-color="#5fdcff"/></linearGradient></defs><circle class="ae-riel" cx="62" cy="62" r="56"/>'+(p?'<circle class="ae-avance" cx="62" cy="62" r="56" pathLength="100" style="--p:'+p+';stroke:url(#'+id+')"/>':'')+'</svg>');
  w.classList.add('ae-anillo');if(p<100)w.classList.add('ae-falta');
});

// Menú de usuario: se queda abierto mientras el cursor va hacia un submenú, aunque cruce una orilla u otra opción
var uw=head.querySelector('#header-aside .user-wrap'),sub=uw&&uw.querySelector('.sub-menu');
// Rayita de luz del menú de usuario: señala la sección en la que estás y acompaña al cursor
var luz=function(){},uin=uw&&uw.querySelector('.sub-menu-inner');
if(uin){
  var ur=el('span','ae-raya'),aqui=null,largo=0;uin.append(ur);
  uin.querySelectorAll(':scope>li>a[href]').forEach(function(a){
    if(a.closest('.logout-link')||a.origin!==location.origin)return;var ruta=a.pathname.replace(/\/?$/,'/');
    if(ruta.length>largo&&ruta.length>1&&(location.pathname.replace(/\/?$/,'/')).indexOf(ruta)===0){largo=ruta.length;aqui=a.parentElement;}
  });
  if(aqui){aqui.classList.add('ae-aqui');aqui.querySelector(':scope>a').setAttribute('aria-current','page');}
  luz=function(li){li=li||aqui;var a=li&&li.querySelector(':scope>a');if(!a){ur.style.opacity='0';return;}
    var t='translateY('+(li.offsetTop+a.offsetTop*(a.offsetParent===li)+(a.offsetHeight-24)/2)+'px)';if(ur.style.opacity!=='1'){ur.style.transition='opacity .3s';ur.style.transform=t;ur.offsetWidth;ur.style.transition='';}ur.style.transform=t;ur.style.opacity='1';};
  luz();addEventListener('load',function(){luz();});
}
if(uw&&sub&&matchMedia('(hover:hover)').matches){
  uw.classList.add('ae-js');
  var cur=null,off=0,sw=0,pts=[];
  var set=function(li){clearTimeout(sw);sw=0;if(cur===li)return;if(cur)cur.classList.remove('ae-abre');cur=li;if(li)li.classList.add('ae-abre');luz(li);};
  var bit=function(){if(window.jQuery)window.jQuery('.profile_bit.active').trigger('mouseleave');}; // La ventana de perfil no debe quedarse abierta detrás
  var open=function(){clearTimeout(off);if(!uw.classList.contains('ae-on')){uw.classList.add('ae-on');body.classList.add('ae-menu');luz(cur);bit();}};
  var close=function(){uw.classList.remove('ae-on');body.classList.remove('ae-menu');set(null);bit();};
  // ¿El movimiento apunta al submenú abierto?
  var toward=function(){
    var w=cur&&cur.querySelector('.ab-sub-wrapper');if(!w||pts.length<2)return false;
    var r=w.getBoundingClientRect(),a=pts[0],b=pts[pts.length-1];if(performance.now()-b.t>140||b.x>=a.x-1)return false;
    if(b.x<=r.right)return true;
    var y=a.y+(b.y-a.y)*(a.x-r.right)/(a.x-b.x);return y>r.top-40&&y<r.bottom+40;
  };
  var later=function(li){clearTimeout(sw);sw=setTimeout(function(){if(!li.matches(':hover')){sw=0;return;}if(toward())later(li);else set(li);},110);};
  document.addEventListener('pointermove',function(e){if(!uw.classList.contains('ae-on'))return;pts.push({x:e.clientX,y:e.clientY,t:performance.now()});if(pts.length>6)pts.shift();},{passive:true,capture:true});
  uw.addEventListener('pointerenter',open);
  uw.addEventListener('pointerleave',function(){clearTimeout(off);off=setTimeout(close,450);});
  uw.addEventListener('pointerover',function(e){
    if(cur&&cur.contains(e.target)){clearTimeout(sw);sw=0;return;}
    var li=e.target.closest('.sub-menu-inner>li');if(!li)return; // Orillas: no se cierra nada
    if(cur&&toward())later(li);else set(li);
  });
  uw.addEventListener('focusin',function(e){open();var li=e.target.closest('.sub-menu-inner>li');if(li)set(li);});
  uw.addEventListener('focusout',function(e){if(!uw.contains(e.relatedTarget)&&!uw.matches(':hover'))close();});
  uw.addEventListener('keydown',function(e){if(e.key==='Escape'){close();if(document.activeElement)document.activeElement.blur();}});
}

// Lecciones: el tema desplaza la lista hasta la lección actual; que no quede tapada por el encabezado
var list=document.querySelector('.lms-topic-sidebar-data');
if(list){
  var fix=function(){var c=list.querySelector('.lms-lesson-item.current')||list.querySelector('.lms-lesson-item');if(!c||!list.scrollTop)return;var d=c.getBoundingClientRect().top-list.getBoundingClientRect().top-12;if(d<0&&d>-60)list.scrollTop+=d;};
  var t=0,until=performance.now()+4000;
  list.addEventListener('scroll',function(){if(performance.now()>until)return;clearTimeout(t);t=setTimeout(fix,60);},{passive:true});
  ['wheel','touchstart','keydown'].forEach(function(n){list.addEventListener(n,function(){until=0;},{passive:true});});
  t=setTimeout(fix,300);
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
