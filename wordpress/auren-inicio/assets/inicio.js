/* Auren · movimiento de la página de inicio. Nada de esto corre dentro del editor de Elementor. */
(function(){
'use strict';
var arrow='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2.500 9h13M10 3.500 15.500 9 10 14.500"/></svg>';
function all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function btn(c,l){var b=document.createElement('button');b.type='button';b.className='au-arr '+c;b.setAttribute('aria-label',l);b.innerHTML=arrow;return b;}
function start(){
  var body=document.body;
  if(!body.classList.contains('auren-inicio')||body.classList.contains('elementor-editor-active'))return;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,lenis=null,ticks=[];
  function frame(t){if(lenis)lenis.raf(t);for(var i=0;i<ticks.length;i++)ticks[i](t);requestAnimationFrame(frame);}
  if(!calm&&window.Lenis){lenis=new window.Lenis({lerp:.085,wheelMultiplier:1,smoothWheel:true,prevent:function(n){return n.closest&&n.closest('[data-lenis-prevent],.buddypanel,.bb-mobile-panel-wrapper,.site-header .sub-menu,.notification-dropdown,#wpadminbar,.mfp-wrap');}});}
  var head=body.classList.contains('auren-en-sitio')&&document.getElementById('masthead');
  function go(el){var y=el.getBoundingClientRect().top+scrollY-(head?head.offsetHeight+16:60);if(lenis)lenis.scrollTo(y,{duration:1.5});else scrollTo({top:y,behavior:calm?'auto':'smooth'});}

  // Enlaces internos y menú
  var burger=document.querySelector('.au-burger');
  function menu(open){body.classList.toggle('au-open',open);if(lenis)lenis[open?'stop':'start']();if(burger)burger.setAttribute('aria-expanded',open?'true':'false');}
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href*="#"]');if(a){var h=a.getAttribute('href'),id=h.slice(h.indexOf('#')+1),el=id&&document.getElementById(id);if(el&&(h[0]==='#'||a.pathname===location.pathname)){e.preventDefault();menu(false);go(el);}}
  });
  if(burger){burger.setAttribute('role','button');burger.tabIndex=0;burger.setAttribute('aria-label','Menú');burger.setAttribute('aria-expanded','false');
    burger.addEventListener('click',function(e){e.preventDefault();menu(!body.classList.contains('au-open'));});
    burger.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();burger.click();}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')menu(false);});}
  var links=all('.au-nav a[href*="#"]').map(function(a){return{li:a.closest('li'),el:document.getElementById(a.getAttribute('href').split('#')[1])};}).filter(function(x){return x.li&&x.el;});

  // Entradas
  var seen=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');seen.unobserve(e.target);}});},{rootMargin:'0px 0px -9% 0px'});
  all('.au-izq,.au-sube,.au-zoom,.au-glow').forEach(function(el){
    var sib=el.parentElement?Array.prototype.filter.call(el.parentElement.children,function(x){return x.classList.contains('au-sube');}):[],i=sib.indexOf(el);
    if(i>0&&!el.closest('.au-rail'))el.style.setProperty('--d',(i%3*.09)+'s');
    // Observe the untransformed parent position by using a zero-size marker rule: margin covers the offset.
    seen.observe(el);
  });

  // Brillo que sigue al cursor
  if(matchMedia('(hover:hover)').matches)all('.au-card').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px');});});

  // Barra superior: un dato a la vez en celular
  all('.au-barra').forEach(function(b){var k=b.children,i=0;if(!k.length)return;k[0].classList.add('is-on');setInterval(function(){k[i].classList.remove('is-on');i=(i+1)%k.length;k[i].classList.add('is-on');},3000);});

  // Carruseles
  function rail(r,mobile){
    var items=Array.prototype.slice.call(r.children),ctl=document.createElement('div');if(items.length<2)return;
    ctl.className='au-ctl'+(mobile?' solo-movil':'');var dots=document.createElement('div');dots.className='au-dots';var box=document.createElement('div');box.className='au-arrows';
    var p=btn('prev','Anterior'),n=btn('next','Siguiente');box.append(p,n);ctl.append(dots,box);
    (r.closest('.au-rail-caja')||r).after(ctl);
    function step(){return items[1].offsetLeft-items[0].offsetLeft||r.clientWidth;}
    function pages(){return Math.max(1,Math.round((r.scrollWidth-r.clientWidth)/step())+1);}
    function idx(){return Math.round(r.scrollLeft/step());}
    function to(i){r.scrollTo({left:i*step(),behavior:calm?'auto':'smooth'});}
    function draw(){var c=pages(),k=Math.min(c-1,idx());if(dots.children.length!==c){dots.textContent='';for(var i=0;i<c;i++)(function(i){var d=document.createElement('i');d.onclick=function(){to(i);};dots.append(d);})(i);}
      Array.prototype.forEach.call(dots.children,function(d,i){d.classList.toggle('is-on',i===k);});p.disabled=k<=0;n.disabled=k>=c-1;}
    p.onclick=function(){to(Math.max(0,idx()-1));};n.onclick=function(){to(idx()+1);};
    r.addEventListener('scroll',draw,{passive:true});addEventListener('resize',draw);draw();
    var x0,s0,down=false,moved=false;
    r.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;down=true;moved=false;x0=e.clientX;s0=r.scrollLeft;});
    addEventListener('pointermove',function(e){if(!down)return;var d=e.clientX-x0;if(Math.abs(d)>5){moved=true;r.classList.add('is-drag');}if(moved)r.scrollLeft=s0-d;});
    addEventListener('pointerup',function(e){if(!down)return;down=false;if(moved){var d=e.clientX-x0,k=Math.round(s0/step());r.classList.remove('is-drag');to(Math.max(0,Math.abs(d)>60?k-Math.sign(d)*Math.max(1,Math.round(Math.abs(d)/step())):k));}});
    r.addEventListener('dragstart',function(e){e.preventDefault();});
  }
  all('.au-rail').forEach(function(r){rail(r,false);});all('.au-rail-movil').forEach(function(r){rail(r,true);});

  // Cintas infinitas
  all('.au-cinta').forEach(function(c){
    var set=Array.prototype.slice.call(c.children),dir=c.classList.contains('al-reves')?1:-1,w=0,x=0,last=0;if(!set.length||calm)return;
    for(var k=0;k<2;k++)set.forEach(function(e){var q=e.cloneNode(true);q.setAttribute('aria-hidden','true');c.append(q);});
    function size(){w=c.children[set.length].offsetLeft-c.children[0].offsetLeft;}size();addEventListener('resize',size);if(document.fonts)document.fonts.ready.then(size);
    ticks.push(function(t){var dt=Math.min(50,t-last);last=t;if(!w)return;x=(x+dt*.045)%w;c.style.transform='translate3d('+(dir<0?-x:x-w)+'px,0,0)';});
  });

  // Videos en 3D
  all('.au-cover').forEach(function(c){
    var k=Array.prototype.slice.call(c.children),i=Math.floor(k.length/2),ctl=document.createElement('div'),p=btn('au-side prev','Video anterior'),n=btn('au-side next','Video siguiente');if(k.length<2)return;
    c.classList.add('is-3d');ctl.className='au-cover-ctl';ctl.append(p,n);c.after(ctl);
    function draw(){var small=innerWidth<768,h=0;k.forEach(function(e){h=Math.max(h,e.offsetHeight);});c.style.height=h+2+'px';
      k.forEach(function(e,j){var d=j-i,a=Math.min(2,Math.abs(d));e.style.transform='translateX(-50%) translateX('+(small?d*106:d*103)+'%) translateZ('+(-a*(small?0:300))+'px) rotateY('+(small?0:Math.max(-2,Math.min(2,d))*18)+'deg)';e.style.opacity=a>1?0:1;e.style.zIndex=10-a;e.style.filter=d?'brightness(.62)':'none';e.inert=a>1;if(d)all('video',e).forEach(function(v){v.pause();});});p.disabled=i===0;n.disabled=i===k.length-1;}
    function to(j){i=Math.max(0,Math.min(k.length-1,j));draw();}
    p.onclick=function(){to(i-1);};n.onclick=function(){to(i+1);};
    k.forEach(function(e,j){e.addEventListener('click',function(ev){if(j!==i){ev.preventDefault();ev.stopPropagation();to(j);}},true);});
    var x0=null;c.addEventListener('pointerdown',function(e){x0=e.clientX;});addEventListener('pointerup',function(e){if(x0===null)return;var d=e.clientX-x0;x0=null;if(Math.abs(d)>50)to(i-Math.sign(d));});c.addEventListener('dragstart',function(e){e.preventDefault();});
    addEventListener('resize',draw);addEventListener('load',draw);all('img',c).forEach(function(m){m.addEventListener('load',draw);});draw();
  });

  // Gráfica del reto y tablero de portada
  var scrub=all('.au-scrub').map(function(s){return{s:s,t:s.querySelector('.au-track'),f:s.querySelector('.au-frame')};}).filter(function(o){return o.t&&o.f;}),board=document.querySelector('.au-board img');
  ticks.push(function(){
    var vh=innerHeight,y=scrollY;
    scrub.forEach(function(o){var r=o.s.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-vh))),fw=o.f.clientWidth,tw=o.t.offsetWidth;p=Math.min(1,p*1.12);
      var x=tw>fw+40?-(tw-fw)*p:(1-p)*fw*.78;o.t.style.transform='translate3d('+(calm&&tw<=fw+40?0:x)+'px,0,0)';});
    if(board&&!calm&&y<2000)board.style.setProperty('--p',y/500);
    if(links.length){var on=null;links.forEach(function(l){var t=l.el.getBoundingClientRect();if(t.top<vh*.4&&t.bottom>vh*.25)on=l;});links.forEach(function(l){l.li.classList.toggle('is-on',l===on);});}
  });
  all('.au-mail').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();f.querySelector('output').textContent='Formulario de muestra: todavía no guarda correos.';});});
  requestAnimationFrame(frame);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
