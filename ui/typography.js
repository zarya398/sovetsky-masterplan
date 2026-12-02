/* Russian UI typography: avoid dangling prepositions, conjunctions and particles. */
(() => {
  'use strict';
  const skip = 'script,style,pre,code,textarea,input,svg,canvas,[contenteditable=true]';
  const forward = 'из-за|из-под|в|во|на|к|ко|с|со|у|о|об|обо|от|ото|до|за|из|изо|по|под|подо|над|надо|при|про|без|безо|для|через|чрез|между|меж|перед|передо|после|около|вокруг|вдоль|вне|внутри|среди|сквозь|ради|кроме|против|возле|мимо|вместо|согласно|благодаря|вопреки|навстречу|относительно|насч[её]т|вследствие|ввиду|посредством|и|а|но|или|либо|да|что|чтобы|как|если|ибо|чем|словно|будто|не|ни';
  const backward = 'же|ж|ли|ль|бы|б';
  const boundary = '[\\p{L}\\p{N}_-]';
  const after = new RegExp('(?<!'+boundary+')(' + forward + ')[ \\t\\r\\n]+(?=\\S)', 'giu');
  const before = new RegExp('(?<=\\S)[ \\t\\r\\n]+(?=(?:'+backward+')(?!'+boundary+'))', 'giu');
  function fixText(node) {
    if (!node.parentElement || node.parentElement.closest(skip)) return;
    const source = node.nodeValue;
    const fixed = source.replace(after, '$1\u00A0').replace(before, '\u00A0');
    if (fixed !== source) node.nodeValue = fixed;
  }
  function fixTree(root) {
    if (root.nodeType === Node.TEXT_NODE) { fixText(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skip)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) fixText(node);
  }
  function start() {
    fixTree(document.body);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') fixText(record.target);
        else for (const node of record.addedNodes) fixTree(node);
      }
    }).observe(document.body, {subtree: true, childList: true, characterData: true});
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, {once:true});
})();
