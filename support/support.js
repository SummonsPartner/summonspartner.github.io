'use strict';
(() => {
  const get = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const form = get('.help-search');
  const search = get('#find-help');
  const clear = get('.help-search button');
  const count = get('#count');
  const filters = all('[data-topic]');
  const select = get('.small-filters select');
  const sections = all('.topic');
  const articles = all('.topic details');
  let topic = 'all';

  function words(value) {
    return value.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  }
  const corpus = new Map(articles.map(el=>[el,words([
    el.dataset.keywords,
    el.querySelector('summary').textContent,el.querySelector('.answer-text').textContent
  ].join(' ')).split(' ')]));
  function changeFilter(next) {
    topic = next;
    select.value=next;
    filters.forEach(item=>item.setAttribute('aria-pressed',item.dataset.topic===next));
  }
  function render(){
    const ignore = new Set(['a','i','my','is','can','do','how','where','to','the','what','why','are','in','on','from','into','for','with','me','of','it','and']);
    const query=words(search.value)
      .replace(/\bios\b/g,'iphone')
      .replace(/\brdos\b/g,'rdo').replace(/\bpay stubs?\b/g,'paystub')
      .replace(/\bsummonses\b/g,'summons').replace(/\bback up\b/g,'backup')
      .replace(/\bfavou?rites?\b/g,'favorite').replace(/\bovertime\b/g,'ot');
    const cleaned=query.split(' ').filter(word=>!ignore.has(word));
    const tokens=cleaned.length?cleaned:[query];
    const direction=query.match(/\b(android|iphone) (?:to|into) (android|iphone)\b/);
    const billing=/\b(purchase|paid|subscription|billing|lifetime|license)/.test(query);
    const target=direction && direction[1]!==direction[2] && !billing ? direction[1]+'-to-'+direction[2] : null;
    let hits=0;
    clear.hidden=!search.value;
    for(const el of articles) {
      const text=corpus.get(el);
      const group=el.closest('.topic').dataset.group;
      const match=term=>{
        if(term==='ess') return group==='pay';
        if(term==='ot') return text.includes('ot') || text.includes('overtime');
        if(term==='rdo') return text.includes('rdo') || text.includes('rdos');
        if(term==='paystub') return text.includes('paystub') || text.includes('stub') || text.includes('stubs');
        return !term || text.some(part=>part.startsWith(term));
      };
      const selected=topic==='all'||group===topic;
      el.hidden = !selected || (target ? el.id!==target : !tokens.every(match));
      if(el.hidden) el.open=false;
      else hits++;
    }
    sections.forEach(section=>section.hidden=!section.querySelector('details:not([hidden])'));
    get('.no-results').hidden=hits!==0;
    count.textContent=query ? hits+(hits===1?' result':' results')+' for “'+search.value.trim()+'”':'';
  }
  function removeAnchor() {
    if(location.hash && location.hash!=='#help' && location.protocol!=='file:') history.replaceState(null,'',location.pathname+location.search);
  }
  function reset(next='all'){
    search.value='';
    changeFilter(next);
    removeAnchor();
    render();
  }
  function position(element) {
    element.scrollIntoView({block:'start'});
  }
  function followLink(){
    const id=location.hash.slice(1);
    if(id==='transfer'){
      search.value='';
      changeFilter('all');
      render();
      const guides=get('#transfer');
      guides.focus({preventScroll:true});
      position(guides);
      return;
    }
    const article=articles.find(a=>a.id===id);
    if(!article) return;
    search.value='';
    changeFilter('all');
    render();
    article.open=true;
    article.querySelector('summary').focus({preventScroll:true});
    position(article);
  }
  filters.forEach(item=>item.addEventListener('click',()=>{
    reset(item.dataset.topic);
    if(get('#help').getBoundingClientRect().top<0) position(get('#help'));
  }));
  select.addEventListener('change',()=>reset(select.value));
  search.addEventListener('input',()=>{
    changeFilter('all');
    removeAnchor();
    render();
  });
  form.addEventListener('reset',event=>{
    event.preventDefault();
    reset();
    search.focus();
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    search.blur();
    position(get('#help'));
    get('#articles details:not([hidden]) summary')?.focus({preventScroll:true});
  });
  get('.no-results button').addEventListener('click',()=>{
    reset();
    position(get('#help'));
    get('details summary').focus({preventScroll:true});
  });
  // A bookmarked article always opens, even if a different topic was selected.
  window.addEventListener('hashchange',followLink);
  all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
    if(a.hash===location.hash) followLink();
  }));
  for(const button of all('button.copy')){
    button.hidden=false;
    const original=button.textContent;
    const article=button.closest('details');
    const value=article?location.href.split(/[?#]/)[0]+'#'+article.id:get('.send div a').textContent;
    let timeout;
    button.setAttribute('aria-live','polite');
    button.addEventListener('click',async()=>{
      try {
        await navigator.clipboard.writeText(value);
        button.textContent='Copied';
        clearTimeout(timeout);
        timeout=setTimeout(()=>button.textContent=original,2200);
      } catch {
        window.prompt(original,value);
      }
    });
  }
  form.hidden=false;
  get('.filters').hidden=false;
  get('.small-filters').hidden=false;
  render();
  followLink();
})();
