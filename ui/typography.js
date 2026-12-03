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
    const page = document.querySelector('[data-theme-page="garden"]');
    const mapSection = page?.querySelector('.themeMapSection');
    if (!mapSection) return;
    const section = document.createElement('section');
    section.className = 'themeMapSection';
    section.id = 'green-blue-framework';
    section.innerHTML = `
      <div class="themeMapHeader"><div><h3>Водно-зелёная инфраструктура</h3>
      <span class="themeMapSub">Пешеходная доступность парков и лесов</span></div>
      <div class="themeMapStates" role="group" aria-label="Сценарий">
        <button type="button" data-gb-stage="0">До мастер-плана</button>
        <button type="button" data-gb-stage="1" class="active">После мастер-плана</button></div></div>
      <div class="themeMapLayout">
        <aside class="themeMapControls"><h3>Параметры карты</h3><div class="themeMapExtra">
          <label for="gb-target">Доступность до</label><select id="gb-target"><option value="park">Парков</option><option value="forest">Лесов</option></select>
          <label for="gb-mode">Единица анализа</label><select id="gb-mode"><option value="homes">Жилые дома</option><option value="blocks">Кварталы</option></select>
          <label for="gb-limit">Время пешком · <output id="gb-mins">15 мин</output></label>
          <input id="gb-limit" type="range" min="1" max="30" value="15"></div>
          <div class="themeMapLegend"><h3>Обозначения</h3><div id="gb-legend"></div></div></aside>
        <div class="gbViewport"><svg id="gb-map" aria-label="Доступность зелёных территорий Советского поселения"></svg>
          <div class="gbZoom"><button id="gb-plus" aria-label="Приблизить">+</button>
          <button id="gb-minus" aria-label="Отдалить">−</button><button id="gb-reset">К центру</button></div></div>
        <aside class="themeObjectPanel mapSide"><h3>Охват жилых домов</h3><strong id="gb-value">…</strong>
          <p id="gb-totals"></p><h3>Объект на карте</h3><div id="gb-detail" class="muted" aria-live="polite">Выберите объект на карте.</div></aside>
      </div><div class="themeMapFooter"><details><summary>Как рассчитана доступность</summary>
      <p>Охват — доля жилых домов с маршрутом в пределах выбранного времени. Скорость ходьбы — 80 м/мин. Подход от дома к сети (до 150 м) и от сети к границе зелёной территории (до 50 м) входит во время. Дома без найденного маршрута входят в знаменатель.</p>
      <p>Для обоих сценариев использована одна дорожная сеть OpenStreetMap. В исходном состоянии учтены парки OpenStreetMap и лесной фонд. Мастер-план добавляет 12 жилых домов и 6 парков. Фактическая проходимость подходов требует проверки на месте.</p></details></div>`;
    mapSection.after(section);
    const style = document.createElement('style');
    style.textContent = `
      #green-blue-framework{scroll-margin-top:var(--header-h,90px)}
      #green-blue-framework select,#gb-limit{width:100%}
      #gb-limit{accent-color:#cc3131}
      .gbViewport{position:relative;background:#f6f6f6;min-width:0}
      #gb-map{width:100%;height:100%;min-height:450px;display:block;touch-action:none}
      #gb-map path{fill-rule:evenodd}#gb-map [data-id]{cursor:pointer}
      .gbZoom{position:absolute;top:10px;right:10px;display:flex;gap:4px}
      .gbZoom button{background:#fff;color:#2b3568;padding:6px 10px}
      #gb-value{font-size:30px;color:#2b3568}
      #gb-legend i{display:inline-block;width:15px;height:12px;margin-right:6px;border:1px solid #999}
      #green-blue-framework summary{cursor:pointer}
      @media(max-width:999px){#gb-map{height:55vh;min-height:300px}}
    `;
    document.head.append(style);
    const jump = document.createElement('button');
    jump.type = 'button';
    jump.className = 'themeAction';
    jump.textContent = 'Водно-зелёная инфраструктура';
    jump.onclick = () => section.scrollIntoView({block:'start'});
    page.querySelector('.themeHero').append(' ',jump);
    const show = () => {
      if (location.hash !== '#green-blue-framework') return;
      document.querySelector('[data-theme-tab="garden"]').click();
      requestAnimationFrame(() => section.scrollIntoView({block:'start'}));
    };
    window.addEventListener('hashchange',show);
    show();
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const script = document.createElement('script');
      script.type='module';
      script.src='./green-blue/map.js';
      document.head.append(script);
    }, {rootMargin:'500px'});
    observer.observe(section);
  }
  function start() {
    addExistingServicesMap();
    mountGardenFramework();
    placeInfrastructureOnMap();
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
