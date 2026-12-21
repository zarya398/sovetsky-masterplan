/* Continuous visual basemap beyond the original study boundary.
   Source: OpenFreeMap/OpenMapTiles, OpenStreetMap contributors (2026-12-14).
   This context layer does not affect project data, selection, or calculations. */
(() => {
  'use strict';
  const ready=()=>window.dispatchEvent(new Event('sovetsky-context-ready'));
  const sharedMap=document.getElementById('map');
  const surface=document.getElementById('gl');
  if(!sharedMap||!surface||document.getElementById('continuousContext')){ready();return;}
  const underlay=document.createElement('canvas');
  underlay.id='continuousContext';underlay.setAttribute('aria-hidden','true');
  underlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
  surface.before(underlay);
  const c=underlay.getContext('2d');
  const colors={grass:'#e9ece3',forest:'#e0e9e3',water:'#d4d9dc',road:'#c6cbcd'};
  const order=['grass','forest','water','road'];let levels=null;
  function pathFor(f){const p=new Path2D();for(const ring of f.rings){if(!ring.length)continue;p.moveTo(...ring[0]);for(let i=1;i<ring.length;i++)p.lineTo(...ring[i]);if(f.kind!=='road')p.closePath()}return p}
  const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
  const overlaps=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
  function renderContext(){
    if(!levels||W<=1||H<=1)return;
    const width=surface.width,height=surface.height,d=width/W;
    if(width<2||height<2)return;
    if(underlay.width!==width||underlay.height!==height){underlay.width=width;underlay.height=height}
    const analytic=!!themeActive||sharedMap.parentElement.id==='researchMap'||isQuarterMode()||isTimeMode();
    c.setTransform(d,0,0,d,0,0);c.fillStyle=analytic||L.ground?'#eef3ef':'#f6f6f6';c.fillRect(0,0,W,H);
    const corners=[[0,0],[W,0],[W,H],[0,H]].map(p=>inv(...p));
    const extent=[Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1])),Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))];
    const level=contains(levels['11'].coverage,extent)?levels['11']:levels['9'];
    const o=proj(0,0),x=proj(1,0),y=proj(0,1);
    c.setTransform(d*(x[0]-o[0]),d*(x[1]-o[1]),d*(y[0]-o[0]),d*(y[1]-o[1]),d*o[0],d*o[1]);
    for(const kind of order){if(!analytic&&((kind==='water'&&!L.water)||((kind==='grass'||kind==='forest')&&!L.land)||(kind==='road'&&!L.roads)))continue;c.fillStyle=colors[kind];c.strokeStyle=colors[kind];c.lineWidth=(kind==='road'?.75:.55)/Math.max(scale,.0001);c.lineJoin='round';c.lineCap='round';for(const f of level.byKind[kind])if(overlaps(f.bbox,extent)){if(kind==='road')c.stroke(f.path);else{c.fill(f.path,'evenodd');c.stroke(f.path)}}}
  }
  const priorDraw=draw;draw=function(){renderContext();return priorDraw.apply(this,arguments)};
  const priorColor=getColor;getColor=function(f){
    // Remove only clipped decorative base polygons and the solid administrative-fill mask.
    if(levels&&(f.kind==='ground'||f.kind==='water')&&(/ — (контекст|береговая линия OSM)$/.test(f.name||'')||(f.kind==='ground'&&f.name==='Территория поселения')))return null;
    return priorColor(f);
  };
  fetch('./research/context.json.gz?v=20261214').then(async response=>{
    if(!response.ok)throw Error('HTTP '+response.status);const blob=await response.blob();const magic=new Uint8Array(await blob.slice(0,2).arrayBuffer());return new Response(magic[0]===31&&magic[1]===139?blob.stream().pipeThrough(new DecompressionStream('gzip')):blob).json();
  }).then(data=>{
    if(!data.levels?.['11']||!data.levels?.['9'])throw Error('No context data');
    for(const level of Object.values(data.levels)){level.byKind=Object.fromEntries(order.map(k=>[k,[]]));for(const f of level.features){if(!level.byKind[f.kind])continue;level.byKind[f.kind].push({bbox:f.bbox,path:pathFor(f)})}delete level.features}
    levels=data.levels;underlay.style.display='block';sharedMap.dataset.continuousContext='loaded';
    const label=sharedMap.querySelector('.hint span');if(label){label.innerHTML='EPSG:32635 · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a>';label.style.pointerEvents='auto';label.title='Фоновая подложка за границей расчетов: OpenFreeMap/OpenMapTiles, 14.12.2026. Территориальные показатели и проектные объекты не изменены.'}
    refresh();
  }).catch(error=>{console.warn('Контекстная подложка не загружена; сохранена исходная карта',error);underlay.remove()}).finally(ready);
})();
