(() => {
  'use strict';
  const $ = (selector, container=document) => container.querySelector(selector);
  const $$ = (selector, container=document) => Array.from(container.querySelectorAll(selector));
  const catalog = window.printGuideCatalog;
  const group = $('.headrow');
  const menuButton = $('.navtoggle');
  const dropdowns = $$('.dropdown');
  function closeDropdowns(except) {
    dropdowns.forEach(el => { if (except !== el) el.open=false; });
  }
  function menu(open) {
    group.classList.toggle('menu-open',open);
    menuButton.setAttribute('aria-expanded', String(open));
    if (!open) closeDropdowns();
  }
  menuButton.addEventListener('click',()=>menu(!group.classList.contains('menu-open')));
  dropdowns.forEach(d=>d.addEventListener('toggle',()=>{if(d.open) closeDropdowns(d);}));
  function checkOutside(target) {
    if (!group.contains(target)) menu(false);
    else if(!target.closest('.dropdown')) closeDropdowns();
  }
  document.addEventListener('click',e=>checkOutside(e.target));
  document.addEventListener('focusin',e=>checkOutside(e.target));
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const opened=dropdowns.find(el=>el.open);
    if(opened){ opened.open=false; $('summary',opened).focus(); }
    else if(group.classList.contains('menu-open')){ menu(false); menuButton.focus(); }
  });
  const narrow = window.matchMedia('(max-width:960px)');
  narrow.addEventListener('change',()=>menu(false));
  const notice=$('#toast');
  let noticeTimer;
  function message(text){
    clearTimeout(noticeTimer);
    notice.textContent=text;
    notice.hidden=false;
    noticeTimer=setTimeout(()=>{notice.hidden=true;},3200);
  }
  $$('[data-print]').forEach(b=>b.addEventListener('click',()=>{
    try{window.print();}catch{message('Open Print from your browser menu.');}
  }));
  const storageKey='printguide.saved.v1';
  const savedPage=$('#saved');
  function read(){
    try {
      const raw=JSON.parse(localStorage.getItem(storageKey)||'[]');
      return new Set(Array.isArray(raw)?raw.filter(s=>catalog.some(c=>c.slug===s)):[]);
    }catch{return new Set();}
  }
  function updateSaves(){
    const saved=read();
    const count=$('.count');
    count.hidden=!saved.size;
    count.textContent=String(saved.size);
    $('.save-link').setAttribute('aria-label','Saved guides, '+saved.size);
    $$('[data-save]').forEach(b=>{
      const id=b.dataset.save, entry=catalog.find(c=>c.slug===id),state=saved.has(id);
      b.setAttribute('aria-pressed',String(state));
      b.title=state?'Remove from saved guides':'Save guide';
      b.setAttribute('aria-label',b.title+', '+entry.title);
      if ($('span',b)) $('span',b).textContent=state?'Saved':'Save guide';
    });
    if(savedPage){
      $$('.row',savedPage).forEach(r=>{r.hidden=!saved.has(r.dataset.key);});
      $('.rows',savedPage).hidden=!saved.size;
      $('#empty').hidden=!!saved.size;
      $('.result-count').textContent=saved.size?saved.size+(saved.size===1?' saved guide':' saved guides'):'';
    }
  }
  $$('[data-save]').forEach(b=>b.addEventListener('click',()=>{
    const saved=read(), id=b.dataset.save, added=!saved.has(id);
    if(added)saved.add(id); else saved.delete(id);
    try{
      localStorage.setItem(storageKey,JSON.stringify(Array.from(saved)));
      updateSaves();
      message(added?'Guide saved in this browser.':'Guide removed from saved guides.');
      if(savedPage) ($('.row:not([hidden]) button',savedPage)||$('#empty a')).focus();
    }catch{message('This browser blocked saving. Use your browser’s bookmark instead.');}
  }));
  window.addEventListener('storage',updateSaves);
  window.addEventListener('pageshow',()=>{updateSaves();menu(false);});
  updateSaves();

  // Compare only with the local guide index. No term leaves this page.
  const aliases = new Map(Object.entries({
    printers:'printer',scanner:'scan',scanning:'scan',scanners:'scan',windows11:'windows',
    printouts:'print',wireless:'wifi',connecting:'connect',connects:'connect',connection:'connect',
    unavailable:'offline',macos:'mac',disconnected:'offline',printed:'print',printing:'print',
    wont:'not',isnt:'not',cant:'not',doesnt:'not',installing:'install',installation:'install',
    streaks:'faded',reconnect:'connect',jams:'jam',jammed:'jam',jamming:'jam',sheets:'sheet',
    pages:'page',colours:'color',colors:'color',macbook:'mac',androids:'android',stopped:'not'
  }));
  const stop=new Set('a an and on my is it the how do to in with for at i from are of why does me your guide guides help assistance fix fixing issue issues problem problems please can this use using'.split(' '));
  const makers = new Set(catalog.map(c=>c.brand.toLowerCase()).filter(Boolean));
  const testEntry={slug:'test-page',title:'Print a test page',topic:'scan',url:'/test-page'};
  function normalize(s) {
    return String(s).toLowerCase().replace(/wi[\s‑-]*fi/g,'wifi').replace(/set[\s-]+up/g,'setup')
      .replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  }
  function terms(s) {
    const tokens=normalize(s).split(' ').map(w=>aliases.get(w)||w).filter(w=>w&&!stop.has(w));
    return [...new Set(tokens)];
  }
  const index=catalog.map(item=>({
    item, title:terms(item.title), full:normalize(item.title), keys:terms(item.keys),
    primary:normalize(item.brand)
  }));
  function ranked(q){
    const raw=normalize(q);
    const query=terms(q);
    if(!raw||!query.length)return catalog;
    const selectedBrand=query.find(w=>makers.has(w));
    const other=query.filter(w=>!makers.has(w));
    const has=(...words)=>words.some(w=>query.includes(w));
    const testing=has('test','testpage');
    if(testing && !has('offline','blank','faded','jam','quality','stuck','queue','not'))return [testEntry];
    const matches=[];
    // A brand identifies a control panel. A symptom or OS can be more relevant
    // than the brand when a general guide covers the task.
    const specific=has('offline','not','scan','jam','queue','stuck','spooler','faded','blank','color','router','mac','windows','iphone','android');
    for(const record of index){
      const {item:c,title,keys,primary,full}=record;
      if(selectedBrand && primary && primary!==selectedBrand)continue;
      if(selectedBrand && !primary && !specific && !has('nozzle'))continue;
      let score=0,hits=0;
      const evaluate=primary?query:other;
      if(!evaluate.length)continue;
      for(const w of evaluate){
        const points=primary===w?(specific?3:20):title.includes(w)?9:keys.includes(w)?5:
          w.length>=2&&title.some(t=>t.startsWith(w))?4:w.length>=2&&keys.some(t=>t.startsWith(w))?2:0;
        if(points)hits++;
        score+=points;
      }
      if(!hits||hits<Math.ceil(evaluate.length*.5))continue;
      if(full.includes(raw))score+=7;
      if(!selectedBrand&&primary)score-=6;
      const modelTerm=query.some(w=>/\d/.test(w)&&w.length>=4&&full.replace(/ /g,'').includes(w));
      if(modelTerm)score+=14;
      if(has('wifi') && c.slug==='connect-printer-to-wifi')score+=has('connect','setup')?16:8;
      if(has('not')&&has('print')&&!has('scan','connect')&&c.slug==='not-printing')score+=24;
      if(has('offline')&&c.slug==='printer-offline')score+=21;
      if(has('setup','install')&&!has('wifi','scan','mac','windows')&&c.slug==='new-printer-setup')score+=9;
      if(has('scan')&&c.slug==='print-and-scan')score+=has('print','printer','setup')?14:4;
      if(has('scan')&&has('mac','windows')&&c.slug==='scan-'+(has('mac')?'mac':'windows'))score+=16;
      if(has('jam')&&c.slug==='paper-jam')score+=25;
      if(has('blank','faded','nozzle')&&c.slug==='faded-print')score+=17;
      if(has('queue','spooler')&&c.slug==='stuck-print-queue')score+=18;
      if(has('router')&&c.slug==='new-router')score+=15;
      if(!specific || !primary || has('wifi','connect','setup') || hits===evaluate.length)matches.push({c,score});
    }
    const best=matches.reduce((value,entry)=>Math.max(value,entry.score),0);
    const sorted=matches.filter(m=>m.score>0&&m.score>=best*.45).sort((a,b)=>b.score-a.score).map(m=>m.c);
    if(testing)sorted.unshift(testEntry);
    return sorted;
  }
  const form=$('.searchbar');
  if(form){
    const field=$('input',form), box=$('#answers'), directory=$('#all-guides'),status=$('#search-status');
    const compact=window.matchMedia('(max-width:540px)');
    const hint=()=>{ field.placeholder=compact.matches?'Search guides':'Search by issue or printer brand'; };
    compact.addEventListener('change',hint);hint();
    if(directory){
      let current='all';
      const buttons=$$('[data-filter]');
      const clear=$('[data-clear]',directory);
      function clearAll(){
        field.value='';current='all';
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter==='all')));
        update();
        field.focus();
      }
      clear.addEventListener('click',clearAll);
      $('#restart',directory).addEventListener('click',e=>{e.preventDefault();clearAll();});
      function update(){
        const results=ranked(field.value).filter(c=>current==='all'||(current==='brand'?c.brand:c.topic===current));
        const list=$('.rows',directory);
        $$('.row',list).forEach(r=>{r.hidden=true;});
        results.forEach(c=>{
          const row=$('[data-key="'+c.slug+'"]',list);
          list.appendChild(row);
          row.hidden=false;
        });
        const n=results.length;
        const unit=field.value.trim()?'result':'guide';
        $('.result-count',directory).textContent=n+' '+unit+(n===1?'':'s');
        clear.hidden=!(current!=='all'||field.value);
        list.hidden=!n;$('#empty').hidden=!!n;
      }
      buttons.forEach(b=>b.addEventListener('click',()=>{
        current=b.dataset.filter;
        buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
        update();
      }));
      field.addEventListener('input',update);
      form.addEventListener('submit',e=>{
        e.preventDefault();update();
        const next=$('.row:not([hidden]) a',directory)||$('#empty a');
        next.focus({preventScroll:true});next.scrollIntoView({block:'center'});
      });
      window.addEventListener('pageshow',update);update();
    }else{
      const hide=()=>{box.hidden=true;status.textContent='';};
      function result(text,url){
        const a=document.createElement('a');a.href=url;a.textContent=text;box.appendChild(a);
      }
      function show(){
        const typed=field.value.trim();
        const choices=ranked(typed);
        box.replaceChildren();
        if(!choices.length){
          const p=document.createElement('p');p.textContent='No matching guide. Try “Wi-Fi”, “offline” or a brand name.';box.appendChild(p);
        }
        choices.slice(0,5).forEach(c=>result(c.title,c.url||'/guides/'+c.slug));
        result('Browse all guides','/guides');
        box.hidden=false;
        status.textContent=choices.length?('Showing '+Math.min(choices.length,5)+(choices.length===1?' suggestion':' suggestions')):'Check search results below.';
      }
      field.addEventListener('input',()=>{if(field.value.trim())show();else hide();});
      field.addEventListener('focus',()=>{if(field.value.trim())show();});
      form.addEventListener('submit',e=>{
        e.preventDefault();
        if(!field.value.trim()){location.assign('/guides');return;}
        show();
        const links=$$('a',box);
        if(links.length===2) location.assign(links[0].href);
        else if(links.length>2) links[0].focus();
        else field.focus();
      });
      const wrap=$('.finder');
      field.addEventListener('click',()=>{if(field.value.trim()&&box.hidden)show();});
      wrap.addEventListener('keydown',e=>{
        const links=$$('a',box);
        if(e.key==='Escape'){field.focus();hide();return;}
        if(!['ArrowDown','ArrowUp'].includes(e.key))return;
        if(box.hidden){show();e.preventDefault();return;}
        e.preventDefault();
        const idx=links.indexOf(document.activeElement);
        if(e.key==='ArrowDown') (links[idx+1]||field).focus();
        else if(idx===-1) links.at(-1).focus();
        else (links[idx-1]||field).focus();
      });
      ['click','focusin'].forEach(evt=>document.addEventListener(evt,e=>{if(!wrap.contains(e.target))hide();}));
      window.addEventListener('pageshow',hide);
    }
  }
  if($('.steps')){
    const checks=$$('.done input'),reset=$('[data-reset]');
    const original=$('.progressbox p').textContent;
    function sync(){
      let number=0;
      checks.forEach(el=>{
        if(el.checked)number++;
        el.closest('.step').classList.toggle('complete',el.checked);
        el.nextElementSibling.textContent=el.checked?'Done':'Mark as done';
      });
      $('progress').value=number;
      $('.barline span').textContent=number+' of '+checks.length;
      $('.progressbox p').textContent=number===checks.length?'Checklist complete. Compare your output with the result described below.':original;
      reset.disabled=number===0;
    }
    checks.forEach(el=>el.addEventListener('change',sync));
    reset.addEventListener('click',()=>{checks.forEach(el=>{el.checked=false;});sync();message('Checklist cleared.');});
    sync();window.addEventListener('pageshow',sync);
  }
})();
