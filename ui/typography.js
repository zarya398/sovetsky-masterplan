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
    const label = control.querySelector('label');
    if (label) label.htmlFor = 'category';
    if (document.getElementById('infrastructure-control-style')) return;
    const style = document.createElement('style');
    style.id = 'infrastructure-control-style';
    style.textContent = `
      #categoryControl {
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
      #map .mapNavigation {
        position: absolute;
        left: 12px;
        bottom: 38px;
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
      #categoryControl label.title {
        display: block;
        margin: 0 0 4px;
        color: #000;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.3;
      }
      #categoryControl #category {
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
    `;
    document.head.appendChild(style);
  }
  function start() {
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
