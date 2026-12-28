'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
// Each app tab brings a different borough into view. Keep the previous
// scene in place until the selected artwork has finished decoding.
const boroughs = {
  summons: ['Manhattan', 'manhattan'],
  overtime: ['Queens', 'queens'],
  calendar: ['Brooklyn', 'brooklyn'],
  map: ['Staten Island', 'staten'],
  reference: ['The Bronx', 'bronx']
};
const background = $('.boroughs');
const neighborhood = $('.location span');
let pending = 0;
let prepared;
function sceneImage(id) {
  const image = new Image();
  image.alt = '';
  image.dataset.place = id;
  image.src = 'assets/'+boroughs[id][1]+'.webp';
  return image;
}
async function changeScene(id) {
  const request = ++pending;
  const name = boroughs[id][0];
  const next = prepared?.dataset.place === id ? prepared : sceneImage(id);
  prepared = null;
  try { await next.decode(); } catch { return; }
  if(request !== pending) return;
  const previous = background.lastElementChild;
  if(id==='summons'){
    $('.panorama').classList.remove('elsewhere');
    neighborhood.textContent = name;
    if(previous) {
      if (!reduced.matches && previous.animate) {
        await previous.animate([{opacity:1},{opacity:0}],{duration:560,easing:'ease-out',fill:'forwards'}).finished;
      }
      previous.remove();
    }
    return;
  }
  background.append(next);
  neighborhood.textContent = name;
  $('.panorama').classList.add('elsewhere');
  if (!reduced.matches && next.animate) {
    const shift = next.animate([{opacity:0,transform:'scale(1.036)'},{opacity:1,transform:'scale(1)'}],
      {duration:720,easing:'cubic-bezier(.22,.67,.24,1)'});
    animate($('.location'), [{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'none'}], 520);
    await shift.finished;
  }
  if(previous) previous.remove();

}
const keys = Object.keys(screens);
const hero = $('.hero');
const blurb = $('.blurb');
// All five captions occupy one grid cell. The tallest sets the height at any
// width, so an extra line of copy never shifts the phone or the controls.
const captions = keys.map((key,index)=>{
  const caption = index === 0 ? blurb.firstElementChild : document.createElement('p');
  if(index) {
    caption.textContent = screens[key][0];
    blurb.append(caption);
  }
  return caption;
});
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
function showScreen(id, initial = false, direction) {
  if (!screens[id] || (id === current && !initial)) return;
  const index = keys.indexOf(id);
  if(!direction) direction = index > keys.indexOf(current) ? 1 : -1;
  current = id;
  if(!initial) changeScene(id);
  const name = modes[index].textContent.trim();
  $$('[data-feature]').forEach(button => button.setAttribute('aria-pressed',button.dataset.feature === id));
  for (const screen of [display,large]) {
    screen.dataset.page = id;
    for (const panel of screen.querySelectorAll('[data-panel]')) {
      panel.hidden = panel.dataset.panel !== id;
      if (!panel.hidden && !initial) animate(panel, [{opacity:0.25,transform:'translateX('+direction*16+'%)'},{opacity:1,transform:'none'}]);
    }
  }
  device.setAttribute('aria-label','Enlarge '+name+' preview');
  captions.forEach((caption,i)=>caption.setAttribute('aria-hidden',i!==index));
  $('#view-title').textContent = name;
  $('.detail').textContent = screens[id][1];
  if (!initial) animate(viewer.open?$('.detail'):captions[index],[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],460);
}
function advance(offset, focus = false) {
  const index = (keys.indexOf(current)+offset+keys.length)%keys.length;
  showScreen(keys[index],false,offset);
  if(focus) document.querySelector((viewer.open?'.view-options':'.modes')+' [data-feature="'+current+'"]').focus({preventScroll:true});
}
// The fill is the clock. Each carousel keeps its own progress and play state.
// Leaving the viewport suspends it. Manual navigation waits for explicit Play.
function createSlideshow({section, live, name, activeButton, next, watch = section,
                          threshold = .2, duration = () => 6000, prepare}) {
  const playback = section.querySelector('.playback');
  const elapsed = document.createElement('i');
  elapsed.className = 'elapsed';
  elapsed.setAttribute('aria-hidden','true');
  const canPlay = !!elapsed.animate && 'IntersectionObserver' in window;
  let enabled = canPlay && !reduced.matches;
  let onScreen = false;
  let holding = false;
  let progress = null;

  function clearProgress(){
    if (!progress) return;
    progress.onfinish = null;
    progress.cancel();
    progress = null;
    elapsed.parentElement.classList.remove('timed');
    elapsed.remove();
  }
  function running(){
    return enabled && onScreen && !holding && !document.hidden && !viewer.open;
  }
  function startProgress(){
    const active = activeButton();
    active.classList.add('timed');
    active.append(elapsed);
    progress = elapsed.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{
      duration:duration(),easing:'linear',fill:'both'
    });
    progress.onfinish = () => {
      if(!running()) return;
      clearProgress();
      next();
      syncPlayback();
    };
    prepare?.();
  }
  function syncPlayback(){
    const playing = running();
    section.classList.toggle('is-playing',playing);
    playback.classList.toggle('enabled',enabled);
    playback.title = (enabled ? 'Pause ' : 'Play ') + name;
    playback.setAttribute('aria-label',playback.title);
    live.setAttribute('aria-live',enabled ? 'off' : 'polite');
    if(!playing) {
      progress?.pause();
    } else if(!progress) startProgress();
    else if(progress.playState!=='running') progress.play();
  }
  function hold(value){
    holding = value;
    syncPlayback();
  }
  function pause(){
    enabled = false;
    syncPlayback();
  }
  function select(){
    pause();
    clearProgress();
  }
  if(canPlay){
    playback.hidden = false;
    playback.addEventListener('click',()=>{
      enabled = !enabled;
      syncPlayback();
    });
    const visibility = new IntersectionObserver(entries=>{
      const entry = entries[entries.length-1];
      onScreen = entry.isIntersecting && entry.intersectionRatio >= threshold;
      syncPlayback();
    },{threshold});
    visibility.observe(watch);
    document.addEventListener('visibilitychange',syncPlayback);
    reduced.addEventListener('change',()=>{if(reduced.matches) pause()});
    section.addEventListener('focusin',e=>{
      if(e.target!==playback && e.target.matches(':focus-visible')) pause();
    });
  }
  syncPlayback();
  return {pause,select,hold};
}

const featureTour = createSlideshow({
  section:hero, live:blurb, name:'slideshow',
  activeButton:()=>modes[keys.indexOf(current)],
  next:()=>advance(1),
  prepare(){
    // Preload only the next borough and phone screen.
    const next = keys[(keys.indexOf(current)+1)%keys.length];
    prepared = sceneImage(next);
    const panelImage = display.querySelector('[data-panel="'+next+'"] > img');
    if(panelImage) panelImage.loading = 'eager';
  }
});

function stepKey(e) {
  if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  featureTour.select();
  advance(e.key === 'ArrowRight' ? 1 : -1, e.target.matches('[data-feature]'));
}
$$('[data-feature]').forEach(button => button.addEventListener('click',()=>{
  featureTour.select();
  showScreen(button.dataset.feature);
}));
hero.addEventListener('keydown', stepKey);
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
      featureTour.select();
      advance(dx>0?-1:1);
    }
  });
}
device.addEventListener('click',e=>{
  if(dragged && e.detail) {dragged=false;return;}
  featureTour.pause();
  viewer.showModal();
  animate($('.lightbox'),[{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'none'}]);
});
$('.dismiss').addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',e=>{if(e.target===viewer) viewer.close()});
showScreen(current,true);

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

// Switch between the two illustrative pay statement views.
const payOptions = $$('.pay-options button');
payOptions.forEach(tab=>tab.addEventListener('click',()=>{
  if(tab.getAttribute('aria-pressed')==='true')return;
  payOptions.forEach(item=>{
    const page = document.getElementById(item.getAttribute('aria-controls'));
    item.setAttribute('aria-pressed',tab===item);
    page.hidden = item!==tab;
    if(!page.hidden) animate(page,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}]);
  });
}));

// Leave all reviews readable without JS. Derive controls from the excerpts
// so adding a review only requires adding one figure to the HTML.
const reviews = $$('.voices figure');
const voices = $('.voices');
const reviewBox = $('.reviews');
const reviewControls = $('.review-controls');
const reviewChoices = $('.review-choices');
let activeReview = 0;
const choices = reviews.map((review,i)=>{
  const name = review.querySelector('figcaption').firstChild.textContent.trim();
  const words = review.querySelector('blockquote').textContent.trim().split(/\s+/).length;
  review.classList.toggle('long-quote',words>8);
  review.setAttribute('aria-hidden',i!==activeReview);
  review.setAttribute('aria-label',(i+1)+' of '+reviews.length);
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label','Review from '+name);
  button.setAttribute('aria-pressed',i===activeReview);
  button.addEventListener('click',()=>selectReview(i));
  reviewChoices.append(button);
  return button;
});
voices.classList.add('rotating');
reviewControls.querySelector('.playback').append($('.hero .playback svg').cloneNode(true));
reviewControls.hidden = reviews.length < 2;

function pickReview(index,moveFocus=false){
  const to = (index+reviews.length)%reviews.length;
  const direction = index < activeReview ? -1 : 1;
  if(to!==activeReview){
    const previous = reviews[activeReview];
    previous.setAttribute('aria-hidden','true');
    animate(previous,[{visibility:'visible',opacity:1},{visibility:'visible',opacity:0}],175);
    choices[activeReview].setAttribute('aria-pressed','false');
    activeReview = to;
    reviews[to].setAttribute('aria-hidden','false');
    choices[to].setAttribute('aria-pressed','true');
    animate(reviews[to],[{opacity:0,transform:'translateX('+direction*14+'px)'},{opacity:1,transform:'none'}],440);
  }
  if(moveFocus) choices[to].focus({preventScroll:true});
}
const reviewTour = createSlideshow({
  section:reviewBox, live:voices, watch:voices, threshold:.65, name:'reviews',
  activeButton:()=>choices[activeReview],
  next:()=>pickReview(activeReview+1),
  duration:()=>reviews[activeReview].classList.contains('long-quote') ? 8000 : 6000
});
function selectReview(index,moveFocus){
  reviewTour.select();
  pickReview(index,moveFocus);
}
reviewControls.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  selectReview(activeReview+(e.key==='ArrowRight'?1:-1),true);
});

let startReview;
reviewBox.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0 || e.target.closest('button,a')) return;
  // A long swipe must not straddle an automatic advance.
  reviewTour.hold(true);
  startReview = [e.clientX,e.clientY];
  reviewBox.setPointerCapture(e.pointerId);
});
function releaseReview(){
  startReview=null;
  reviewTour.hold(false);
}
reviewBox.addEventListener('lostpointercapture',e=>{
  if(e.isPrimary && startReview) releaseReview();
});
reviewBox.addEventListener('pointerup',e=>{
  if(!startReview || !e.isPrimary) return;
  const dx=e.clientX-startReview[0], dy=e.clientY-startReview[1];
  if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.4) selectReview(activeReview+(dx<0?1:-1));
  releaseReview();
});
