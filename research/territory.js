(() => {
  const tabs=document.querySelector('.themeTabs'), header=tabs.closest('header');
  const research=document.createElement('main');
  research.id='territory'; research.hidden=true;
  header.after(research);
  const topics={services:'Обеспеченность сервисами',building:'Здания',landuse:'Землепользование',transport:'Транспортные связи'};
  research.innerHTML=`<div class="themeHero"><div class="themeEyebrow">Советское ГП / Существующее положение</div><h2>Исследование территории</h2></div>
  <section class="themeMapSection"><div class="themeMapHeader"><h3>Тематические карты</h3></div><div class="research-grid"><aside class="themeMapControls"><h3>Слои карты</h3><div id="researchTopics" class="themeLayerButtons"></div><div class="themeLayerButtons"><button id="provisionMap">Охват жителей по кварталам →</button><button id="territoryExtent">Все поселение</button></div></aside><div id="researchMap" class="themeMapMount"></div></div><div id="researchCount" class="themeMapFooter" aria-live="polite"></div></section>`;
  const css=document.createElement('style');css.textContent=`
  .themePage .themeHero>.themeAction[data-theme-map],.themePage .themeEyebrow{display:none!important}
  .themePage .themeHero{padding:4px 0 12px!important;margin-bottom:12px!important}.themePage .themeHero h2{margin:0 0 6px!important}
  #territory{background:#272727;color:#eee;padding:24px clamp(12px,2.5vw,48px) 40px}
  #territory .themeHero{padding:10px 0 24px}#territory .themeHero h2{color:#f4b9b5}
  .research-grid{display:grid;grid-template-columns:clamp(210px,21%,310px) minmax(0,1fr)}
  #researchMap #map>.research-filter,#researchMap #map>.research-key{display:block}
  #researchMap .research-filter select{margin:4px 0 8px}
  #researchDrawing{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
  #researchDrawing circle,#researchDrawing path:has(title){pointer-events:visiblePainted}
  #researchMap #projectMapTag{display:none!important}
    .indicator-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 16px;background:#303030}.indicator-tabs button{color:white;background:#363636;border:1px solid #666;padding:8px}.themeTabs .economy-tab:focus:not(:focus-visible){outline:none}.indicator-tabs .active{background:#c63434}
  [hidden]{display:none!important}@media(max-width:720px){.research-grid{grid-template-columns:1fr}#researchTopics{display:flex;flex-wrap:wrap;gap:4px}#researchTopics button{width:auto}.research-side{padding:10px}.research-side h3{margin:0}.research-key{max-width:45%}}
  `;document.head.append(css);
  function button(label,parent,action){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;parent.append(b);return b}
  const group=document.createElement('nav');group.className='indicator-tabs';group.hidden=true;header.after(group);
  const themes=[...tabs.querySelectorAll('[data-theme-tab]')];group.append(...themes);
  tabs.querySelector(':scope > span')?.remove();
  const economyPage=document.createElement('article');
  economyPage.className='themePage';economyPage.dataset.themePage='urbanomy';economyPage.hidden=true;
  economyPage.innerHTML='<section class="urbanomyEmbed"><iframe id="urbanomyFrame" title="Интерактивная экономическая оценка территории по модели Urbanomy" src="./economy/urbanomy.html?v=20261221-continuous-context" loading="lazy"></iframe></section>';
  document.getElementById('themeResearch').append(economyPage);
  const economyStyle=document.createElement('style');economyStyle.textContent='#themeResearch .urbanomyEmbed{padding:0;border:0;background:transparent}#themeResearch:has(.themePage[data-theme-page="urbanomy"]:not([hidden]))>.themeSources{display:none!important}#urbanomyFrame{display:block;width:100%;min-height:800px;height:1000px;border:1px solid #555;background:#272727}@media(max-width:720px){#urbanomyFrame{min-height:760px}}';document.head.append(economyStyle);
  let urbanomyOpen=false;
  const economyButton=button('Экономическая оценка',tabs,openUrbanomy);economyButton.classList.add('economy-tab');economyButton.setAttribute('aria-pressed','false');
  const setEconomyActive=active=>{economyButton.classList.toggle('active',active);economyButton.setAttribute('aria-pressed',String(active))};
  function openUrbanomy(){
    leaveMap();showDocumentation(false);$('mapPage').hidden=true;$('documentation').hidden=true;$('themeResearch').hidden=false;group.hidden=true;document.querySelector('#themeResearch > .themeSources')?.setAttribute('hidden','');
    document.querySelectorAll('[data-theme-page]').forEach(el=>el.hidden=el!==economyPage);
    themes.forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false')});setEconomyActive(true);
    for(const b of [study,home,metrics]){const on=false;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}
    urbanomyOpen=true;history.replaceState(null,'','#indicators-urbanomy');window.scrollTo(0,0);
  }
  group.addEventListener('click',e=>{if(e.target.closest('[data-theme-tab]')){urbanomyOpen=false;setEconomyActive(false);document.querySelector('#themeResearch > .themeSources')?.removeAttribute('hidden')}},true);
  window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='urbanomy-resize')return;const frame=$('urbanomyFrame');const height=Number(e.data.height);if(frame&&Number.isFinite(height))frame.style.height=Math.max(800,Math.ceil(height))+'px'});
  const home=$('mapTab');home.querySelector('span').textContent='Сценарии развития территории';home.title='Проектные мероприятия мастер-плана';
  const study=button('Исследование территории',tabs,()=>navigate('research'));tabs.prepend(study);
  const metrics=button('Расчетные показатели',tabs,()=>navigate('indicators'));
  tabs.append(economyButton);
  for(const hero of document.querySelectorAll('.themePage .themeEyebrow'))hero.textContent='Советское ГП / Расчетные показатели';
  let lastTheme='quiet';
  const setPage=section=>{
    if(section!=='indicators'){urbanomyOpen=false;economyPage.hidden=true;setEconomyActive(false)}
    if(section!=='research')leaveMap();research.hidden=section!=='research';group.hidden=section!=='indicators';
    for(const [b,key] of [[study,'research'],[home,'scenarios'],[metrics,'indicators']]){
      b.classList.toggle('active',section===key);b.setAttribute('aria-pressed',String(section===key));
    }
  };
  function navigate(section){
    urbanomyOpen=false;economyPage.hidden=true;setEconomyActive(false);
    document.querySelector('#themeResearch > .themeSources')?.removeAttribute('hidden');
    if(section==='indicators'){openTheme(lastTheme);setPage(section)}
    else {showDocumentation(false);setPage(section);if(section==='research'){$('mapPage').hidden=true;enterMap();const request=load();window.__sovetskyStartup?.track(request)}else selectProject('all')}
    history.replaceState(null,'','#'+section);window.scrollTo(0,0);
  }
  home.onclick=()=>navigate('scenarios');
  for(const b of themes)b.addEventListener('click',()=>{lastTheme=b.dataset.themeTab;setPage('indicators');history.replaceState(null,'','#indicators-'+lastTheme)});
  document.querySelector('header').addEventListener('click',e=>{if(e.target.closest('#docTab,#presentationsTab,#statsJump'))setPage(e.target.closest('#statsJump')?'scenarios':'')},true);
  $('docBack').addEventListener('click',()=>setPage('scenarios'));
  let coverage=false, category='school', blocks;
  $('provisionMap').onclick=async()=>{
    coverage=!coverage;
    if(coverage&&!blocks){
      try{const response=await fetch('./green-blue/data.json');if(!response.ok)throw Error();blocks=(await response.json()).blocks.filter(row=>row[1]===0)}
      catch{coverage=false;$('researchCount').textContent='Не удалось загрузить кварталы. Повторите выбор.';return}
    }
    render()
  };
  const ns='http://www.w3.org/2000/svg', map=$('map'), mount=$('researchMap');
  const svg=document.createElementNS(ns,'svg'), drawing=document.createElementNS(ns,'g');
  svg.id='researchDrawing';svg.setAttribute('aria-label','Тематический слой');svg.append(drawing);
  const filter=document.createElement('div');filter.className='research-filter themeMapExtra';
  const key=document.createElement('details');key.className='mapLegendPanel research-key';key.open=true;
  key.innerHTML='<summary>Обозначения</summary><div id="researchLegend" class="themeMapLegend"></div>';
  const inResearch=()=>map.parentNode===mount;
  let previousCamera,studyCamera;
  function enterMap(){
    if(inResearch())return;
    previousCamera=snapshotCamera();mount.append(map);map.append(svg,filter,key);
    selected=-1;state=0;mode='projects';projectFocus='all';projectObject=null;
    if(studyCamera)restoreCamera(studyCamera);
    else{view=2;bearing=0;[cx,cy]=D.center;scale=Math.min(mount.clientWidth/4200,mount.clientHeight/3200)}
    updateCameraPanel();resize();refresh()
  }
  function leaveMap(){
    if(!inResearch())return;
    studyCamera=snapshotCamera();mainMapParent.insertBefore(map,mainMapNext);
    svg.remove();filter.remove();key.remove();hideTip();selected=-1;restoreCamera(previousCamera)
  }
  const originalResize=resize;
  resize=function(){
    if(!inResearch())return originalResize();
    const rect=map.getBoundingClientRect();W=Math.max(1,rect.width);H=Math.max(1,rect.height);
    const d=Math.min(2,devicePixelRatio||1);
    for(const c of [canvas,overlay]){c.width=Math.round(W*d);c.height=Math.round(H*d)}draw()
  };
  new ResizeObserver(()=>{if(inResearch())resize()}).observe(mount);
  const originalDraw=draw;
  draw=function(){originalDraw();if(inResearch())position()};
  const originalColor=getColor;
  getColor=function(f){
    if(!inResearch())return originalColor(f);
    if(f.project||f.xy||f.kind==='block')return null;
    if(f.kind==='building')return topic==='building'?null:(f.living?'#c5cbd0':'#dedfe0');
    return ['ground','field','green','land','industrial_base','water','road','road_major','rail'].includes(f.kind)?baseGetColor(f):null
  };
  const oldShow=showDocumentation,oldOpen=openTheme;
  showDocumentation=function(on){leaveMap();oldShow(on)};
  openTheme=function(k){leaveMap();oldOpen(k)};
  $('territoryExtent').onclick=()=>fit();
  const colors=['#52688d','#a18395','#699889','#bd8076','#879ab5','#949072','#b46d78','#768d9b'];
  const landColors={'Ж':'#d7b6ac','Р':'#a7c3ac','С':'#d5cda9','К':'#b0a7b5','Д':'#d19c97','И':'#b2bcc2','П':'#aa9290','Т':'#b6b5b4','З':'#a5bbbf'};
  let data,pending,topic='services',selection='',colorBy='use';
  const topicButtons=Object.entries(topics).map(([k,name])=>[k,button(name,$('researchTopics'),()=>{topic=k;selection='';render()})]);
  function el(tag,attrs,parent=drawing){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent.append(n);return n}
  function serviceLabel(name){return name.charAt(0).toLocaleUpperCase("ru-RU")+name.slice(1)}
  function select(label,values,current,change){const l=document.createElement('label');l.textContent=label;const s=document.createElement('select');for(const [v,n] of values)s.add(new Option(n,v));s.value=current;s.onchange=()=>change(s.value);l.append(s);filter.append(l)}
  function position(){
    // The survey coordinates use the existing school's projected location as their origin.
    const [x,y]=proj(1776.58,2170.66),[ex,ey]=proj(1777.58,2170.66),[nx,ny]=proj(1776.58,2169.66);
    drawing.setAttribute('transform',`matrix(${ex-x} ${ey-y} ${nx-x} ${ny-y} ${x} ${y})`);
    svg.style.setProperty('--point-r',4/scale+'px')
  }
  function render(){
    if(!data||!inResearch())return;
    filter.replaceChildren();drawing.replaceChildren();
    for(const [k,b] of topicButtons){b.classList.toggle('active',k===topic);b.setAttribute('aria-pressed',String(k===topic))}
    $('provisionMap').hidden=topic!=='services';
    const legend=new Map(),layers=new Map();let count=0,capacity=0,known=0;
    function path(d,fill,stroke='none',weight=.5){const key=[fill,stroke,weight].join('|');if(!layers.has(key))layers.set(key,[]);layers.get(key).push(d)}
    function flush(){for(const [key,paths] of layers){const [fill,stroke,w]=key.split('|');el('path',{d:paths.join(''),fill,stroke,'fill-opacity':topic==='landuse'?.52:1,'fill-rule':'evenodd','stroke-width':w,'vector-effect':'non-scaling-stroke'})}layers.clear()}
    function options(label,values){select(label,[['','Все'],...values],selection,v=>{selection=v;render()})}
    $('provisionMap').textContent=coverage?'Все существующие сервисы →':'Охват жителей по кварталам →';
    if(topic==='services'&&coverage&&blocks){
      const available=catKeys.filter(k=>k!=='park');
      select('Вид инфраструктуры',available.map(k=>[k,D.cats[k]]),category,v=>{category=v;render()});
      const index=catKeys.indexOf(category),sums=new Map();
      for(const f of D.features){
        if(!f.living||f.project||!f.pop)continue;
        const id=f.blocks?.[0],pair=sums.get(id)||[0,0],time=f.vals?.[0]?.[index];
        pair[1]+=f.pop;if(time!=null&&time<=15)pair[0]+=f.pop;sums.set(id,pair)
      }
      const labels=['0%','Более 0–25%','Более 25–50%','Более 50–75%','Более 75–100%'];
      const palette=['#f0eeec','#dee1e8','#c7cfdf','#aab8d1','#8c9ec1'];
      labels.forEach((v,i)=>legend.set(v,palette[i]));
      const districts=el('g',{transform:'translate(-1776.58 2170.66)'});
      for(const [d,,id] of blocks){
        const pair=sums.get(id);if(!pair)continue;
        const percent=100*pair[0]/pair[1];const polygon=el('path',{d,fill:palette[Math.ceil(percent/25)],'fill-opacity':.45,stroke:'#444c58','stroke-width':.85,'vector-effect':'non-scaling-stroke'},districts);
        el('title',{},polygon).textContent='Квартал '+id+' · '+percent.toLocaleString('ru-RU',{maximumFractionDigits:1})+'% жителей';count++
      }
      for(const f of analyticalTargets.filter(f=>!f.project&&f.category===category&&f.xy)){el('circle',{cx:f.xy[0]-1776.58,cy:2170.66-f.xy[1],style:'r:var(--point-r)',fill:'#354369',stroke:'white','vector-effect':'non-scaling-stroke','stroke-width':1})}
      legend.set(D.cats[category],'#354369');
    }else if(topic==='building'){
      options('Назначение здания',[['1','Жилые'],['0','Нежилые']]);
      select('Окраска',[['use','По назначению'],['floors','По этажности']],colorBy,v=>{colorBy=v;render()});
      for(const [d,live,n] of data.building){if(selection!==''&&String(live)!==selection)continue;
        const key=colorBy==='use'?(live?'Жилые':'Нежилые'):!n?'Нет данных':n===1?'1 этаж':n<=3?'2–3 этажа':n<=5?'4–5 этажей':'6 этажей и выше';
        const c=colorBy==='use'?(live?'#677ea2':'#b6afb0'):(!n?'#aaa':n===1?'#bdc9dc':n<=3?'#8a9ebf':n<=5?'#5e739d':'#34476c');legend.set(key,c);path(d,c,'#6d7175',.25);count++}
    }else if(topic==='landuse'){
      const names=new Map(data.landuse.map(r=>[r[1],r[2]]));options('Территориальная зона',[...names].sort().map(([k,n])=>[k,k+' · '+n]));
      for(const [d,k,n] of data.landuse){if(selection&&k!==selection)continue;const c=k==='Т3'?P.water:landColors[k[0]]||'#aaa';legend.set(k+' · '+n,c);path(d,c,k==='Т3'&&!selection?'none':'#52595b',.65);count++}
    }else{
      const transport=topic==='transport';
      const pts=transport?data.services.filter(r=>['bus_stop','train_station'].includes(r[4])):data.services;
      const kinds=[...new Set(pts.map(r=>r[2]))].sort();
      const lines=[['road','Местные дороги','#aaa49e'],['major','Региональные дороги','#aa655e'],['rail','Железные дороги','#5a6477']];
      options(transport?'Вид связи':'Вид сервиса',[...(transport?lines.map(([k,n])=>[k,n]):[]),...kinds.map(k=>[k,serviceLabel(k)])]);
      if(transport){for(const [id,n,c] of lines){if(selection&&selection!==id)continue;legend.set(n,c);const arr=id==='rail'?data.railways:data.roads.filter(r=>(r[1]==='региональная')===(id==='major'));for(const [d] of arr){path(d,'none',c,id==='road'?.75:1.55);count++}}flush()}
      for(const [x,y,k,cap] of pts){if(selection&&selection!==k)continue;const c=colors[kinds.indexOf(k)%colors.length];legend.set(serviceLabel(k),c);const dot=el('circle',{cx:x,cy:y,r:8,style:'r:var(--point-r)',fill:c,stroke:'white','vector-effect':'non-scaling-stroke','stroke-width':1});el('title',{},dot).textContent=serviceLabel(k)+(cap!=null?' · Вместимость '+cap:'');count++;if(cap!=null){capacity+=Number(cap)||0;known++}}
    }
    flush();
    const list=$('researchLegend');
    list.replaceChildren();
    for(const [name,color] of legend){
      const row=document.createElement('div');
      row.className='leg';
      const point=topic==='services' && (!coverage || name===D.cats[category]) ||
        topic==='transport' && !['Местные дороги','Региональные дороги','Железные дороги'].includes(name);
      const symbol=el('svg',{width:20,height:16,viewBox:'0 0 20 16','aria-hidden':'true'},row);
      symbol.style.flex='0 0 20px';
      if(point)el('circle',{cx:10,cy:8,r:5,fill:color,stroke:'white','stroke-width':1},symbol);
      else if(topic==='transport')el('line',{x1:1,y1:8,x2:19,y2:8,stroke:color,'stroke-width':2},symbol);
      else el('rect',{x:1,y:3,width:18,height:10,fill:color},symbol);
      row.append(document.createTextNode(name));list.append(row)
    }
    $('researchCount').textContent='На карте: '+count.toLocaleString('ru-RU')+' объектов.'+(topic==='services'&&selection&&known?' Суммарная вместимость: '+capacity.toLocaleString('ru-RU')+' (данные для '+known+' объектов).':'');
    if(topic==='services'&&coverage&&blocks)$('researchCount').textContent='Доля жителей квартала, которые могут дойти до выбранного сервиса за 15 минут. Кварталы с населением: '+count+'.';
    refresh();
  }
  async function load(){if(data){render();return}if(pending)return;pending=true;$('researchCount').textContent='Загрузка карт…';try{const r=await fetch('./research/territory.json.gz');if(!r.ok)throw Error();const raw=await r.blob();const bytes=new Uint8Array(await raw.slice(0,2).arrayBuffer());data=await new Response(bytes[0]===31&&bytes[1]===139?raw.stream().pipeThrough(new DecompressionStream('gzip')):raw).json();render()}catch{$('researchCount').textContent='Не удалось загрузить карты.';button('Повторить',$('researchCount'),load)}finally{pending=false}}
  const legendObserver=new ResizeObserver(()=>{if($('map').offsetWidth)draw()});
  for(const panel of document.querySelectorAll('#map > .mapLegendPanel'))legendObserver.observe(panel);
  const injectTourism=()=>{
    const quietPage=document.querySelector('.themePage[data-theme-page="quiet"]');
    const quietGrid=quietPage?.querySelector('.themeGrid');
    if(!quietPage||!quietGrid||document.getElementById('tourismPotential'))return;
    const section=document.createElement('section');
    section.className='themeBlock tourismBlock';section.id='tourismPotential';
    section.setAttribute('aria-labelledby','tourismPotentialTitle');
    section.innerHTML='<h3 id="tourismPotentialTitle">Оценка туристического потенциала территории</h3><div id="tourismAssessment" aria-live="polite"><p class="themeNote">Загружаются проверенные расчёты туристического потенциала…</p></div>';
    quietGrid.after(section);
    const style=document.createElement('link');style.rel='stylesheet';style.href='./tourism/tourism.css?v=20261221-current-geometry';document.head.append(style);
    const script=document.createElement('script');script.src='./tourism/tourism.js?v=20261221-continuous-context';document.head.append(script);
  };
  injectTourism();
  new MutationObserver(injectTourism).observe(document.body,{childList:true,subtree:true});
  let feedMarketActive=false,feedMarketFrame=null;
  const feedMarketButtonId='clusterFeedMarketLayerToggle';
  const feedMarketStatus='Рыбоводные участки и поставщики кормов в Карелии и Ленинградской области. Справа доступны настраиваемые параметры модели.';
  function updateFeedMarketButton(){
    const b=document.getElementById(feedMarketButtonId);
    if(b){b.classList.toggle('active',feedMarketActive);b.setAttribute('aria-pressed',String(feedMarketActive))}
    const p=document.querySelector('#tl-cluster .themeLayerExplain p');
    if(p&&feedMarketActive)p.textContent=feedMarketStatus;
    const controls=document.getElementById('tl-cluster');
    controls?.querySelectorAll('button').forEach(x=>{if(x.id===feedMarketButtonId)return;const selected=!feedMarketActive&&x.dataset.tlayer===themeOptions.cluster.layer;x.classList.toggle('active',selected);x.setAttribute('aria-pressed',String(selected))});
  }
  function setFeedMarketLayer(on){
    feedMarketActive=!!on;
    const mount=document.querySelector('.themePage[data-theme-page="cluster"] .themeMapMount');
    const layout=mount?.closest('.themeMapLayout');
    if(feedMarketActive&&mount&&layout){
      if(!feedMarketFrame){
        feedMarketFrame=document.createElement('iframe');
        feedMarketFrame.id='clusterFeedMarketMap';
        feedMarketFrame.title='Карта конкуренции поставщиков кормов и рыбоводных участков';
        feedMarketFrame.loading='lazy';
        feedMarketFrame.src='./industry/feed_market.html?embed=1&v=20261221-integrated';
        feedMarketFrame.style.cssText='width:100%;border:0;background:#d4d9dc';
      }
      if(feedMarketFrame.parentNode!==layout)layout.append(feedMarketFrame);
      feedMarketFrame.hidden=false;
    }else if(feedMarketFrame)feedMarketFrame.hidden=true;
    layout?.classList.toggle('feedMarketMode',feedMarketActive);
    document.querySelectorAll('#ts-cluster button').forEach(b=>{b.disabled=feedMarketActive;b.title=feedMarketActive?'Модель рынка кормов не разделяет состояния':''});
    if(feedMarketActive)document.getElementById('tf-cluster').textContent='Расчетная модель распределения спроса и цены кормов, не прогноз фактических продаж.';
    updateFeedMarketButton();
  }
  const originalSetupThemeControls=setupThemeControls;
  setupThemeControls=function(k){
    originalSetupThemeControls(k);
    if(k!=='cluster')return;
    const controls=document.getElementById('tl-cluster');
    if(!controls)return;
    let b=document.getElementById(feedMarketButtonId);
    if(!b){
      b=document.createElement('button');b.type='button';b.id=feedMarketButtonId;b.textContent='Рынок кормов';
      b.addEventListener('click',()=>{if(feedMarketActive){setFeedMarketLayer(false);applyTheme('cluster')}else setFeedMarketLayer(true)});
      controls.insertBefore(b,controls.querySelector('.themeLayerExplain'));
    }
    updateFeedMarketButton();
  };
  const originalApplyTheme=applyTheme;
  applyTheme=function(k){if(feedMarketActive)setFeedMarketLayer(false);return originalApplyTheme(k)};
  const feedMarketOpenTheme=openTheme;
  openTheme=function(k){if(k!=='cluster'&&feedMarketActive)setFeedMarketLayer(false);return feedMarketOpenTheme(k)};
  const feedMarketShowDocumentation=showDocumentation;
  showDocumentation=function(on){if(feedMarketActive)setFeedMarketLayer(false);return feedMarketShowDocumentation(on)};
  window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.type==='feed-market-close'){setFeedMarketLayer(false);applyTheme('cluster')}});
  // Wind is a selectable spatial-analysis layer, not a second map below the page.
  const windId='quietWindLayerToggle';
  const windLayout=document.getElementById('tm-quiet').closest('.themeMapLayout');
  const windSection=windLayout.closest('.themeMapSection');
  let windActive=false, windFrame=null;
  const windText='Модель относительной защищенности от ветра. Направление и скорость можно изменить. Результат не является прогнозом погоды или натурным измерением.';
  const windStyle=document.createElement('style');
  windStyle.textContent=`
    @media(min-width:901px){.themeMapLayout{height:clamp(570px,70vh,780px);min-height:0!important;grid-template-rows:minmax(0,1fr)}.themeMapLayout>.themeMapControls,.themeMapLayout>.themeObjectPanel{height:100%;max-height:none;min-height:0}.themeMapLayout>.themeMapMount{height:100%}}
    .themeMapLayout.feedMarketMode>.themeMapControls,.themeMapLayout.windMode>.themeMapControls{grid-column:1;grid-row:1;min-height:0}
    .themeMapLayout.feedMarketMode>.themeMapMount,.themeMapLayout.windMode>.themeMapMount{visibility:hidden;grid-column:2;grid-row:1}
    .themeMapLayout.feedMarketMode>.themeObjectPanel,.themeMapLayout.windMode>.themeObjectPanel{visibility:hidden;grid-column:3;grid-row:1}
    .themeMapLayout.feedMarketMode #to-cluster,.themeMapLayout.feedMarketMode #tx-cluster,.themeMapLayout.feedMarketMode .themeMapLegend,.themeMapLayout.windMode #to-quiet,.themeMapLayout.windMode #tx-quiet,.themeMapLayout.windMode .themeMapLegend{display:none!important}
    #clusterFeedMarketMap:not([hidden]),#quietWindMap{display:block;grid-column:2/-1;grid-row:1;width:100%;height:clamp(570px,70vh,780px);border:0;background:#d4d9dc;min-width:0;z-index:2}
    #ts-cluster button:disabled,#ts-quiet button:disabled{opacity:.55;cursor:default}
    @media(max-width:900px){#clusterFeedMarketMap:not([hidden]),#quietWindMap{grid-column:1;grid-row:2;height:700px}.themeMapLayout.feedMarketMode,.themeMapLayout.windMode{grid-template-columns:1fr!important}.themeMapLayout.feedMarketMode>.themeMapMount,.themeMapLayout.windMode>.themeMapMount{grid-column:1;grid-row:2;height:700px}.themeMapLayout.feedMarketMode>.themeObjectPanel,.themeMapLayout.windMode>.themeObjectPanel{display:none!important}}
  `;document.head.append(windStyle);
  function updateWindButton(){
    const b=document.getElementById(windId);if(!b)return;
    b.classList.toggle('active',windActive);b.setAttribute('aria-pressed',String(windActive));
    if(windActive){
      document.querySelectorAll('#tl-quiet [data-tlayer]').forEach(x=>{x.classList.remove('active');x.setAttribute('aria-pressed','false')});
      const p=document.querySelector('#tl-quiet .themeLayerExplain p');if(p)p.textContent=windText;
    }
  }
  function setWindLayer(on){
    if(windActive===!!on)return;
    windActive=!!on;windLayout.classList.toggle('windMode',windActive);
    windSection.querySelectorAll('#ts-quiet button').forEach(b=>{b.disabled=windActive;b.title=windActive?'Ветровая модель не разделяет существующее и проектное состояния':''});
    if(windActive){
      windFrame=document.createElement('iframe');windFrame.id='quietWindMap';windFrame.title='Модель ветровых условий';
      windFrame.setAttribute('sandbox','allow-scripts allow-downloads allow-popups');
      windFrame.src='./tourism/windsim.html?v=20261221-integrated';windLayout.append(windFrame);
      document.getElementById('tf-quiet').textContent='Ветровая модель: расчетная сетка 25 м (обзор) и 3 м (при приближении); без калибровки по наблюдениям.';
      updateWindButton();
    }else{
      windFrame?.remove();windFrame=null;
      updateWindButton();requestAnimationFrame(()=>{if(themeActive==='quiet'&&document.getElementById('tm-quiet').offsetWidth)resize()});
    }
  }
  const beforeWindSetup=setupThemeControls;
  setupThemeControls=function(k){
    beforeWindSetup(k);if(k!=='quiet')return;
    const controls=document.getElementById('tl-quiet');
    if(!controls)return;
    const b=document.createElement('button');b.type='button';b.id=windId;b.textContent='Ветровые условия';
    b.onclick=()=>{if(windActive){setWindLayer(false);applyTheme('quiet')}else setWindLayer(true)};
    const explain=controls.querySelector('.themeLayerExplain');controls.insertBefore(b,explain);updateWindButton();
  };
  const beforeWindApply=applyTheme;
  applyTheme=function(k){if(windActive)setWindLayer(false);return beforeWindApply(k)};
  const beforeWindOpen=openTheme;
  openTheme=function(k){if(windActive)setWindLayer(false);return beforeWindOpen(k)};
  const beforeWindDocs=showDocumentation;
  showDocumentation=function(on){if(windActive)setWindLayer(false);return beforeWindDocs(on)};
  // Original dated presentation and methodology files remain available as archives.
  const versionNote='Исходные материалы проекта сохранены без изменения. Актуальная геометрия на 21.12.2026: 3 водных маршрута (16,49 км), 18 экотроп (15,82 км), 10 проектируемых и 2 существующих пирса. Для текущих показателей используйте интерактивную карту и расчетные разделы.';
  for(const anchor of document.querySelectorAll('#presLibrary .presIntro, #documentation .docHero')){
    const note=document.createElement('p');note.className='themeNote';note.textContent=versionNote;anchor.append(note);
  }
  const contextScript=document.createElement('script');contextScript.src='./research/context-map.js?v=20261221-startup';
  if(window.__sovetskyStartup)window.__sovetskyStartup.track(new Promise(resolve=>{
    window.addEventListener('sovetsky-context-ready',resolve,{once:true});
    contextScript.addEventListener('error',resolve,{once:true});
  }));
  document.head.append(contextScript);
  const hash=location.hash.slice(1);
  if(hash==='indicators-urbanomy'){navigate('indicators');openUrbanomy()}
  else if(hash==='green-blue-framework'){lastTheme='garden';setPage('indicators')}
  else if(hash.startsWith('indicators-')&&themes.some(b=>b.dataset.themeTab===hash.slice(11))){lastTheme=hash.slice(11);navigate('indicators')}
  else if(['scenarios','indicators'].includes(hash))navigate(hash);
  else if(!hash||hash==='research')navigate('research');
  window.__sovetskyStartup?.finish();
})();
