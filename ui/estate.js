/* Место заземления · Дрокино */
(() => {
  'use strict';
  const rooms = [
    {"n":27,"name":"Двор","serial":"01","scene":"pano27","view":[-73,-8,79],"mark":[0.34,0.16,7.56],"floor":"outside"},
    {"n":26,"name":"Веранда","serial":"02","scene":"pano26","view":[-19,4,83],"mark":[-0.17,0.65,4.29],"floor":"outside"},
    {"n":20,"name":"Прихожая","serial":"03","scene":"pano20","view":[-6,4,81],"mark":[0.03,0.64,2.38],"floor":"first"},
    {"n":21,"name":"Коридор","serial":"04","scene":"pano21","view":[0,4,83],"mark":[0,0.64,-0.11],"floor":"first"},
    {"n":24,"name":"Кухня-гостиная","serial":"05","scene":"pano24","view":[56,5,78],"mark":[-0.1,0.64,-3.39],"floor":"first"},
    {"n":25,"name":"Спальня 1","serial":"06","scene":"pano25","view":[136,5,82],"mark":[-2.63,0.64,1.58],"floor":"first"},
    {"n":22,"name":"Спальня 2","serial":"07","scene":"pano22","view":[-155,5,82],"mark":[2.65,0.64,2.25],"floor":"first"},
    {"n":23,"name":"Санузел","serial":"08","scene":"pano23","view":[77,8,79],"mark":[2.57,0.64,-0.86],"floor":"first"},
    {"n":28,"name":"Улица","serial":"09","scene":"pano28","view":[40,0,68],"mark":[-3.15,0.21,10.05],"floor":"outside"}
  ];
  const byID=new Map(rooms.map(s=>[s.scene,s])),find=n=>rooms.find(s=>s.n===n);
  const title=s=>s.name,first=rooms[0],$=id=>document.getElementById(id);
  const stage=$('pano'),viewer=$('viewer'),cover=$('cover'),panel=$('panel'),space=$('space'),body=$('body');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer:coarse)');
  const clamp=(n,l,h)=>Math.max(l,Math.min(n,h));
  const icons={
    help:'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18M9.6 9a2.45 2.45 0 1 1 4.07 1.88C12.52 11.87 12 11.85 12 13.42M12 16.4h.02',
    route:'M5 9V3h6M5 3l14 14m0 0v-6m0 6h-6M3 21h18',
    
    tiles:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    floor1:'M3 10 12 5l9 5-9 5-9-5ZM3 14l9 5 9-5M7 12l9-5',
    house:'M2 11 12 3l10 8M5 10v11h14V10M10 21v-7h4v7',
    box:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
    pins:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Zm-4.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
    orbit:'M4 8C1 9 1 13 4 14.5c4 2.4 12 2.4 16 0 4-2 2-6-3-7M6 4l4 3-4 3m4-3C7 7 6 7 4 8M13 18v2M13 4v2m0 4v4',
    share:'M8 11 16 6m-8 7 8 5m5-13a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm0 14a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM8 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
    expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
    shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
    menu:'M3.5 7h17m-17 5h17m-17 5h17',x:'M5 5l14 14M19 5 5 19',
    arrow:'M2 12h19m-7-7 7 7-7 7',diagonal:'M5 19 19 5M6 5h13v13',
    left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',up:'m5 15 7-7 7 7',
    pause:'M9 6v12m6-12v12',play:'M6 4v16l13-8z',check:'m5 12 5 5 9-10',
    reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-10 5v-6m0-4v.5',
    eye:'M2 12C8 2 16 2 22 12 16 22 8 22 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    off:'M3 3l18 18M6 7c-2 1-3 3-4 5 4 6 9 9 15 5m-7-12c6-1 10 3 12 7l-2 3M9 10a3 3 0 0 0 5 5',
    drag:'m5 8-3 4 3 4m14-8 3 4-3 4M2 12h20M12 2v20M8 6l4-4 4 4M8 18l4 4 4-4',
    target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 1v6m0 10v6M1 12h6m10 0h6M12 12h.01'
  };
  function icon(key){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
    for(const [k,v]of Object.entries({class:'ui-i','aria-hidden':'true',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':key==='pause'?2.4:1.6,'stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(k,v);
    p.setAttribute('d',icons[key]);svg.append(p);return svg
  }
  function el(tag,cls='',str=''){const e=document.createElement(tag);e.className=cls;e.textContent=str;return e}
  function name(b,str){b.title=str;b.setAttribute('aria-label',str)}
  function setIcon(b,key,label){
    b.querySelector('svg')?.remove();b.prepend(icon(key));
    if(label||b.ariaLabel)name(b,label||b.ariaLabel)
  }
  const button=(label,glyph,fn,cls='',show=true)=>{
    let b=el('button',cls,show?label:'');if(!show)name(b,label);if(glyph)b.prepend(icon(glyph));b.onclick=fn;return b
  };
  document.querySelectorAll('[data-icon]').forEach(n=>setIcon(n,n.dataset.icon));
  function photo(s){
    const img=el('img');img.src='ui/views/'+s.n+'.jpg';img.alt='';img.draggable=false;return img
  }
  const floors={outside:'Снаружи',first:'Внутри'},modes=Object.keys(floors),defaultMode='first';
  const originalOrder=[28,23,27,26,20,21,22,25,24];
  const highlights=[27,26,20,21,24,25,22,23];
  const original=new URL(location.href);
  const keys=['furniture','route','s','scene','startscene','id','pano','h','v','f','fov','hlookat','vlookat','view.hlookat','view.vlookat','view.fov','startactions','skipintro','model','overview'];
  const portrait={"27":[-71,-6,96],"26":[12,4,93],"20":[-6,5,94],"21":[0,4,94],"24":[73,6,92],"25":[160,5,94],"22":[-170,5,94],"23":[87,9,92],"28":[47,0,83]};
  const initial=s=>innerHeight>innerWidth&&portrait[s.n]?portrait[s.n].slice():s.view.slice();
  function wanted(){
    const p=original.searchParams;
    let key=(p.get('startscene')||p.get('s')||p.get('scene')||p.get('pano')||p.get('id')||'').trim().toLowerCase();
    const scene=byID.get(key)||(/^scene_\d+$/.test(key)?find(+key.slice(6)):null)
      ||(/^\d{1,3}$/.test(key)?(p.has('startscene')?find(originalOrder[+key])||find(+key):byID.get('pano'+key)||find(+key)):null);
    const mode=modes.includes(p.get('model'))?p.get('model'):null;
    const target=scene||(['h','v','f','startactions','skipintro'].some(k=>p.has(k))?find(28):first), pose=initial(target);
    let direct=!!scene||['true','1'].includes(p.get('skipintro'));
    const a=(p.get('startactions')||'').trim().match(/^lookat\(\s*([-+.\d]+)\s*,\s*([-+.\d]+)\s*(?:,\s*([-+.\d]+)\s*)?\)\s*;?$/i);
    for(const [i,tags,lo,hi] of [[0,['h','hlookat','view.hlookat'],-3600,3600],[1,['v','vlookat','view.vlookat'],-90,90],[2,['f','fov','view.fov'],12,140]]){
      const raw=tags.map(k=>p.get(k)).find(v=>v!=null)??a?.[i+1];
      if(raw?.trim()&&Number.isFinite(+raw)&&+raw>=lo&&+raw<=hi){pose[i]=+raw;direct=true}
    }
    const guide=p.get('route')==='1'&&highlights.includes(target.n);
    return {target,pose,direct:direct||guide,mode,guide}
  }
  const link=wanted();
  let guide=link.guide;
  function showGuide(){
    const i=highlights.indexOf(current?.n);
    $('route').hidden=!guide;$('home').hidden=guide;
    if(!guide)return;
    $('routeStep').textContent=(i+1)+' / '+highlights.length;
    $('before').disabled=i<=0;
    const end=i===highlights.length-1;
    setIcon($('after'),end?'check':'right',end?'Завершить показ':'Следующий вид')
  }
  function stopGuide(){
    guide=false;showGuide();updateURL();layout();stage.focus({preventScroll:true})
  }
  function step(i){
    if(i===highlights.length){stopGuide();toast('Свободный осмотр');return}
    const s=find(highlights[i]);if(!s)return;
    guide=true;go(s,null,'guide');showGuide();updateURL()
  }
  $('before').onclick=()=>step(highlights.indexOf(current.n)-1);
  $('after').onclick=()=>step(highlights.indexOf(current.n)+1);
  $('leave').onclick=stopGuide;

  let kr=null,current,readyFlag=false,started=link.direct,entered=false,complete=false,crossing=false,spinning=false,hidden=false,visible=true;
  let waitTimer,watchdog,fadeTimer,settleTimer,noticeTimer,linkTimer,hintTimer,broken=false,errorTimer,zoomAim=null,zoomTimer;
  let modalFrom=null,modelFrom=null,modelMode=defaultMode,machine=null,modelPromise=null,modelFault=false;
  const blocked=()=>!entered||!current||crossing||hidden||space.open||panel.open||!visible||document.hidden||!$('error').hidden;
  function toast(msg){
    clearTimeout(noticeTimer);$('spaceNotice').hidden=$('notice').hidden=true;
    const bar=space.open?$('spaceNotice'):$('notice');bar.hidden=false;bar.textContent=msg;noticeTimer=setTimeout(()=>bar.hidden=true,2300)
  }
  function pose(){return [((+kr.get('view.hlookat')%360+540)%360)-180,+kr.get('view.vlookat'),+kr.get('view.fov')]}
  function url(){
    const u=new URL(original);for(const key of keys)u.searchParams.delete(key);
    const selected=entered?current:link.direct?link.target:null;
    if(selected){
      u.searchParams.set('s',selected.scene);
      (entered?pose():link.pose).forEach((value,i)=>u.searchParams.set('hvf'[i],String(+value.toFixed(3))))
    }
    if(guide)u.searchParams.set('route','1');
    if(space.open){u.searchParams.set('model',modelMode);if(overview)u.searchParams.set('overview','1');if(furnished)u.searchParams.set('furniture','1')}
    return u.href
  }
  function updateURL(){
    clearTimeout(linkTimer);const next=url();if(next===location.href)return;
    try{history.replaceState(null,'',next)}catch{}
  }
  async function share(){
    if(!space.open&&!entered)return;
    closePanel(false);stop();kr?.call('stoplookto();stopmovements();');updateURL();const here=url();
    try{await navigator.clipboard.writeText(here);toast('Ссылка скопирована')}
    catch{
      openPanel('Прямая ссылка','copyMode',space.open?$('shareModel'):$('copy'));
      let input=el('input','linkbox');input.value=here;input.readOnly=true;input.setAttribute('aria-label','Ссылка');input.onclick=()=>input.select();
      body.append(el('p','','Скопируйте выделенную ссылку'),input);input.focus();input.select()
    }
  }
  // Cover uses real perspective views, with separate portrait frames.
  const places=[27,26,24,23],photos=['front','deck','living','bath'],roll=cover.querySelector('.panels'),bars=[...cover.querySelectorAll('.strip button')];
  let slide=0,stopped=reduce.matches,timer,deadline=0,remaining=6300,touchStart=null;
  const pictures=[roll.firstElementChild];
  function prepare(i){
    if(pictures[i])return pictures[i];
    const picture=el('picture'),image=el('img'),source=el('source');
    source.media='(max-aspect-ratio: 4/5)';source.srcset='ui/cover/'+photos[i]+'-p.jpg';
    image.alt='';image.decoding='async';image.src='ui/cover/'+photos[i]+'.jpg';
    picture.append(source,image);roll.append(picture);pictures[i]=picture;return picture
  }
  function runSlides(){
    const can=!started&&!cover.hidden&&!stopped&&!space.open&&!panel.open&&visible&&!document.hidden;
    cover.classList.toggle('freeze',!can);cover.classList.toggle('static',stopped);
    setIcon($('pause'),stopped?'play':'pause',stopped?'Включить смену кадров':'Остановить смену кадров');
    if(!can){
      if(timer){clearTimeout(timer);remaining=Math.max(50,deadline-performance.now());timer=0}
      return
    }
    if(timer)return;
    deadline=performance.now()+remaining;
    timer=setTimeout(()=>{timer=0;showSlide((slide+1)%4)},remaining);
    prepare((slide+1)%4)
  }
  function showSlide(i,manual=false){
    if(started)return;
    if(manual)stopped=true;clearTimeout(timer);timer=0;remaining=6300;
    const p=prepare(i),pic=p.lastElementChild;
    if(!pic.complete||!pic.naturalWidth){
      if(!pic.complete){const token=++slideToken;pic.addEventListener('load',()=>{if(slideToken===token)showSlide(i,manual)},{once:true})}
      runSlides();return
    }
    slideToken++;
    for(const x of pictures)if(x){
      x.classList.toggle('out',x!==p&&x.classList.contains('live'));x.classList.toggle('live',x===p)
    }
    slide=i;$('jump').setAttribute('aria-label','Перейти к панораме «'+title(find(places[i]))+'»');$('number').textContent='0'+(i+1);$('caption').textContent=title(find(places[i]));
    bars.forEach((b,j)=>{b.className=i===j?'now':'';b.setAttribute('aria-pressed',String(i===j))});
    runSlides()
  }
  let slideToken=0;
  bars.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===0));b.onclick=()=>showSlide(j,true)});
  $('prev').onclick=()=>showSlide((slide+3)%4,true);$('next').onclick=()=>showSlide((slide+1)%4,true);
  $('pause').onclick=()=>{stopped=!stopped;remaining=6300;runSlides()};
  cover.addEventListener('touchstart',e=>{touchStart=e.touches.length===1?e.touches[0]:null},{passive:true});
  cover.addEventListener('touchend',e=>{if(!touchStart||e.touches.length)return;const x=e.changedTouches[0].clientX-touchStart.clientX,y=e.changedTouches[0].clientY-touchStart.clientY;touchStart=null;if(Math.abs(x)>46&&Math.abs(x)>1.4*Math.abs(y))showSlide((slide+(x>0?3:1))%4,true)},{passive:true});
  $('jump').onclick=()=>enter(find(places[slide]));$('start').onclick=()=>enter(first);

  function hideHint(){clearTimeout(hintTimer);$('hint').hidden=true}
  function spin(on){
    spinning=!!on;if(kr)kr.set('autorotate.enabled',spinning);
    $('stop').hidden=!spinning
  }
  function stop(){
    if(spinning)spin(false);clearTimeout(zoomTimer);zoomAim=null
  }
  function clean(on){
    hidden=on;viewer.classList.toggle('clean',on);$('restore').hidden=!on;hideHint();stage.pathArrows?.reset();layout();
    if(entered)stage.focus({preventScroll:true})
  }
  function back(){
    if(!entered)return;
    closePanel(false);stop();clean(false);
    clearTimeout(fadeTimer);clearTimeout(linkTimer);clearTimeout(noticeTimer);
    $('notice').hidden=$('partial').hidden=$('loading').hidden=true;
    guide=false;showGuide();
    started=entered=link.direct=false;link.target=first;link.pose=initial(first);viewer.inert=true;
    cover.hidden=false;cover.inert=false;cover.classList.remove('leaving');stopped=reduce.matches;
    showSlide(0);$('start').focus({preventScroll:true});go(first,initial(first),'init');updateURL()
  }
  function enter(s,p){
    if(entered||started)return;
    started=true;runSlides();link.target=s;link.pose=p||initial(s);$('start').disabled=true;
    if(readyFlag)go(s,link.pose,'init');
    if(complete&&readyFlag)show();else $('loading').hidden=false
  }
  function show(){
    if(!started||entered||!current||!$('error').hidden)return;
    entered=true;viewer.inert=false;cover.inert=true;$('start').disabled=false;
    $('loading').hidden=true;cover.classList.add('leaving');clearTimeout(timer);timer=0;
    if(link.direct||reduce.matches)cover.hidden=true;else fadeTimer=setTimeout(()=>cover.hidden=true,450);
    if(!space.open)stage.focus({preventScroll:true});layout();updateURL();
    if(!reduce.matches&&!link.direct&&!space.open){
      $('hint').replaceChildren(icon('drag'),coarse.matches?'Проведите для осмотра':'Потяните, чтобы осмотреться');
      $('hint').hidden=false;hintTimer=setTimeout(hideHint,2750)
    }
  }
  function layout(){sizeDoors();stage.pathArrows?.resize();stage.pathArrows?.updateView()}
  function failed(){
    clearTimeout(watchdog);clearTimeout(waitTimer);$('loading').hidden=true;$('error').hidden=false;arrived();
    if(!space.open)$('error').querySelector('button').focus()
  }
  function imageError(){
    broken=true;clearTimeout(errorTimer);
    errorTimer=setTimeout(()=>{
      if(!complete&&!entered)failed();
      else if(broken){hideHint();$('partial').hidden=false;arrived()}
    },complete?120:2500)
  }
  function loading(){
    complete=false;broken=false;$('partial').hidden=true;clearTimeout(errorTimer);clearTimeout(watchdog);clearTimeout(waitTimer);
    waitTimer=setTimeout(()=>{if(started&&!complete)$('loading').hidden=false},620);
    watchdog=setTimeout(()=>{if(!current||(!entered&&!complete))failed();
      else if(!complete){$('loading').hidden=true;$('partial').hidden=false;arrived()}
    },15000)
  }
  function loaded(){
    if(!current||!$('error').hidden)return;
    complete=true;clearTimeout(waitTimer);clearTimeout(watchdog);clearTimeout(errorTimer);
    if(crossing){clearTimeout(settleTimer);settleTimer=setTimeout(arrived,1050)}
    $('loading').hidden=true;
    if(started)show();if(broken)$('partial').hidden=false
  }
  function arrived(){
    clearTimeout(settleTimer);crossing=false;layout()
  }
  function ready(){
    const all=kr.get('scene')?.getArray();
    if(!all||all.length!==rooms.length||all.some(o=>!byID.has(o.name))||!stage.pathArrows){failed();return}
    readyFlag=true;go(link.target,link.pose,'init')
  }
  function view(){
    positionDoors();
    if(!entered||!current||space.open||document.hidden||spinning)return;
    clearTimeout(linkTimer);linkTimer=setTimeout(updateURL,340)
  }
  function scene(){
    current=byID.get(kr.get('xml.scene'));if(!current)return;
    $('where').textContent=title(current);
    $('zone').textContent='Панорамы  ·  '+current.serial+' / 0'+rooms.length;
    name($('places'),title(current)+'. Все панорамы');
    showGuide();newDoors();stage.pathArrows?.updateLabels();layout();if(entered)updateURL()
  }
  function look(p,animate){
    const args=[p[0],p[1],clamp(p[2],44,96)].join(',');
    kr.call(animate&&!reduce.matches?'lookto('+args+',smooth(160,-160,320),true,true);':'lookat('+args+');')
  }
  function reset(){
    if(!current)return;closePanel();stop();kr.call('stopmovements();stoplookto();');look(initial(current),true)
  }
  function go(s,p,mode='menu'){
    if(!s)return;
    if(guide&&!['guide','init','retry'].includes(mode)){guide=false;showGuide()}
    closePanel(false);stop();hideHint();stage.pathArrows?.reset();
    if(!started&&mode!=='init'){enter(s,p);return}
    p=p||initial(s);
    if(mode==='walk'&&innerHeight>innerWidth){
      if(Math.abs(((p[0]-s.view[0]+540)%360)-180)<16)p=portrait[s.n];
      p=[p[0],p[1],Math.max(p[2],90)];
    }
    if(!readyFlag){link.target=s;link.pose=p;return}
    if(current)kr.call('stoplookto();stopmovements();');
    clearTimeout(settleTimer);clearTimeout(noticeTimer);$('notice').hidden=true;
    if(s===current&&mode!=='retry'){arrived();look(p,entered)}
    else{
      const motion=entered&&!reduce.matches&&mode!=='retry';
      const keep=mode==='keepview';
      const flags=keep?'null':'view.hlookat='+p[0]+'&view.vlookat='+p[1]+'&view.fov='+clamp(p[2],44,96);
      crossing=motion;loading();
      kr.call('loadscene('+s.scene+','+flags+',MERGE'+(keep?'|KEEPVIEW':'')+','+(motion?'BLEND(0.78)':'NOBLEND')+');')
    }
    if(entered&&!space.open){stage.focus({preventScroll:true});updateURL()}
  }
  // Названия закреплены на реальных проемах, независимо от положения стрелок на полу.
  const openings={"28":[[27,51.58,-1]],"27":[[26,-69,-6],[28,87,1]],"26":[[20,18,0],[27,-155,5]],"20":[[21,-5,1],[26,-176,0]],"21":[[25,-106,1],[24,-1,1],[23,34,1],[22,100,1],[20,179,1]],"24":[[21,179,1]],"25":[[21,47,1]],"22":[[21,-50,1]],"23":[[21,-88,1]]};
  const notes=$('notes');
  let doors=[],labelsOn=true,doorTap=null,sw=0,sh=0,limitTop=0,limitBottom=0;
  const doorBoxes=[];
  function doorGo(d){
    if(blocked()||!labelsOn||!doors.includes(d))return;

    const link=kr.get('hotspot').getArray().find(h=>h.linkedscene===d.target.scene);
    go(d.target,link?String(link.arrival).split(',').map(Number):initial(d.target),'walk')
  }
  function newDoors(){
    doorTap=null;doorBoxes.length=0;notes.classList.remove('aimed');notes.replaceChildren();
    doors=(openings[current.n]||[]).map(([n,h,v])=>{
      const target=find(n),node=el('div','note'),line=el('i'),dot=el('b');
      const caption=exitTitle(current.n,target);
      const b=el('button','',caption);
      b.type='button';b.dataset.room=n;b.setAttribute('aria-label','Перейти · '+caption);b.append(icon('right'));
      node.append(line,dot,b);notes.append(node);
      const item={target,h,v,node,b,line,width:0};
      b.onclick=()=>doorGo(item);
      return item
    });
  }
  function sizeDoors(){
    if(!doors.length||!kr){doorBoxes.length=0;return}
    sw=stage.clientWidth;sh=stage.clientHeight;
    limitTop=Math.max(52,$('top').getBoundingClientRect().bottom+7);
    limitBottom=Math.min(sh-64,$('dock').getBoundingClientRect().top-9);
    for(const d of doors){d.node.hidden=false;d.width=d.b.offsetWidth||135}
    positionDoors()
  }
  function positionDoors(){
    doorBoxes.length=0;
    const off=!doors.length||!labelsOn||blocked()||!sw||!sh;
    notes.style.visibility=off?'hidden':'';
    if(off)return;
    const scaleX=sw/Number(kr.get('stagewidth')),scaleY=sh/Number(kr.get('stageheight'));
    for(const d of doors){
      const p=kr.spheretoscreen(d.h,d.v);
      const x=p?.x*scaleX,y=p?.y*scaleY;
      if(!(x>=9&&x<=sw-9&&y>limitTop-5&&y<limitBottom-9)){d.node.hidden=true;continue}
      const hw=d.width/2,cx=clamp(x,hw+7,sw-hw-7),dx=cx-x;
      const delta=sh<480?39:sh<655?47:54;
      let placed=false;
      for(const dy of [-delta,delta,-delta-49,delta+49,-delta-98]){
        const cy=y+dy;
        if(cy-22<limitTop||cy+22>limitBottom-42)continue;
        if(doorBoxes.some(box=>Math.abs(cx-box.x)<hw+box.halfWidth+6&&Math.abs(cy-box.y)<box.halfHeight+23))continue;
        d.node.style.transform='translate3d('+x+'px,'+y+'px,0)';
        d.line.style.transform='rotate('+Math.atan2(dy,dx)+'rad) scaleX('+Math.hypot(dx,dy)+')';
        d.b.style.transform='translate3d('+(dx-hw)+'px,'+(dy-22)+'px,0)';
        doorBoxes.push({door:d,x:cx,y:cy,halfWidth:hw,halfHeight:22},{door:d,x,y,halfWidth:17,halfHeight:17});
        placed=true;break
      }
      d.node.hidden=!placed;
      if(placed){
        const tab=doorBoxes.some(b=>b.door!==d&&b.door.target===d.target)?-1:0;
        if(d.b.tabIndex!==tab)d.b.tabIndex=tab
      }
    }
  }
  // Передаем перетаскивание и щипок самому плееру, переход выполняем только по нажатию.
  function hitDoor(e){
    if(!stage.contains(e.target)||blocked()||!labelsOn||e.target.closest('button,a,input,[role="button"]'))return;
    const d=doorBoxes.find(r=>Math.abs(e.clientX-r.x)<r.halfWidth&&Math.abs(e.clientY-r.y)<r.halfHeight)?.door;
    if(d&&!stage.querySelector('.tour-author'))return d
  }
  function doorHover(d){
    for(const q of doors)q.node.classList.toggle('over',d===q);
    notes.classList.toggle('aimed',!!d)
  }
  const cancelDoor=()=>{doorTap=null;doorHover(null)};
  stage.addEventListener('pointerdown',e=>{
    cancelDoor();
    if(e.isPrimary&&!e.button){
      const d=hitDoor(e);if(d){doorTap={d,x:e.clientX,y:e.clientY,id:e.pointerId,time:e.timeStamp};doorHover(d)}
    }
  },true);
  stage.addEventListener('pointermove',e=>{
    if(doorTap&&(doorTap.id!==e.pointerId||Math.hypot(e.clientX-doorTap.x,e.clientY-doorTap.y)>8))cancelDoor();
    if(e.pointerType!=='touch'&&!e.buttons)doorHover(hitDoor(e))
  },true);
  window.addEventListener('pointerup',e=>{
    const a=doorTap;if(!a)return;cancelDoor();
    if(a.id!==e.pointerId||e.timeStamp-a.time>575||Math.hypot(e.clientX-a.x,e.clientY-a.y)>8||a.d!==hitDoor(e))return;
    requestAnimationFrame(()=>doorGo(a.d))
  },true);
  // Смена фокуса с кнопки на плеер при первом касании не отменяет переход.
  window.addEventListener('blur',cancelDoor);
  for(const name of ['contextmenu','pointercancel'])window.addEventListener(name,cancelDoor,true);
  stage.addEventListener('pointerleave',cancelDoor);
  document.fonts.ready.then(sizeDoors);
  stage.pathArrowsOptions={
    label:s=>destination(s),blocked,avoid:()=>doorBoxes,
    hasLabel:s=>doorBoxes.some(box=>box.door.target.scene===s.linkedscene),
    navigate:s=>{
      if(blocked())return;
      const next=byID.get(s.linkedscene),offset=Number(s.headingoffset)||0;
      if(s.keepview){
        const [h,v]=pose(),delta=Math.abs(((h-Number(s.ath)+540)%360)-180);
        if(delta>34||Math.abs(v)>26){
          go(next,String(s.arrival).split(',').map(Number),'walk');return
        }
      }
      if(s.keepview&&offset){
        kr.call('stoplookto();stopmovements();');
        const [h,v,f]=pose();
        go(next,[((h+offset+540)%360)-180,v,f],'walk')
      }else if(s.keepview)go(next,null,'keepview');
      else go(next,String(s.arrival).split(',').map(Number),'walk')
    }
  };
  $('again').onclick=()=>go(current,pose(),'retry');
  $('dismiss').onclick=()=>{$('partial').hidden=true;stage.focus()};
  $('home').onclick=()=>go(first,initial(first));$('stop').onclick=stop;$('restore').onclick=()=>clean(false);
  $('copy').onclick=share;$('shareModel').onclick=share;
  function openPanel(title,type,origin){
    stop();hideHint();stage.pathArrows?.reset();
    $('heading').textContent=title;panel.className=type;body.replaceChildren();
    if(!panel.open){modalFrom=document.activeElement?.matches('button')?document.activeElement:origin||$('options');panel.showModal()}
    runSlides();layout();body.scrollTop=0;$('close').focus({preventScroll:true})
  }
  function closePanel(focus=true){
    if(!panel.open)return;panel.close();body.replaceChildren();runSlides();
    if(focus){const target=modalFrom?.isConnected&&!modalFrom.hidden?modalFrom:entered?$('options'):$('spec');target.focus({preventScroll:true})}
    layout()
  }
  const captions={"27-28":"На улицу","26-27":"Во двор","20-26":"На веранду","21-20":"К выходу","21-24":"Кухня-гостиная","24-21":"В коридор","25-21":"В коридор","22-21":"В коридор","23-21":"В коридор"};
  function exitTitle(from,target){return captions[from+'-'+target?.n]||target?.name||''}
  function destination(spot){return exitTitle(current?.n,byID.get(spot.linkedscene))}
  function destinations(){
    openPanel('Куда отсюда пройти','settings',$('options'));
    for(const spot of kr.get('hotspot').getArray()){
      if(!byID.has(spot.linkedscene))continue;
      body.append(button(destination(spot),'arrow',()=>go(byID.get(spot.linkedscene),String(spot.arrival).split(',').map(Number),'walk'),'row'))
    }
    body.append(button('Все панорамы','tiles',gallery,'row'))
  }
  function info(){
    openPanel('Место заземления','specs',entered?$('project'):$('spec'));
    const photo=el('img','hero');photo.src='share.jpg';photo.alt='Фасад дома с крытой верандой';
    const details=el('p','numbers','Дрокино  ·  Одноэтажный дом');
    const copy=el('p','brief','В дом входят через крытую веранду. Коридор ведёт в кухню-гостиную. По обе стороны от него расположены спальни. Окно первой выходит на веранду, второй — во двор.');
    const actions=el('div','specActions');
    actions.append(button('3D модель','box',()=>model('first')),button('Короткий показ','route',()=>step(0)));
    body.append(photo,details,copy,actions);
    const note=el('p','noteText','3D модель собрана по панорамам. Размеры комнат и границы участка приблизительные. Во вкладке «С мебелью» показан пример расстановки.');
    const a=el('a','external','Панорамы · Денис Антропов');a.href='https://yarskphoto.ru';a.rel='noopener noreferrer';a.target='_blank';a.append(icon('diagonal'));
    body.append(note,a)
  }
  $('spec').onclick=$('project').onclick=info;
  function gallery(){
    openPanel('Панорамы','gallery',$('places'));
    let active;
    for(const [name,group]of modes.map(k=>[floors[k],rooms.filter(r=>r.floor===k)])){
      const label=el('b','group',name);label.append(el('small','',group.length));
      const grid=el('div','pictures');body.append(label,grid);
      for(const s of group){
        let b=button(title(s),null,()=>go(s),'picture');b.dataset.n=s.n;
        b.prepend(photo(s),el('small','',s.serial));
        if(s===current){b.setAttribute('aria-current','location');b.append(icon('check'));active=b}
        grid.append(b)
      }
    }
    if(active)body.scrollTop=Math.max(0,active.offsetTop-body.offsetTop-(body.clientHeight-active.offsetHeight)/2)
  }
  $('places').onclick=gallery;
  function options(){
    openPanel('Управление','settings',$('options'));
    const line=(label,glyph,fn,cls='')=>body.append(button(label,glyph,fn,'row '+cls));
    if(guide)line('Завершить короткий показ','x',()=>{closePanel(false);stopGuide()});
    else line('Короткий показ · 8 панорам','route',()=>step(0),'guidedStart');
    line('Куда отсюда пройти','route',destinations);
    if(!$('places').getClientRects().length)line('Все панорамы','tiles',gallery);
    line(labelsOn?'Скрыть названия на дверях':'Показать названия на дверях','pins',()=>{labelsOn=!labelsOn;cancelDoor();closePanel()});
    if(!$('project').getClientRects().length)line('О доме','info',info,'smallInfo');
    line('Как смотреть тур','help',help);
    line('Скопировать ссылку','share',share,'compact');
    if(document.fullscreenEnabled)line($('expand').getAttribute('aria-label'),document.fullscreenElement?'shrink':'expand',fullscreen,'compact');
    line('Начальный ракурс','target',reset);
    if(!reduce.matches)line('Вращать панораму','orbit',()=>{closePanel(false);stage.focus();spin(true)});
    line('Скрыть управление','off',()=>{closePanel(false);clean(true)});
    line('К заставке','house',back);
    const nav=el('div','sequence');const adjacent=i=>go(rooms[(rooms.indexOf(current)+rooms.length+i)%rooms.length]);
    nav.append(button('Предыдущая панорама','left',()=>adjacent(-1),'',false),button('Панорама '+current.serial+' из '+rooms.length,null,gallery),button('Следующая панорама','right',()=>adjacent(1),'',false));
    body.append(nav)
  }
  function help(){
    openPanel('Как смотреть тур','help',$('options'));
    for(const [label,copy]of [
      ['Осмотр','Потяните панораму мышью или пальцем. Для приближения используйте колесо мыши или разведите два пальца.'],
      ['Короткий показ','Восемь ракурсов дома и участка. Перелистывайте их стрелками на верхней панели. Любой переход через дверь вернёт свободный осмотр.'],
      ['Переходы','Нажмите на название у двери, белый ромб, стрелку или круг перед ней. Чтобы увидеть все панорамы, нажмите на название текущего места внизу экрана.'],
      ['3D модель','Нажмите на крышу, чтобы увидеть комнаты. «Общий вид» покажет открытый этаж вместе с участком. Потяните модель, чтобы повернуть ее. Номер или фотография открывают панораму. Во вкладке «С мебелью» показан один из вариантов расстановки.'],
      ['Масштаб','Увеличьте модель колесом мыши или двумя пальцами. Чтобы сдвинуть ее, потяните двумя пальцами или мышью с зажатой клавишей Shift.'],
      ['Клавиатура','Стрелки для поворота, плюс и минус для масштаба. Tab выбирает действие, Enter выполняет его. H скрывает управление, Esc возвращает его или закрывает окно.']
    ]){const p=el('p');p.append(el('b','',label),copy);body.append(p)}
    body.append(button('Управление','left',options,'row'))
  }
  $('options').onclick=options;$('close').onclick=()=>closePanel();
  panel.oncancel=e=>{e.preventDefault();closePanel()};
  panel.onclick=e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()}};
  async function fullscreen(){
    closePanel();try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{toast('Полный экран недоступен в этом окне')}
  }
  $('expand').hidden=!document.fullscreenEnabled;$('expand').onclick=fullscreen;
  document.addEventListener('fullscreenchange',()=>{
    setIcon($('expand'),document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Выйти из полного экрана':'На весь экран');layout()
  });

  // Both the numbered markers and the room list use the same camera identifiers.
  const canvas=$('doll'),points=$('points'),rail=$('locations'),tip=$('tip'),msg=$('status3d');
  let activePin=null,pins=[],pinVisible=true,moduleLoaded=false;
  function pinLabel(s){return s.name+(s.area&&!s.group?' · '+s.area+' м²':'')}
  function highlight(record){
    if(activePin===record)return;
    for(const node of pins){node.btn.classList.toggle('active',node===record);node.row.classList.toggle('active',node===record)}
    activePin=record;tip.hidden=!record||record.btn.hidden||points.hidden;
    if(!tip.hidden){tip.textContent=pinLabel(record.s);putTip()}
  }
  function putTip(){
    if(!activePin||tip.hidden)return;
    const {x,y}=activePin;
    tip.style.left=clamp(x-tip.offsetWidth/2,4,points.clientWidth-tip.offsetWidth-5)+'px';
    tip.style.top=(y<63?y+24:y-60)+'px'
  }
  function project(point,w,h,yaw,elev,scale){
    
    $('less').disabled=scale<=.401;$('more').disabled=scale>=3.799;
    const limit=45.1;
    for(const b of pins){
      let [x,y,z]=b.s.mark;

      const [u,v]=point(x,y,z);
      b.originX=b.x=u;b.originY=b.y=v;
      b.btn.hidden=u<-4||u>w+4||v<-4||v>h+4
    }
    const show=pins.filter(b=>!b.btn.hidden);
    // В тесном коридоре сохраняем порядок дверей и место для нажатия каждого номера.
    for(let k=0;k<145;k++){
      let settled=true;
      for(let i=0;i<show.length;i++){
        const a=show[i];
        for(let j=0;j<i;j++){
          const b=show[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.max(Math.abs(dx),Math.abs(dy));
          if(d>=limit)continue;
          if(d<44.3)settled=false;
          const move=(limit-d)*.51;
          const x=Math.abs(dx)>=Math.abs(dy)?(dx<0?-1:1):0,y=x?0:(dy<0?-1:1);
          a.x+=x*move;a.y+=y*move;b.x-=x*move;b.y-=y*move
        }
      }
      for(const b of show){
        const x=clamp(b.x,22,w-22),y=clamp(b.y,22,h-22);
        if(Math.max(Math.abs(x-b.x),Math.abs(y-b.y))>.1)settled=false;
        b.x=x;b.y=y
      }
      if(settled)break
    }
    for(const b of show){
      b.btn.style.transform='translate3d('+Math.round(b.x-22)+'px,'+Math.round(b.y-22)+'px,0)';
      const dx=b.originX-b.x,dy=b.originY-b.y,dist=Math.hypot(dx,dy);
      b.line.hidden=dist<17;
      if(!b.line.hidden){b.line.style.width=dist+'px';b.line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'}
    }
    if(activePin){tip.hidden=activePin.btn.hidden||points.hidden;if(!tip.hidden){tip.textContent=pinLabel(activePin.s);putTip()}}
  }
  function populate(){
    const scene=entered?current:link.direct?link.target:null;
    canvas.dataset.location=scene?.n||first.n;
    pins=[];highlight(null);points.replaceChildren();rail.replaceChildren();
    const group=rooms.filter(r=>r.floor===modelMode);
    if(modelMode==='first')group.unshift(find(26));
    $('railTitle').textContent=(modelMode==='first'?'Дом и веранда':floors[modelMode])+'  ·  '+group.length;
    let focus;
    for(const s of group){
      const fn=()=>{closeModel(false);if(!started)enter(s);else go(s)};
      const row=button(s.name,null,fn,'place'),btn=button(s.name,null,fn,'pin',false);
      if(s.area&&!s.group){
        const caption=el('span','placeName',s.name);
        caption.append(el('span','placeArea',s.area+' м²'));row.replaceChildren(caption)
      }
      row.prepend(photo(s),el('small','',s.serial));
      btn.append(el('span','',s.serial));btn.removeAttribute('title');btn.hidden=true;
      btn.dataset.n=row.dataset.n=s.n;
      if(s===scene){focus=row;row.setAttribute('aria-current','location');btn.setAttribute('aria-current','location')}
      const line=el('i','line');line.hidden=true;btn.prepend(line);
      const pin={btn,row,s,line,x:0,y:0};pins.push(pin);
      for(const item of [row,btn]){
        item.onpointerenter=e=>{if(e.pointerType==='mouse')highlight(pin)};
        item.onpointerleave=()=>highlight(null);item.onfocus=()=>{if(item.matches(':focus-visible'))highlight(pin)};
        item.onblur=()=>highlight(null)
      }
      rail.append(row);points.append(btn)
    }
    rail.scrollLeft=rail.scrollTop=0;
    if(focus){
      const f=focus.getBoundingClientRect(),r=rail.getBoundingClientRect();
      if(f.right>r.right||f.bottom>r.bottom){rail.scrollLeft=f.left-r.left-(r.width-f.width)/2;rail.scrollTop=f.top-r.top-(r.height-f.height)/2}
    }
  }
  // A separate choice for the wide view keeps the room controls intact at normal scale.
  const smallOverview=matchMedia('(max-width:760px),(max-height:560px)');
  let overview=false,smallMarkers=false,furnished=false;
  function fitOut(on){
    furnished=!!on;
    $('furnish').setAttribute('aria-pressed',String(furnished));
    document.querySelector('#space .fineprint').textContent=furnished?'Пример расстановки. Размеры условны.':'Схема по панорамам. Размеры условны.';
    machine?.furnish(furnished)
  }
  $('furnish').onclick=()=>{
    if(furnished)return;
    fitOut(true);changeMode('first',false,false,true);
    toast('Пример расстановки мебели')
  };
  const compactView=()=>overview&&smallOverview.matches;
  smallOverview.addEventListener('change',()=>{if(space.open){highlight(null);showControls()}});
  function openHouse(){
    if(space.open)changeMode(modelMode==='outside'?'first':modelMode,false,false)
  }
  $('instructions').onclick=()=>{
    if(overview||modelMode==='outside')openHouse();
    else changeMode(modelMode,false,true)
  };
  function changeMode(mode,instant=false,wide=overview&&mode!==modelMode,decorated=furnished){
    $('spaceNotice').hidden=true;fitOut(mode==='first'&&decorated);
    overview=mode!=='outside'&&wide;
    modelMode=mode;modes.forEach(t=>document.querySelector('[data-mode="'+t+'"]').setAttribute('aria-pressed',String(t===mode&&!furnished)));
    const exterior=mode==='outside';
    $('motionTip').textContent=exterior?'Снять крышу':overview?'Приблизить этаж':'Общий вид';
    $('instructions').title=exterior?'Снять крышу и приблизить дом':overview?'Приблизить выбранный этаж':'Показать этаж вместе со всем участком';
    $('instructions').firstElementChild.replaceWith(icon(exterior||overview?'floor1':'box'));
    populate();showControls();machine?.show(mode,instant,overview);updateURL()
  }
  function no3d(restored=false){
    modelFault=!restored;
    if(restored){msg.hidden=true;showControls();if(space.open)machine?.show(modelMode,true,overview);return}
    msg.className='';msg.hidden=false;
    const retry=button('Повторить',null,()=>{if(machine||!moduleLoaded)location.reload();else requestModel()});
    msg.replaceChildren(el('span','','Модель не загрузилась. Все панорамы доступны в списке.'),retry);showControls()
  }
  function showControls(){
    const offline=!machine||modelFault;
    $('furnish').disabled=offline;
    const showPins=compactView()?smallMarkers:pinVisible;
    points.hidden=offline||!showPins;$('instructions').hidden=offline;
    $('markers').setAttribute('aria-pressed',String(showPins));
    name($('markers'),showPins?'Скрыть точки':'Показать точки');
    space.querySelector('.zoom').hidden=offline;
    $('markers').disabled=offline;canvas.hidden=offline;canvas.tabIndex=offline?-1:0
  }
  function requestModel(){
    if(modelPromise||machine)return;
    msg.hidden=false;msg.className='busy';msg.textContent='Загружаем модель…';
    modelPromise=import('./model/house.js?v=dro-125-01').then(m=>{moduleLoaded=true;return m.makeModel(canvas,project,no3d,openHouse)}).then(obj=>{
      machine=obj;machine.furnish(furnished);modelFault=false;msg.hidden=true;showControls();
      if(space.open)machine.show(modelMode,true,overview)
    }).catch(()=>{modelPromise=null;no3d()})
  }
  function model(mode,wide=false,decorated=false){
    if(space.open||!$('error').hidden)return;
    closePanel(false);hideHint();stage.pathArrows?.reset();stop();
    if(entered)kr.call('stopmovements();stoplookto();');
    modelFrom=entered?$('model'):$('showcase');
    space.showModal();$('exitModel').focus({preventScroll:true});runSlides();showControls();
    changeMode(modes.includes(mode)?mode:defaultMode,true,wide,decorated);
    requestModel();layout()
  }
  function closeModel(focus=true){
    if(!space.open)return;
    machine?.hide();highlight(null);space.close();$('spaceNotice').hidden=true;
    if(focus)modelFrom?.focus({preventScroll:true});
    layout();runSlides();updateURL()
  }
  for(const item of document.querySelectorAll('[data-mode]'))item.onclick=()=>changeMode(item.dataset.mode,false,false,false);
  $('showcase').onclick=()=>model('first');
  $('model').onclick=()=>model(current?.floor||'first');
  $('exitModel').onclick=()=>closeModel();space.oncancel=e=>{e.preventDefault();closeModel()};
  $('markers').onclick=()=>{
    if(compactView())smallMarkers=!smallMarkers;else pinVisible=!pinVisible;
    highlight(null);showControls()
  };
  $('more').onclick=()=>machine?.zoom(1.26);$('less').onclick=()=>machine?.zoom(1/1.26);$('align').onclick=()=>machine?.reset();
  function direction(key){
    if(!kr||!entered||blocked())return;
    if(key==='+'||key==='='||key==='-'){
      const aim=clamp((zoomAim??pose()[2])+(key==='-'?7:-7),44,96);zoomAim=aim;clearTimeout(zoomTimer);
      if(reduce.matches)kr.set('view.fov',aim);else kr.call('tween(view.fov,'+aim+',0.19,easeOutQuad);');
      zoomTimer=setTimeout(()=>zoomAim=null,230)
    }else{
      const [h,v]=pose(),pitch=key==='ArrowDown'?6:key==='ArrowUp'?-6:0;
      const attr=pitch?'view.vlookat':'view.hlookat',aim=pitch?clamp(v+pitch,-90,90):h+(key==='ArrowLeft'?-10:10);
      if(reduce.matches)kr.set(attr,aim);else kr.call('tween('+attr+','+aim+',0.20,easeOutQuad);')
    }
  }
  document.addEventListener('keydown',e=>{
    if(panel.open||e.altKey||e.ctrlKey||e.metaKey||!$('error').hidden)return;
    const key=e.key,isZoom=['+','=','-'].includes(key),isArrow=key.startsWith('Arrow');
    if(space.open){
      if(!machine||modelFault)return;
      if(isZoom){e.preventDefault();machine.zoom(key==='-'?1/1.2:1.2)}
      if(isArrow&&!rail.contains(e.target)){
        e.preventDefault();machine.turn(key==='ArrowLeft'?.18:key==='ArrowRight'?-.18:0,key==='ArrowUp'?.12:key==='ArrowDown'?-.12:0)
      }
      return
    }
    if(!entered)return;
    if(spinning)spin(false);hideHint();
    if(key==='Escape'&&hidden){clean(false);return}
    if(key==='Escape'&&guide){stopGuide();return}
    if(e.code==='KeyH'||e.code==='KeyS'){clean(e.code==='KeyH'&&!hidden);return}
    if(isArrow||isZoom){e.preventDefault();direction(key)}
  });
  // After dismissing the native krpano menu outside its bounds, krpano can
  // cancel the next touchend, suppressing the browser click on the toolbar.
  let toolbarTap=null;
  viewer.addEventListener('touchstart',e=>{
    const button=e.target.closest('.chrome button');
    toolbarTap=button&&e.touches.length===1?{button,start:e.touches[0],time:e.timeStamp}:null
  },{passive:true});
  viewer.addEventListener('touchend',e=>{
    const tap=toolbarTap;toolbarTap=null;
    if(!tap||e.touches.length||e.timeStamp-tap.time>550)return;
    const {clientX:x,clientY:y,identifier}=e.changedTouches[0];
    if(identifier!==tap.start.identifier||Math.hypot(x-tap.start.clientX,y-tap.start.clientY)>10)return;
    requestAnimationFrame(()=>{
      if(e.defaultPrevented&&tap.button.contains(document.elementFromPoint(x,y)))tap.button.click()
    })
  },{passive:true});
  document.addEventListener('pointerdown',()=>{hideHint();stop()},true);
  document.addEventListener('wheel',()=>{hideHint();stop()},{passive:true});
  function visibility(){
    const off=!visible||document.hidden;
    if(off){stop();hideHint();stage.pathArrows?.reset();machine?.suspend()}
    else if(space.open)machine?.render();
    viewer.classList.toggle('inactive',off);runSlides();layout()
  }
  if('IntersectionObserver' in window)new IntersectionObserver(items=>{visible=items[0].isIntersecting;visibility()}).observe(viewer);
  document.addEventListener('visibilitychange',visibility);
  reduce.addEventListener('change',()=>{
    stopped=reduce.matches;stop();hideHint();runSlides();
    if(kr&&current)kr.call('stoplookto();stopmovements();');if(reduce.matches)arrived();
    if(panel.open&&panel.classList.contains('settings'))options()
  });
  window.addEventListener('resize',layout);
  window.addEventListener('pagehide',()=>{visible=false;visibility()});window.addEventListener('pageshow',()=>{visible=true;visibility()});
  window.Estate={ready,scene,view,loaded,imageError,arrived,failed,share,model:()=>model(current?.floor),reset,gallery,info};
  if(link.direct){cover.inert=true;cover.hidden=true;$('loading').hidden=false}
  else {bars[0].className='now';runSlides()}
  if(link.mode)model(link.mode,original.searchParams.get('overview')==='1',original.searchParams.get('furniture')==='1');
  if(typeof embedpano!=='function'){failed();return}
  loading();
  embedpano({
    id:'krpanoSWFObject',target:'pano',xml:null,html5:'only',mobilescale:1,passQueryParameters:false,
    initvars:{'display.autofullscreen':false},
    onerror:failed,onready(k){
      kr=k;kr.set('events.onxmlerror','js(Estate.failed());');
      kr.call('loadpano(tour.xml?v=dro-125-01,null,MERGE);')
    }
  })
})();
