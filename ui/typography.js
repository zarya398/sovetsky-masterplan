/* Russian UI typography: normalize yo to e and avoid dangling function words. */
(() => {
  'use strict';
  const skip = 'script,style,pre,code,textarea,input,svg,canvas,[contenteditable=true]';
  const forward = 'из-за|из-под|в|во|на|к|ко|с|со|у|о|об|обо|от|ото|до|за|из|изо|по|под|подо|над|надо|при|про|без|безо|для|через|чрез|между|меж|перед|передо|после|около|вокруг|вдоль|вне|внутри|среди|сквозь|ради|кроме|против|возле|мимо|вместо|согласно|благодаря|вопреки|навстречу|относительно|насч[её]т|вследствие|ввиду|посредством|и|а|но|или|либо|да|что|чтобы|как|если|ибо|чем|словно|будто|не|ни';
  const backward = 'же|ж|ли|ль|бы|б';
  const boundary = '[\\p{L}\\p{N}_-]';
  const after = new RegExp('(?<!'+boundary+')(' + forward + ')[ \\t\\r\\n]+(?=\\S)', 'giu');
  const before = new RegExp('(?<=\\S)[ \\t\\r\\n]+(?=(?:'+backward+')(?!'+boundary+'))', 'giu');
  const normalize = value => value.replace(/\u0451/g, '\u0435').replace(/\u0401/g, '\u0415');
  const displayAttrs = ['title', 'aria-label', 'aria-description', 'alt', 'placeholder', 'data-tooltip', 'data-original-title'];
  function fixAttrs(el) {
    if (el.closest('script,style,pre,code,[contenteditable=true]')) return;
    for (const attr of displayAttrs) {
      const value = el.getAttribute(attr);
      if (value !== null) {
        const fixed = normalize(value);
        if (fixed !== value) el.setAttribute(attr, fixed);
      }
    }
  }
  function fixText(node) {
    if (!node.parentElement) return;
    const parent = node.parentElement;
    const source = node.nodeValue;
    const svgLabel = parent.closest('svg') && parent.closest('text,tspan,title,desc');
    if (parent.closest(skip) && !svgLabel) return;
    const normalized = normalize(source);
    const fixed = svgLabel ? normalized : normalized.replace(after, '$1\u00A0').replace(before, '\u00A0');
    if (fixed !== source) node.nodeValue = fixed;
  }
  function fixTree(root) {
    if (root.nodeType === Node.TEXT_NODE) { fixText(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    fixAttrs(root);
    for (const el of root.querySelectorAll(displayAttrs.map(attr => '['+attr+']').join(','))) fixAttrs(el);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) fixText(node);
  }

  function placeInfrastructureOnMap() {
    const control = document.getElementById('categoryControl');
    const toolbar = document.querySelector('#map > .tools');
    const views = document.querySelector('#map > .mapViews');
    if (!control || !toolbar || !views) return;
    toolbar.after(control);
    const navigation = document.createElement('div');
    navigation.className = 'mapNavigation';
    views.before(navigation);
    navigation.append(views, toolbar);

    const map = navigation.parentElement;
    function mountLegend(section, heading, theme) {
      const panel = document.createElement('details');
      panel.className = 'mapLegendPanel';
      panel.dataset.page = theme;
      panel.open = true;
      const summary = document.createElement('summary');
      summary.textContent = heading.textContent;
      heading.remove();
      panel.append(summary, section);
      map.append(panel);
    }
    const legend = document.querySelector('#mapLayout > .panel .mapLegend');
    if (legend) mountLegend(legend, legend.querySelector('.mapLegendTitle'), 'main');

    for (const mount of document.querySelectorAll('.themeMapMount')) {
      const key = mount.id.slice(3);
      const section = document.getElementById('tg-' + key).parentElement;
      mountLegend(section, section.querySelector('h3'), key);
      const extra = document.getElementById('tx-' + key);
      const anchor = document.createComment('theme layer controls');
      extra.before(anchor);
      function positionCategory() {
        const select = extra.querySelector('select:not([data-viewpoint])');
        if (select) {
          select.id = 'category-' + key;
          extra.querySelector('label').htmlFor = select.id;
          extra.dataset.page = key;
          map.append(extra);
        } else if (extra.parentElement === map) {
          anchor.after(extra);
        }
      }
      new MutationObserver(positionCategory).observe(extra, {childList: true});
      positionCategory();
    }
    const label = control.querySelector('label');
    if (label) label.htmlFor = 'category';
    if (document.getElementById('infrastructure-control-style')) return;
    const style = document.createElement('style');
    style.id = 'infrastructure-control-style';
    style.textContent = `
      #categoryControl, #map > .themeMapExtra {
        box-sizing: border-box;
        position: absolute;
        top: 20px;
        left: 12px;
        width: min(230px, calc(100% - 24px));
        z-index: 6;
        margin: 0 !important;
        padding: 0 !important;
        background: transparent !important;
        border: 0 !important;
        min-width: 0;
      }
      #map > .mapLegendPanel {
        position: absolute;
        right: 12px;
        bottom: 18px;
        z-index: 8;
        width: min(226px, calc(100% - 24px));
        max-height: calc(60% - 32px);
        overflow: auto;
        overscroll-behavior: contain;
        padding: 8px 10px;
        background: rgba(255,255,255,.94);
        border: 1px solid #c5c5c4;
        color: #242424;
      }
      #map > .mapLegendPanel, #map > .themeMapExtra { display: none; }
      #mapLayout #map > .mapLegendPanel[data-page="main"],
      #tm-quiet #map > [data-page="quiet"],
      #tm-garden #map > [data-page="garden"],
      #tm-cluster #map > [data-page="cluster"] { display: block; }
      #map .themeMapLegend { margin: 0; padding: 0; border: 0; }
      #map .themeMapLegend .leg, #map .themeMapLegend .item { color: #242424; }
      #map > .hint { bottom: 0; right: 12px; }
      #map > .hint span { background: transparent; padding: 0; line-height: 12px; font-size: 9px; }
      #map { container-type: inline-size; }
      @container (max-width: 660px) {
        #map > .mapLegendPanel { bottom: 56px; width: min(185px, 52%); }
        #map .mapNavigation { bottom: 56px; max-width: 42%; }
      }
      .mapLegendPanel > summary { cursor: pointer; font-weight: 700; font-size: 14px; }
      .mapLegendPanel .mapLegend { margin: 0; }
      .mapLegendPanel h3 { margin: 8px 0 4px; font-size: 12px; }
      .mapLegendPanel .leg, .mapLegendPanel .item { margin: 5px 0; font-size: 12px; line-height: 1.3; }
      .mapLegendPanel #objectKeyHeading, .mapLegendPanel #objectKeyRule { display: none !important; }
      #map .mapNavigation {
        position: absolute;
        left: 12px;
        bottom: 18px;
        max-width: calc(100% - 24px);
        z-index: 25;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 12px;
        pointer-events: none;
      }
      #map .mapNavigation > .mapViews,
      #map .mapNavigation > .tools {
        position: static;
        pointer-events: auto;
      }
      #map:not(#mapLayout #map) #categoryControl {
        display: none !important;
      }
      #categoryControl label.title, #map > .themeMapExtra label {
        display: block;
        margin: 0 0 4px;
        color: #000;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.3;
      }
      #categoryControl #category, #map > .themeMapExtra select {
        display: block;
        width: 100%;
        min-width: 0;
        min-height: 34px;
        appearance: auto;
        padding: 5px 8px !important;
        background: transparent !important;
        color: #000 !important;
        border: 1px solid #000 !important;
        border-radius: 0 !important;
        font-size: 13px !important;
        font-weight: 500 !important;
      }
      #gb-map-controls select { margin-bottom: 8px; }
      #gb-map-controls input[type=range] { width:100%; margin:0; accent-color:#cc3131; }
      #categoryControl #category:focus-visible {
        outline: 2px solid #414a50;
        outline-offset: 2px;
      }
      #map > .mapLegendPanel {
        scrollbar-color: #d7dfdc #f3f5f4;
        scrollbar-width: thin;
      }
      #map > .mapLegendPanel::-webkit-scrollbar { width: 7px; }
      #map > .mapLegendPanel::-webkit-scrollbar-track {
        background: #f3f5f4;
        border-radius: 6px;
      }
      #map > .mapLegendPanel::-webkit-scrollbar-thumb {
        background: #d7dfdc;
        border: 1px solid #f3f5f4;
        border-radius: 6px;
      }
      #map > .mapLegendPanel::-webkit-scrollbar-thumb:hover {
        background: #c5d0ca;
      }
    `;
    document.head.appendChild(style);
  }
  function addExistingServicesMap() {
    const key = 'existing_services';
    const title = 'Существующие сервисы';
    const colors = {
      school:'#274796', kindergarten:'#9470a9', health:'#c82d42', extra_education:'#583c8f',
      library:'#90672a', pharmacy:'#158356', food:'#da731b', bus:'#246e91',
      train:'#34394f', playground:'#b54f83', sport:'#529127', beach:'#289fae',
      pier:'#234e65', park:'#337343', culture:'#993e65', jobs_industry:'#675746'
    };
    const inventory = analyticalTargets.filter(f => !f.project);
    const counts = new Map();
    for (const f of inventory) counts.set(f.category, (counts.get(f.category) || 0) + 1);
    const active = () => !themeActive && mode === key;
    const modeSelect = $('mode');
    modeSelect.add(new Option(title, key));
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.mode = key;
    button.textContent = title;
    $('modeButtons').querySelector('[data-mode="projects"]').after(button);
    button.onclick = () => {
      selected = -1;
      state = 0;
      modeSelect.value = key;
      modeSelect.dispatchEvent(new Event('change'));
      fit();
    };
    $('states').addEventListener('click', event => {
      if (active() && event.target.closest('[data-state="1"]')) {
        mode = 'projects';
        modeSelect.value = mode;
      }
    }, true);

    // Reuse the accessibility renderer's point symbols and marker-first picking.
    const timeMode = isTimeMode;
    isTimeMode = () => active() || timeMode();
    const featureColor = getColor;
    getColor = function(f) {
      if (!active()) return featureColor(f);
      if (f.project) return null;
      if (f.kind === 'service') return f.quarterOnly ? colors[f.category] : null;
      if (f.kind === 'building') return '#d1d4d3';
      return featureColor(f);
    };
    const targetOutlines = drawTargetOutlines;
    drawTargetOutlines = function() { if (!active()) targetOutlines(); };
    const update = updateUI;
    updateUI = function() {
      update();
      if (!active()) return;
      $('categoryControl').style.display = 'none';
      $('legendHeading').textContent = title;
      $('legendContext').textContent = inventory.length + ' объектов';
      $('legend').innerHTML = catKeys.filter(k => counts.has(k)).map(k =>
        '<div class="leg"><i class="quarterDot" style="background:' + colors[k] + '"></i>' +
        safe(D.cats[k]) + ' — ' + counts.get(k) + '</div>'
      ).join('');
      $('contextLegend').replaceChildren();
      $('layers').hidden = true;
      $('mainLayerExplain').textContent = 'Все существующие объекты из расчётного слоя сервисов. Цвет точки показывает категорию.';
    };
  }
  function mountGardenFramework() {
    const key = 'greenBlue';
    const title = 'Водно-зеленая инфраструктура';
    themeModes.garden.splice(1, 0, [key, title]);
    layerDescriptions[key] = 'Пешеходная доступность парков и лесов для жилых домов. Для квартала показана доля домов в пределах выбранного времени.';
    const active = () => themeActive === 'garden' && themeOptions.garden.layer === key;
    const homes = new Map();
    const districts = [new Map(), new Map()];
    const totals = [];
    const palette = [P.pink, P.coral, P.soft, P.mid, P.blue];
    const green = '#77a18c', far = '#c9bdba', unknown = '#a1a5aa', gain = '#485fa2', loss = '#cc3434';
    let target = 'park', unit = 'homes', limit = 15, areas = [], loading;
    const parkIndex = catKeys.indexOf("park");
    const parkBuildings = new Map(D.features.filter(f=>f.kind==="building" && f.living).map(f=>[f.id,f]));
    const time = (h,s) => {
      const forest = h[4][0], park = s ? parkBuildings.get(h[3])?.vals?.[1]?.[parkIndex] ?? null : null;
      if (target === 'forest') return forest;
      if (target === 'park') return park;
      if (park == null || forest == null) return park ?? forest ?? null;
      return Math.min(park, forest);
    };
    const covered = (h,s) => time(h,s) !== null && time(h,s) <= limit;
    const share = pair => pair && pair[1] ? 100*pair[0]/pair[1] : null;
    const describe = p => share(p) === null ? 'Нет жилых домов' : fmt(share(p))+'% ('+p[0]+' из '+p[1]+')';
    function recalculate() {
      for (const s of [0,1]) {
        districts[s].clear();
        totals[s] = [0,0];
        for (const h of homes.values()) {
          if (!s && h[1]) continue;
          const id = h[2][s], pair = districts[s].get(id) || [0,0];
          const n = Number(covered(h,s));
          pair[0] += n; pair[1]++;
          districts[s].set(id,pair);
          totals[s][0] += n; totals[s][1]++;
        }
      }
    }
    function repaint() {
      if (!active()) return;
      refresh();
      thematicLegend();
      if (selected >= 0) details(selected);
    }
    function load() {
      if (loading) return;
      loading = fetch('./green-blue/data.json').then(response => {
        if (!response.ok) throw Error();
        return response.json();
      }).then(data => {
        for (const h of data.homes) homes.set(h[3],h);
        function geometry(shape) {
          return {rings:(shape.match(/M[^Z]+/g)||[]).map(r=>r.slice(1).trim().split(/\s+/).map(p=>{
            const [x,y]=p.split(',').map(Number); return [x,-y];
          }))};
        }
        areas = [...data.parks.filter(p=>p[1]).map(([d,project])=>({pack:geometry(d),target:'park',project})),
          ...data.forest.map(d=>({pack:geometry(d),target:'forest',project:false}))];
        recalculate(); repaint();
      }).catch(() => {
        loading = null;
        if(active()) $('tf-garden').textContent='Не удалось загрузить расчёт. Выберите слой повторно.';
      });
    }
    const setup = setupThemeControls;
    setupThemeControls = function(k) {
      setup(k);
      $('gb-map-controls')?.remove();
      if (k !== 'garden' || !active()) return;
      load();
      const controls = document.createElement('div');
      controls.id = 'gb-map-controls';
      controls.className = 'themeMapExtra';
      controls.dataset.page = 'garden';
      $('map').append(controls);
      controls.innerHTML = '<div><label for="gb-target">Доступность до</label><select id="gb-target"><option value="park">Парков</option><option value="forest">Лесов</option><option value="both">Парков и лесов</option></select><label for="gb-unit">Единица анализа</label><select id="gb-unit"><option value="homes">Жилые дома</option><option value="blocks">Кварталы</option></select><label for="gb-limit">Время пешком · <output id="gb-minutes"></output></label><input id="gb-limit" class="range" type="range" min="1" max="30" step="1"></div>';
      $('gb-target').value=target; $('gb-unit').value=unit; $('gb-limit').value=limit;
      $('gb-minutes').textContent=limit+' мин';
      controls.oninput = () => {
        if (!active()) return;
        target=$('gb-target').value; unit=$('gb-unit').value; limit=Number($('gb-limit').value);
        $('gb-minutes').textContent=limit+' мин';
        recalculate(); repaint();
      };
    };
    const refreshMap = refresh;
    refresh = function() {
      if (active()) mode = unit === 'blocks' ? (themeOptions.garden.st === 2 ? 'delta' : 'block') : 'projects';
      refreshMap();
    };
    const outlines = drawTargetOutlines;
    drawTargetOutlines = function() {
      if (!active()) outlines();
    };
    const previousColor=getColor;
    getColor=function(f) {
      if(!active()) return previousColor(f);
      const st=themeOptions.garden.st, s=Number(st!==0);
      if(f.kind==='building') {
        if(unit==='blocks'||(!s&&f.project)) return null;
        const h=homes.get(f.id);
        if(!h) return f.living?unknown:'#dddddc';
        if(st===2) {
          if(h[1]) return '#b54253';
          if(target!=='park' && (time(h,0)===null || time(h,1)===null)) return unknown;
          return covered(h,1)===covered(h,0)?'#d5d7d6':covered(h,1)?gain:loss;
        }
        return time(h,s)===null?unknown:covered(h,s)?green:far;
      }
      if(f.kind==='block') {
        if(unit!=='blocks'||f.state!==s) return null;
        const p=share(districts[s].get(f.id));
        if(p===null) return QUARTER_NONE;
        if(st===2) {
          const old=share(districts[0].get(f.id));
          return old===null?P.unknown:p>old?P.blue:p<old?P.red:P.white;
        }
        return palette[Math.ceil(p/25)];
      }
      if(unit==='blocks' && ['ground','water','industrial_base','green','field','land','road','road_major','rail'].includes(f.kind)) return baseGetColor(f);
      if(['ground','water','road','rail','field','green'].includes(f.kind)) return previousColor(f);
      return null;
    };
    const analysis=drawThemeAnalysis;
    drawThemeAnalysis=function(){
      analysis();
      if(active()) for(const area of areas) {
        if((target==='both' || area.target===target) && (!area.project || themeOptions.garden.st!==0))
          drawPack(area.pack,area.project?'#497a53':area.target==='forest'?'#789a84':'#a2bb91',unit==='blocks'?.12:.52);
      }
    };
    const legend=thematicLegend;
    thematicLegend=function(){
      legend();
      if(!active()) return;
      const st=themeOptions.garden.st;
      let entries=st===2?[[gain,'Охват вырос'],[loss,'Охват снизился'],['#d5d7d6','Без изменения'],[unknown,'Нет сопоставимых данных']]:
        unit==='homes'?[[green,'В пределах порога'],[far,'Дольше порога'],[unknown,'Маршрут не найден']]:
        palette.map((c,i)=>[c,['0%','Более 0–25%','Более 25–50%','Более 50–75%','Более 75–100%'][i]]).concat([[QUARTER_NONE,'Нет жилых домов']]);
      if(st===2 && unit==='blocks') entries=[[P.blue,'Охват вырос'],[P.red,'Охват снизился'],[P.white,'Без изменения'],[QUARTER_NONE,'Нет жилых домов или сопоставимых данных']];
      if(st===2 && unit==='homes') entries.push(['#b54253','Новый жилой дом']);
      if(target!=='park') entries.push(['#789a84','Лесной фонд']);
      if(st && target!=='forest') entries.push(['#497a53','Проектный парк']);
      $('tg-garden').innerHTML=entries.map(e=>layerLeg(...e)).join('');
      $('tf-garden').textContent=homes.size?'Охват жилых домов за '+limit+' мин. Сейчас — '+describe(totals[0])+'. Мастер-план — '+describe(totals[1])+'. Расчёт по пешеходной сети, скорость 80 м/мин.':'Загрузка расчёта…';
    };
    const detail=detailHTML;
    detailHTML=function(f){
      if(!active()) return detail(f);
      const h=homes.get(f.id);
      if(f.kind==='building' && h) {
        const value=s=>!s&&h[1]?'Дома ещё нет':!s&&target==='park'?'Парков нет':time(h,s)===null?'Маршрут не найден':fmt(time(h,s))+' мин';
        return '<b>'+safe(f.name)+'</b>'+row('Доступность до',target==='both'?'ближайшего парка или леса':target==='park'?'парков':'лесов')+row('Сейчас',value(0))+row('Мастер-план',value(1));
      }
      if(f.kind==='block') return '<b>'+safe(f.name)+'</b>'+row('Сейчас',describe(districts[0].get(f.id)))+row('Мастер-план',describe(districts[1].get(f.id)));
      return detail(f);
    };
    function openLayer(){
      if(location.hash!=='#green-blue-framework') return;
      themeOptions.garden.layer=key;
      document.querySelector('[data-theme-tab="garden"]').click();
      $('tm-garden').closest('.themeMapSection').scrollIntoView();
    }
    window.addEventListener('hashchange',openLayer);
    openLayer();
  }
  function start() {
    // The port water-transport zone is part of the bay on the shared basemap.
    for (const feature of D.features) {
      if (feature.kind === 'land' && feature.zone === 'Т3') feature.kind = 'water';
    }
    refresh();
    addExistingServicesMap();
    mountGardenFramework();
    placeInfrastructureOnMap();
    const drawMap = draw;
    draw = function() {
      drawMap();
      const island = [[463.5927,4303.8701],[340.8148,4318.4312],[361.0847,4261.8013],[465.4464,4368.4307]];
      ctx.save();
      ctx.beginPath();
      island.forEach(([x,y],i) => {
        const point=proj(x,y);
        i ? ctx.lineTo(...point) : ctx.moveTo(...point);
      });
      ctx.closePath();
      ctx.fillStyle='#d4d9dc';
      ctx.fill();
      ctx.restore();
    };
    const previousColor=getColor;
    getColor=f=>mode==='projects' && f.category==='playground' && !f.project ? null : previousColor(f);
    const script=document.createElement('script');
    script.src='./research/territory.js?v=20261221-startup';
    script.onerror=()=>window.__sovetskyStartup?.fail();
    document.head.append(script);
    fixTree(document.documentElement);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') fixText(record.target);
        else if (record.type === 'attributes') fixAttrs(record.target);
        else for (const node of record.addedNodes) fixTree(node);
      }
    }).observe(document.documentElement, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: displayAttrs});
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, {once:true});
})();
