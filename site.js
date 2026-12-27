'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 760px)');
function animate(node, frames, duration = 360) {
  if (!reduced.matches && node.animate) {
    node.getAnimations().forEach(a => a.cancel());
    node.animate(frames, {duration, easing:'cubic-bezier(.21,.72,.2,1)'});
  }
}

// The preview can be changed with its controls, keyboard or a horizontal swipe.
const screens = {
  summons: [$('.blurb').textContent, 'Search by violation code or keyword, browse six summons categories, and keep frequently used entries in Favorites.'],
  overtime: ['Compare scheduled and actual hours, save your overtime, and print a slip.', 'Keep a history of your overtime, choose cash or time, and track Paid Detail separately. Print or email your saved slips.'],
  calendar: ['View RDOs, paydays, and vacation days. Sync your schedule to your calendar.', 'Choose your squad or set a custom schedule. Switch between a single month and the full year to plan ahead.'],
  map: ['Look up an address and see which precinct and sector cover it.', 'Check precinct and sector boundaries around an address, or find department fuel locations on the map.'],
  reference: ['Search 10-codes, court locations, and Penal Law from one place.', 'Search 10-codes, look up court locations, or open the Patrol Guide. Some resources require a connection.']
};
const keys = Object.keys(screens);
const device = $('.device');
const viewer = $('#viewer');
const display = $('.device .display');
const large = display.cloneNode(true);
$('.large-display').append(large);
const modes = $$('.modes button');
modes.forEach(button => {
  const option = button.cloneNode(true);
  const name = button.textContent.trim();
  option.title = name;
  option.setAttribute('aria-label',name);
  $('.view-options').append(option);
});
let current = 'summons';
function showScreen(id, initial = false) {
  if (!screens[id] || (id === current && !initial)) return;
  const direction = keys.indexOf(id) > keys.indexOf(current) ? 1 : -1;
  current = id;
  const name = modes[keys.indexOf(id)].textContent.trim();
  $$('[data-feature]').forEach(button => button.setAttribute('aria-pressed',button.dataset.feature === id));
  for (const screen of [display,large]) {
    screen.dataset.page = id;
    for (const panel of screen.querySelectorAll('[data-panel]')) {
      panel.hidden = panel.dataset.panel !== id;
      if (!panel.hidden && !initial) animate(panel, [{opacity:0.25,transform:'translateX('+direction*16+'%)'},{opacity:1,transform:'none'}]);
    }
  }
  device.setAttribute('aria-label','Enlarge '+name+' preview');
  $('.blurb').textContent = screens[id][0];
  $('#view-title').textContent = name;
  $('.detail').textContent = screens[id][1];
  if (!initial) animate(viewer.open?$('.detail'):$('.blurb'),[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}]);
}
function advance(offset, focus = false) {
  const index = (keys.indexOf(current)+offset+keys.length)%keys.length;
  showScreen(keys[index]);
  if(focus) document.querySelector((viewer.open?'.view-options':'.modes')+' [data-feature="'+current+'"]').focus({preventScroll:true});
}
function stepKey(e) {
  if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  advance(e.key === 'ArrowRight' ? 1 : -1, e.target.matches('[data-feature]'));
}
$$('[data-feature]').forEach(button => button.addEventListener('click',()=>showScreen(button.dataset.feature)));
$('.hero').addEventListener('keydown', stepKey);
viewer.addEventListener('keydown',stepKey);
let dragged = false;
for (const surface of [device,large]) {
  let start;
  surface.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button !== 0) return;
    start = [e.clientX,e.clientY];
    dragged = false;
    surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener('pointercancel',()=>{start=null});
  surface.addEventListener('pointerup',e=>{
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    start = null;
    if(Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy)*1.25) {
      dragged = true;
      advance(dx>0?-1:1);
    }
  });
}
device.addEventListener('click',e=>{
  if(dragged && e.detail) {dragged=false;return;}
  viewer.showModal();
  animate($('.lightbox'),[{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'none'}]);
});
$('.dismiss').addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',e=>{if(e.target===viewer) viewer.close()});
showScreen(current,true);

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

// No data leaves the browser. These examples represent only a small sample.
const entries=[
  ['Red Light','1111(d)(1)','1111D1N'],
  ['No Seat Belt','1229-c(3)','1229C3'],
  ['No Seat Belt Driver','1229-c(3)','1229C3A'],
  ['No Seat Belt Adult Passenger','1229-c(3)','1229C3B'],
  ['Failure to Stop at a Stop Sign','1172(a)','1172A'],
  ['Driving While Using a Mobile Phone','1225-c(2)(a)','1225C2A'],
  ['Driving While Using a Portable Electronic Device','1225-d(1)','1225D'],
  ['Speeding','1180(b)','1180B'],
  ['Speeding in a School Zone','1180(c)','1180C'],
  ['Speeding in a Work Zone','1180(f)','1180F']
];
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g,'');
function lookup(){
  const value = normalize($('#query').value).replace('cellphone','mobilephone').replace(/^vtl/,'');
  const hits = entries.filter(entry=>entry.some(field=>normalize(field).includes(value)));
  const list = $('#results');
  list.replaceChildren();
  for (const [name,law,code] of hits){
    const row = document.createElement('div');
    row.className = 'result';
    const title = document.createElement('strong');
    const detail = document.createElement('small');
    title.textContent = name;
    detail.textContent = 'B-Summons  ·  VTL '+law+'  ·  '+code;
    row.append(title,detail);
    list.append(row);
  }
  if(!hits.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No match in this sample. Try “red light”, “seat belt”, or “1111D1N”.';
    list.append(empty);
  }
  list.scrollTop = 0;
}
$('#query').addEventListener('input',lookup);
lookup();
const end = $('#end');
function updateHours(){
  const minutes = +end.value, hours = Math.floor(minutes/60);
  const mins = String(minutes%60).padStart(2,'0');
  const actual = (16+hours)+':'+mins;
  $('#actual').textContent = actual;
  $('#total').textContent = hours+'h '+mins+'m';
  end.setAttribute('aria-valuetext',actual+' sign-out, '+hours+' hours and '+minutes%60+' minutes overtime');
}
end.addEventListener('input',updateHours);
updateHours();
const weekdays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function pickDay(button){
  $$('.week button').forEach(day=>day.setAttribute('aria-pressed',day===button));
  const off = button.classList.contains('off');
  $('#answer').textContent = 'Dec '+button.dataset.date+' · '+(off?'RDO. You’re off.':'Scheduled tour.');
}
weekdays.forEach((day,i)=>{
  const button = document.createElement('button');
  const off = i === 2 || i === 3 || i === 4;
  const date = 21+i;
  button.dataset.date = date;
  button.classList.toggle('off',off);
  button.innerHTML = day+'<b>'+date+'</b>';
  button.setAttribute('aria-label',day+' December '+date+', '+(off?'RDO':'scheduled tour'));
  button.addEventListener('click',()=>pickDay(button));
  $('.week').append(button);
});
pickDay($('.week button:nth-child(6)'));
$$('[data-scene]').forEach(button=>button.addEventListener('click',()=>{
  $$('[data-scene]').forEach(item=>item.setAttribute('aria-pressed',item===button));
  const scene = document.getElementById(button.dataset.scene);
  $$('.scene').forEach(item=>item.hidden=item!==scene);
  animate(scene,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}]);
}));
