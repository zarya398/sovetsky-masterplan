'use strict';
const el=id=>document.getElementById('gb-'+id);
let stage=1;
const svg=el('map'), ns='http://www.w3.org/2000/svg';
const colors=['#f0e2d9','#c9dfd9','#90c1b6','#529c8e','#217366'];
const sw=(color,label)=>'<div class="leg"><i style="background:'+color+'"></i>'+label+'</div>';
const pct=(n,total)=>total?(100*n/total).toLocaleString('ru',{maximumFractionDigits:1})+'%':'—';
let data,selected,stats,box=[-800,-4000,5100,4800];
function viewport(){svg.setAttribute('viewBox',box.join(' '))}
function zoom(f,x=box[0]+box[2]/2,y=box[1]+box[3]/2){
 if(box[2]*f<90||box[2]*f>70000)return;
 box=[x+(box[0]-x)*f,y+(box[1]-y)*f,box[2]*f,box[3]*f];viewport();
}
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())}
el('plus').onclick=()=>zoom(.65);el('minus').onclick=()=>zoom(1/.65);
el('reset').onclick=()=>{box=[-800,-4000,5100,4800];viewport()};
svg.onwheel=e=>{e.preventDefault();const p=point(e);zoom(e.deltaY<0?.8:1.25,p.x,p.y)};
let drag;
svg.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,id:e.target.dataset.id,box:[...box]};svg.setPointerCapture(e.pointerId)};
svg.onpointermove=e=>{if(!drag)return;const scale=svg.getScreenCTM().a;box[0]=drag.box[0]-(e.clientX-drag.x)/scale;box[1]=drag.box[1]-(e.clientY-drag.y)/scale;viewport()};
svg.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){selected=drag.id;detail()}drag=null};svg.onpointercancel=()=>{drag=null};
function path(d,fill,stroke,width,id){if(!d)return;const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('fill',fill);if(stroke){p.setAttribute('stroke',stroke);p.setAttribute('stroke-width',width)}if(id)p.dataset.id=id;svg.append(p)}
function time(h,s){return h[4][el('target').value==='forest'?0:s+1]}
function counted(h,s){const t=time(h,s);return t!==null&&t<=Number(el('limit').value)}
function counts(s){const blocks=new Map(),total=[0,0];for(const h of data.homes){if(!s&&h[1])continue;const id=h[2][s],pair=blocks.get(id)||[0,0];const n=Number(counted(h,s));pair[0]+=n;pair[1]++;total[0]+=n;total[1]++;blocks.set(id,pair)}return {blocks,total}}
function describe(pair){return pair&&pair[1]?pct(...pair)+' ('+pair.join(' из ')+')':'нет жилых домов'}
function detail(){const out=el('detail'),s=stage;
 if(!selected){out.textContent='Выберите объект на карте.';return}
 const [kind,key]=selected.split(':');
 if(kind==='b'){const pairs=stats.map(v=>v.blocks.get(+key));let text='Квартал '+key+'. До — '+describe(pairs[0])+'. После — '+describe(pairs[1])+'.';
 if(pairs.every(Boolean)){const diff=100*(pairs[1][0]/pairs[1][1]-pairs[0][0]/pairs[0][1]);text+=' Изменение '+diff.toLocaleString('ru',{maximumFractionDigits:1,signDisplay:'exceptZero'})+' п. п.'}out.textContent=text}
 if(kind==='h'){const h=data.homes[+key];out.textContent=(h[1]?'Проектный':'Существующий')+' жилой дом '+h[3]+'. '+[0,1].map(st=>(st?'После':'До')+' — '+(!st&&h[1]?'дома ещё нет':time(h,st)===null?'маршрут не найден':time(h,st).toLocaleString('ru',{maximumFractionDigits:1})+' мин')).join('. ')}
 if(kind==='p')out.textContent=data.parks[+key][2];
}
function render(){
 const s=stage,forest=el('target').value==='forest',blocks=el('mode').value==='blocks';
 stats=[counts(0),counts(1)];svg.replaceChildren();
 path(data.boundary.join(''),'#f7f6ef','#98a3a4',5);
 path(data.water.join(''),'#b6d9e7');path(data.streams.join(''),'none','#7cb6d0',3);
 if(forest)path(data.forest.join(''),'#abbf95','#7d9a72',2);
 path(data.roads.join(''),'none','#c0c4bd',4);
 if(blocks)for(const [shape,stage,id] of data.blocks){if(stage!==s||!shape)continue;const pair=stats[s].blocks.get(id);
 const p=pair?pair[0]/pair[1]:null;path(shape,p===null?'#e4e6e5':colors[Math.ceil(p*4)],'#899294',2,'b:'+id);svg.lastChild?.setAttribute('fill-opacity','.76')}
 if(!forest)data.parks.forEach(([shape,project],i)=>{if(s||!project)path(shape,project?'#93be76':'#b0c998',project?'#467443':'#819b75',4,'p:'+i)});
 data.homes.forEach((h,i)=>{if(!s&&h[1])return;const t=time(h,s);const fill=blocks?'#78818a':t===null?'#8a9297':counted(h,s)?'#217366':'#d99b73';path(h[0],fill,h[1]?'#942b6b':null,h[1]?4:0,blocks?undefined:'h:'+i);if(blocks)svg.lastChild.style.pointerEvents='none'});
 const pair=stats[s].total;el('value').textContent=pct(...pair);el('totals').textContent='До — '+describe(stats[0].total)+'. После — '+describe(stats[1].total)+'.';
 el('mins').textContent=el('limit').value+' мин';
 el('legend').innerHTML=(blocks?['0%','Более 0–25%','Более 25–50%','Более 50–75%','Более 75–100%'].map((l,i)=>sw(colors[i],l)).join('')+sw('#e4e6e5','Нет жилых домов'):sw('#217366','В пределах порога')+sw('#d99b73','Дольше порога')+sw('#8a9297','Маршрут не найден'))+(s?sw('#942b6b','Контур проектного дома'):'')+(forest?sw('#abbf95','Лесной фонд'):sw('#b0c998','Существующий парк')+(s?sw('#93be76','Проектный парк'):''));
 detail()
}
viewport();
async function loadMap(){
 const response=await fetch(new URL('./data.json',import.meta.url));
 if(!response.ok)throw Error('map');
 return response.json();
}
loadMap().then(d=>{
 data=d;
 const buttons=[...document.querySelectorAll('[data-gb-stage]')];
 function updateStage(){
   for(const button of buttons){
     const active=Number(button.dataset.gbStage)===stage;
     button.classList.toggle('active',active);
     button.setAttribute('aria-pressed',String(active));
   }
   render();
 }
 for(const button of buttons)button.onclick=()=>{
   stage=Number(button.dataset.gbStage);
   if(selected?.startsWith('p:')||selected?.startsWith('h:')&&!stage&&data.homes[Number(selected.slice(2))][1])selected=null;
   updateStage();
 };
 for(const id of ['target','mode','limit'])el(id).oninput=()=>{
   if(id!=='limit')selected=null;
   render();
 };
 updateStage();
}).catch(()=>{el('detail').textContent='Не удалось загрузить данные карты. Обновите страницу.'});
