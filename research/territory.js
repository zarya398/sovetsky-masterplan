(() => {
  const tabs=document.querySelector('.themeTabs'), header=tabs.closest('header');
  const research=document.createElement('main');
  research.id='territory'; research.hidden=true;
  header.after(research);
  const topics={services:'Обеспеченность сервисами',building:'Здания',landuse:'Землепользование',transport:'Транспортные связи'};
  research.innerHTML=`<div class="themeHero"><div class="themeEyebrow">Советское ГП / Существующее положение</div><h2>Исследование территории</h2></div>
  <section class="themeMapSection"><div class="themeMapHeader"><h3>Тематические карты</h3></div><div class="research-grid"><aside class="research-side"><h3>Карты</h3><div id="researchTopics"></div><p id="researchCount" aria-live="polite"></p><button id="provisionMap">Охват жителей по кварталам →</button></aside><div id="researchMap"><svg id="researchDrawing" aria-label="Интерактивная карта Советского ГП"></svg><div class="research-filter"></div><div class="research-tools"><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button><button>К центру</button></div><div class="research-key"><div id="researchScale"></div><details open><summary>Обозначения</summary><div id="researchLegend"></div></details></div></div></div></section>`;
  const css=document.createElement('style');css.textContent=`
  #territory{background:#272727;color:#eee;padding:24px clamp(12px,2.5vw,48px) 40px}
  #territory .themeHero{padding:10px 0 24px}#territory .themeHero h2{color:#f4b9b5}
  .research-grid{display:grid;grid-template-columns:minmax(210px,23%) 1fr}.research-side{padding:18px;background:#303030}.research-side h3{color:#f4b9b5}
  #researchTopics button,.research-side>button{width:100%;text-align:left;margin:3px 0;padding:10px;color:#fff;background:#363636;border:1px solid #636363}#researchTopics button.active{background:#c63434;border-color:#c63434}
  #researchMap{position:relative;min-width:0;height:clamp(470px,68vh,780px);background:#eff1ee;color:#222;overflow:hidden}
  #researchDrawing{width:100%;height:100%;touch-action:none;cursor:grab}#researchDrawing:active{cursor:grabbing}
  .research-filter,.research-tools,.research-key{position:absolute}.research-filter{top:12px;left:12px;max-width:calc(100% - 24px);background:#f6f7f4e8;padding:6px 9px}.research-filter label{display:block;color:#222}.research-filter select{display:block;max-width:100%;background:transparent;color:#222;border:1px solid #444;margin:3px 0 5px;padding:5px}
  .research-tools{bottom:15px;left:12px}.research-tools button,.research-key details{background:#fffffff2;color:#292929;border:1px solid #bbb;padding:6px}
  .research-key{bottom:15px;right:12px;max-width:min(47%,290px)}.research-key details{max-height:30vh;overflow:auto}.research-key summary{cursor:pointer;font-weight:bold}#researchLegend div{display:flex;align-items:center;gap:7px;margin:4px}#researchLegend i{width:16px;height:10px;flex:none;border:1px solid #8886}
  #researchScale{margin:0 auto 6px;border:solid #292929;border-width:0 1px 2px;text-align:center;font-size:11px;color:#222;text-shadow:0 0 3px #fff}
  .indicator-tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 16px;background:#303030}.indicator-tabs button{color:white;background:#363636;border:1px solid #666;padding:8px}.indicator-tabs .active{background:#c63434}
  [hidden]{display:none!important}@media(max-width:720px){.research-grid{grid-template-columns:1fr}#researchTopics{display:flex;flex-wrap:wrap;gap:4px}#researchTopics button{width:auto}.research-side{padding:10px}.research-side h3{margin:0}.research-key{max-width:45%}}
  `;document.head.append(css);
  function button(label,parent,action){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;parent.append(b);return b}
  const group=document.createElement('nav');group.className='indicator-tabs';group.hidden=true;header.after(group);
  const themes=[...tabs.querySelectorAll('[data-theme-tab]')];group.append(...themes);
  tabs.querySelector(':scope > span')?.remove();
  const home=$('mapTab');home.querySelector('span').textContent='Сценарии развития территории';home.title='Проектные мероприятия мастер-плана';
  const study=button('Исследование территории',tabs,()=>navigate('research'));tabs.prepend(study);
  const metrics=button('Расчетные показатели',tabs,()=>navigate('indicators'));
  for(const hero of document.querySelectorAll('.themePage .themeEyebrow'))hero.textContent='Советское ГП / Расчетные показатели';
  let lastTheme='quiet';
  const setPage=section=>{
    research.hidden=section!=='research';group.hidden=section!=='indicators';
    for(const [b,key] of [[study,'research'],[home,'scenarios'],[metrics,'indicators']]){
      b.classList.toggle('active',section===key);b.setAttribute('aria-pressed',String(section===key));
    }
  };
  function navigate(section){
    if(section==='indicators'){openTheme(lastTheme);setPage(section)}
    else {showDocumentation(false);setPage(section);if(section==='research'){$('mapPage').hidden=true;load()}else selectProject('all')}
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
  const svg=$('researchDrawing'),ns='http://www.w3.org/2000/svg',filter=research.querySelector('.research-filter');
  const colors=['#52688d','#a18395','#699889','#bd8076','#879ab5','#949072','#b46d78','#768d9b'];
  const landColors={'Ж':'#d7b6ac','Р':'#a7c3ac','С':'#d5cda9','К':'#b0a7b5','Д':'#d19c97','И':'#b2bcc2','П':'#aa9290','Т':'#b6b5b4','З':'#a5bbbf'};
  let data,pending,topic='services',selection='',colorBy='use',bounds,box,drag;
  const topicButtons=Object.entries(topics).map(([k,name])=>[k,button(name,$('researchTopics'),()=>{topic=k;selection='';render()})]);
  function el(tag,attrs,parent=svg){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent.append(n);return n}
  function select(label,values,current,change){const l=document.createElement('label');l.textContent=label;const s=document.createElement('select');for(const [v,n] of values)s.add(new Option(n,v));s.value=current;s.onchange=()=>change(s.value);l.append(s);filter.append(l)}
  function reset(){const r=svg.getBoundingClientRect();const width=Math.max(bounds.width,bounds.height*r.width/Math.max(1,r.height))*1.05;box=[bounds.x+bounds.width/2,bounds.y+bounds.height/2,width];position()}
  function position(){if(!box||research.hidden)return;const r=svg.getBoundingClientRect(),height=box[2]*r.height/Math.max(1,r.width);svg.setAttribute('viewBox',[box[0]-box[2]/2,box[1]-height/2,box[2],height].join(' '));const mpp=box[2]/Math.max(1,r.width);const meters=[20,50,100,200,500,1000,2000,5000,10000].reduce((a,b)=>Math.abs(a/mpp-80)<Math.abs(b/mpp-80)?a:b);$('researchScale').style.width=meters/mpp+'px';$('researchScale').textContent=meters>=1000?meters/1000+' км':meters+' м';svg.style.setProperty('--point-r',Math.max(2,mpp*3.4)+'px')}
  function zoom(factor,x=.5,y=.5){if(!box)return;const old=box[2],w=Math.min(bounds.width*2,Math.max(160,old*factor));box[0]+=(x-.5)*(old-w);box[1]+=(y-.5)*(old-w)*svg.clientHeight/svg.clientWidth;box[2]=w;position()}
  svg.onwheel=e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoom(e.deltaY>0?1.22:.82,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)};
  svg.onpointerdown=e=>{if(!box)return;drag=[e.clientX,e.clientY,...box];svg.setPointerCapture(e.pointerId)};
  svg.onpointermove=e=>{if(!drag)return;const ratio=drag[4]/svg.clientWidth;box[0]=drag[2]-(e.clientX-drag[0])*ratio;box[1]=drag[3]-(e.clientY-drag[1])*ratio;position()};svg.onlostpointercapture=()=>drag=null;
  const controls=research.querySelectorAll('.research-tools button');controls[0].onclick=()=>zoom(.65);controls[1].onclick=()=>zoom(1.5);controls[2].onclick=()=>bounds&&reset();
  new ResizeObserver(position).observe(svg);
  function render(){
    if(!data)return;
    filter.replaceChildren();svg.replaceChildren();
    for(const [k,b] of topicButtons){b.classList.toggle('active',k===topic);b.setAttribute('aria-pressed',String(k===topic))}
    $('provisionMap').hidden=topic!=='services';
    const legend=new Map(),layers=new Map();let count=0,capacity=0,known=0;
    function path(d,fill,stroke='none',weight=.5){const key=[fill,stroke,weight].join('|');if(!layers.has(key))layers.set(key,[]);layers.get(key).push(d)}
    function flush(){for(const [key,paths] of layers){const [fill,stroke,w]=key.split('|');el('path',{d:paths.join(''),fill,stroke,'fill-rule':'evenodd','stroke-width':w,'vector-effect':'non-scaling-stroke'})}layers.clear()}
    function options(label,values){select(label,[['','Все'],...values],selection,v=>{selection=v;render()})}
    for(const [d] of data.boundary)path(d,'#e6ebe5','#777');flush();
    for(const [d] of data.water)path(d,'#cbd7dc');flush();
    if(topic!=='landuse'){for(const [d] of data.roads)path(d,'none','#c0c6c2',.55);flush()}
    if(topic==='services'||topic==='transport'){for(const [d] of data.building)path(d,'#c3c6c4');flush()}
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
        const percent=100*pair[0]/pair[1];const polygon=el('path',{d,fill:palette[Math.ceil(percent/25)],'fill-opacity':.72,stroke:'#444c58','stroke-width':.85,'vector-effect':'non-scaling-stroke'},districts);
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
      for(const [d,k,n] of data.landuse){if(selection&&k!==selection)continue;const c=landColors[k[0]]||'#aaa';legend.set(k+' · '+n,c);path(d,c,'#727a77',.35);count++}
    }else{
      const transport=topic==='transport';
      const pts=transport?data.services.filter(r=>['bus_stop','train_station'].includes(r[4])):data.services;
      const kinds=[...new Set(pts.map(r=>r[2]))].sort();
      const lines=[['road','Местные дороги','#aaa49e'],['major','Региональные дороги','#aa655e'],['rail','Железные дороги','#5a6477']];
      options(transport?'Вид связи':'Вид сервиса',[...(transport?lines.map(([k,n])=>[k,n]):[]),...kinds.map(k=>[k,k])]);
      if(transport){for(const [id,n,c] of lines){if(selection&&selection!==id)continue;legend.set(n,c);const arr=id==='rail'?data.railways:data.roads.filter(r=>(r[1]==='региональная')===(id==='major'));for(const [d] of arr){path(d,'none',c,id==='road'?.75:1.55);count++}}flush()}
      for(const [x,y,k,cap] of pts){if(selection&&selection!==k)continue;const c=colors[kinds.indexOf(k)%colors.length];legend.set(k,c);const dot=el('circle',{cx:x,cy:y,r:8,style:'r:var(--point-r)',fill:c,stroke:'white','vector-effect':'non-scaling-stroke','stroke-width':1});el('title',{},dot).textContent=k+(cap!=null?' · Вместимость '+cap:'');count++;if(cap!=null){capacity+=Number(cap)||0;known++}}
    }
    flush();const list=$('researchLegend');list.replaceChildren();for(const [name,c] of legend){const r=document.createElement('div'),i=document.createElement('i');i.style.background=c;r.append(i,document.createTextNode(name));list.append(r)}
    $('researchCount').textContent='На карте: '+count.toLocaleString('ru-RU')+' объектов.'+(topic==='services'&&selection&&known?' Суммарная вместимость: '+capacity.toLocaleString('ru-RU')+' (данные для '+known+' объектов).':'');
    if(topic==='services'&&coverage&&blocks)$('researchCount').textContent='Доля жителей квартала, которые могут дойти до выбранного сервиса за 15 минут. Кварталы с населением: '+count+'.';
    if(!bounds){const n=el('path',{d:data.boundary[0][0],visibility:'hidden'});bounds=n.getBBox();n.remove()}if(!box)reset();else position();
  }
  async function load(){if(data){render();return}if(pending)return;pending=true;$('researchCount').textContent='Загрузка карт…';try{const r=await fetch('./research/territory.json.gz');if(!r.ok)throw Error();const raw=await r.blob();const bytes=new Uint8Array(await raw.slice(0,2).arrayBuffer());data=await new Response(bytes[0]===31&&bytes[1]===139?raw.stream().pipeThrough(new DecompressionStream('gzip')):raw).json();render()}catch{$('researchCount').textContent='Не удалось загрузить карты.';button('Повторить',$('researchCount'),load)}finally{pending=false}}
  const legendObserver=new ResizeObserver(()=>{if($('map').offsetWidth)draw()});
  for(const panel of document.querySelectorAll('#map > .mapLegendPanel'))legendObserver.observe(panel);
  const hash=location.hash.slice(1);
  if(hash==='green-blue-framework'){lastTheme='garden';setPage('indicators')}
  else if(hash.startsWith('indicators-')&&themes.some(b=>b.dataset.themeTab===hash.slice(11))){lastTheme=hash.slice(11);navigate('indicators')}
  else if(['scenarios','indicators'].includes(hash))navigate(hash);
  else if(!hash||hash==='research')navigate('research');
})();
