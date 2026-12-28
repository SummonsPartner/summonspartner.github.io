'use strict';
(() => {
const $ = selector => document.querySelector(selector);
const compact = matchMedia('(max-width: 760px)');
const menu = $('#menu'), menuToggle = $('.menu');
function toggleMenu(open){
  menu.classList.toggle('open',open);
  menuToggle.setAttribute('aria-expanded',open);
  menuToggle.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menuToggle.addEventListener('click',event=>{
  toggleMenu(!menu.classList.contains('open'));
  if (event.detail===0 && menu.classList.contains('open')) menu.querySelector('a').focus();
});
document.addEventListener('click',e=>{if(!menuToggle.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.classList.contains('open')){toggleMenu(false);menuToggle.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu(false)});
compact.addEventListener('change',()=>toggleMenu(false));

})();
// Keep navigation functional when the unzipped preview is opened without a server.
if(location.protocol==='file:'){
  document.querySelectorAll('a[href]').forEach(link=>{
    const relative = link.getAttribute('href');
    if(/^(?:support\/|\.\.\/)(?:#|$)/.test(relative)){
      link.setAttribute('href',relative.replace('/', '/index.html'));
    }
  });
}
