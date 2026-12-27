/* DCB: menú móvil accesible con mejora progresiva. */
(function(){
  'use strict';
  var nav=document.querySelector('header>nav.nav');
  if(!nav)return;
  var button=nav.querySelector('.dcb-mobile-toggle'),menu=nav.querySelector('.links');
  if(!button||!menu)return;
  var mq=window.matchMedia('(max-width:767px)');
  function setOpen(open,focus){
    nav.classList.toggle('dcb-nav-open',open);
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
    if(focus)button.focus();
  }
  button.addEventListener('click',function(){setOpen(!nav.classList.contains('dcb-nav-open'));});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('dcb-nav-open'))setOpen(false,true);});
  document.addEventListener('pointerdown',function(e){if(nav.classList.contains('dcb-nav-open')&&!nav.contains(e.target))setOpen(false);});
  document.addEventListener('focusin',function(e){if(nav.classList.contains('dcb-nav-open')&&!nav.contains(e.target))setOpen(false);});
  if(mq.addEventListener)mq.addEventListener('change',function(){setOpen(false);});
  else if(mq.addListener)mq.addListener(function(){setOpen(false);});
  nav.classList.add('dcb-nav-ready');
  document.documentElement.classList.add('dcb-mobile-nav');
})();
