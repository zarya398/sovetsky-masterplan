/* Sovetsky UI typography: join Russian prepositions to the preceding word. */
(() => {
  'use strict';
  const skip = 'script,style,pre,code,textarea,input,svg,[contenteditable=true]';
  const preps = 'из-за|из-под|в|во|на|к|ко|с|со|у|о|об|обо|от|ото|до|за|из|изо|по|под|подо|над|надо|при|про|без|безо|для|через|чрез|между|меж|перед|передо|после|около|вокруг|вдоль|вне|внутри|среди|сквозь|ради|кроме|против|возле|мимо|вместо|согласно|благодаря|вопреки|навстречу|относительно|насч[её]т|вследствие|ввиду|посредством';
  const pattern = new RegExp('(?<=\\S)[ \\t]+(?=(?:' + preps + ')(?![\\p{L}\\p{N}_-]))', 'giu');
  function fixText(node) {
    if (!node.parentElement || node.parentElement.closest(skip)) return;
    const text = node.nodeValue;
    const fixed = text.replace(pattern, '\u00A0');
    if (fixed !== text) node.nodeValue = fixed;
  }
  function fixTree(root) {
    if (root.nodeType === Node.TEXT_NODE) { fixText(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skip)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) fixText(node);
  }
  fixTree(document.body);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') fixText(record.target);
      else for (const node of record.addedNodes) fixTree(node);
    }
  }).observe(document.body, {subtree: true, childList: true, characterData: true});
})();
