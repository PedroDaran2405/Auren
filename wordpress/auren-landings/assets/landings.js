(function(){
'use strict';
var root=document.querySelector('.sk');if(!root||document.body.classList.contains('elementor-editor-active'))return;
var $=function(s,r){return (r||root).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||root).querySelectorAll(s));};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// Galería: las miniaturas y el deslizamiento van juntos
var fotos=$('.sk-fotos'),minis=$('.sk-minis');
if(fotos&&minis){
  var slides=Array.prototype.slice.call(fotos.children),thumbs=Array.prototype.slice.call(minis.children),now=0;
  var mark=function(i){now=i;thumbs.forEach(function(t,k){t.classList.toggle('sk-ok',k===i);t.setAttribute('aria-current',k===i?'true':'false');});
    slides.forEach(function(s,k){if(k!==i){var v=s.querySelector('video');if(v&&!v.paused)v.pause();}});};
  var go=function(i,play){fotos.scrollTo({left:slides[i].offsetLeft-slides[0].offsetLeft,behavior:calm||play?'instant':'smooth'});mark(i);
    if(play){var o=slides[i].querySelector('.elementor-custom-embed-image-overlay');if(o)setTimeout(function(){o.click();},60);}};
  thumbs.forEach(function(t,i){
    var video=!!slides[i]&&slides[i].classList.contains('elementor-widget-video');
    t.setAttribute('role','button');t.tabIndex=0;t.setAttribute('aria-label',(video?'Ver el video ':'Ver la imagen ')+(i+1));t.classList.toggle('sk-video',video);
    t.addEventListener('click',function(e){e.preventDefault();if(slides[i])go(i,video);});
    t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();t.click();}
      if(e.key==='ArrowRight'&&thumbs[i+1])thumbs[i+1].focus();if(e.key==='ArrowLeft'&&thumbs[i-1])thumbs[i-1].focus();});
  });
  var wait=0;fotos.addEventListener('scroll',function(){clearTimeout(wait);wait=setTimeout(function(){var i=Math.round(fotos.scrollLeft/fotos.clientWidth);if(i!==now)mark(i);},90);},{passive:true});
  mark(0);
}

// Me gusta: se guarda en este dispositivo
var like=$('.sk-corazon');
if(like){var key='auren-me-gusta',on=false;try{on=localStorage.getItem(key)==='1';}catch(e){}
  var paint=function(){like.classList.toggle('sk-ok',on);like.setAttribute('aria-pressed',on?'true':'false');};
  like.setAttribute('role','button');like.tabIndex=0;like.setAttribute('aria-label','Me gusta');paint();
  var tap=function(){on=!on;try{localStorage.setItem(key,on?'1':'0');}catch(e){}paint();};
  like.addEventListener('click',tap);like.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tap();}});}

// Reseñas: texto cortado a tres líneas, y las demás al pedirlas
$$('.sk-opinion').forEach(function(t){
  if(!$$('p',t).some(function(p){return p.scrollHeight>p.clientHeight+2;}))return;
  var b=document.createElement('button');b.type='button';b.className='sk-leer';b.textContent='Ver más';
  b.addEventListener('click',function(){var open=t.classList.toggle('sk-abierta');b.textContent=open?'Ver menos':'Ver más';b.setAttribute('aria-expanded',open?'true':'false');});
  b.setAttribute('aria-expanded','false');t.appendChild(b);
});
var lista=$('.sk-lista'),mas=$('.sk-mas');
if(lista&&mas){
  if(lista.children.length>5){lista.classList.add('sk-corta');mas.addEventListener('click',function(e){e.preventDefault();lista.classList.remove('sk-corta');mas.remove();});}
  else mas.remove();
}
var orden=$('.sk-orden');
if(orden&&lista){orden.setAttribute('role','button');orden.tabIndex=0;orden.setAttribute('aria-label','Cambiar el orden de las reseñas');
  var flip=function(){Array.prototype.slice.call(lista.children).reverse().forEach(function(x){lista.appendChild(x);});orden.classList.toggle('sk-ok');};
  orden.addEventListener('click',flip);orden.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}});}

// Botón fijo: aparece cuando el principal ya quedó arriba
var main=$('.sk-unirse'),fija=$('.sk-fija');
if(main&&fija){
  var turno=0,mide=function(){turno=0;var show=main.getBoundingClientRect().bottom<0;fija.classList.toggle('sk-ok',show);fija.inert=!show;};
  var pide=function(){if(!turno)turno=requestAnimationFrame(mide);};
  addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);mide();
}

// Barra superior: sombra al desplazarse
var barra=$('.sk-barra');
if(barra){var st=function(){barra.classList.toggle('sk-ok',scrollY>50);};addEventListener('scroll',st,{passive:true});st();}

// Aviso de la app
var aviso=$('.sk-aviso');
if(aviso&&window.HTMLDialogElement){
  var d=document.createElement('dialog');d.className='sk-dialogo '+root.className.replace(/\belementor\S*|\be-\S*/g,'');d.setAttribute('aria-label','App de Auren');
  var x=document.createElement('button');x.type='button';x.className='sk-cerrar';x.setAttribute('aria-label','Cerrar');x.textContent='×';
  // Se conserva la clase de la página para que Elementor aplique los estilos
  var page=root.closest('.elementor');var wrap=document.createElement('div');if(page)wrap.className=page.className;
  wrap.appendChild(aviso);d.appendChild(x);d.appendChild(wrap);document.body.appendChild(d);
  x.addEventListener('click',function(){d.close();});d.addEventListener('click',function(e){if(e.target===d)d.close();});
  $$('a[href="#app"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();d.showModal();});});
}
})();
