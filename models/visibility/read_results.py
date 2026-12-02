import json,numpy as np,struct
from pathlib import Path
D=Path('analysis/ray_rebuild');obs=json.load(open(D/'observers.json'));masks={};records=[]
with open(D/'results.bin','rb')as f:
 w,h=struct.unpack('<ii',f.read(8))
 while hd:=f.read(12):
  i,state,mode=struct.unpack('<iii',hd);raw=np.frombuffer(f.read(w*h),np.uint8).reshape(h,w).astype(bool);o=obs[i];yy,xx=np.indices(raw.shape);dist=np.hypot(585000+(xx+.5)*20-o['x'],6716000-(yy+.5)*20-o['y']);st='scenario'if state else'now';method='coast'if mode else'grid'
  if state==0 and not o['existing']:continue
  for radius in [1000,2000]:
   a=raw&(dist<=radius);key=f'{method}_{st}_{o["code"]}_{radius}';masks[key]=a;records.append(dict(code=o['code'],state=st,method=method,radius_m=radius,cell_area_ha=round(float(a.sum()*.04),2)))
summary=[]
for method in ['coast','grid']:
 for radius in [1000,2000]:
  now=np.logical_or.reduce([masks[f'{method}_now_{o["code"]}_{radius}']for o in obs if o['existing']]);same=np.logical_or.reduce([masks[f'{method}_scenario_{o["code"]}_{radius}']for o in obs if o['existing']]);future=np.logical_or.reduce([masks[f'{method}_scenario_{o["code"]}_{radius}']for o in obs]);
  for key,a in [('baseline',now),('existing_future',same),('future',future),('added',future&~now),('extra_points',future&~same),('lost',now&~future)]:masks[f'{method}_{key}_{radius}']=a
  summary.append(dict(method=method,radius_m=radius,baseline_cell_ha=round(float(now.sum()*.04),2),future_cell_ha=round(float(future.sum()*.04),2),added_cell_ha=round(float((future&~now).sum()*.04),2)))
for radius in [1000,2000]:
 for st,key in [('now','baseline'),('scenario','future')]:
  a=masks[f'coast_{key}_{radius}'];b=masks[f'grid_{key}_{radius}'];masks[f'sensitivity_{st}_{radius}']=a^b;masks[f'stable_{st}_{radius}']=a&b
np.savez_compressed(D/'masks.npz',**masks);(D/'records.json').write_text(json.dumps(records,ensure_ascii=False,indent=2));(D/'summary_raster.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2));print(json.dumps(summary,ensure_ascii=False,indent=2));print('zero selected:',[(o['code'],masks[f'coast_scenario_{o["code"]}_1000'].sum())for o in obs if o['viewpoint']and not masks[f'coast_scenario_{o["code"]}_1000'].any()])
for code,r,c in [('Э08-3',189,184),('Э09-1',319,290),('P10',363,315)]:print('control',code,'grid',masks[f'grid_scenario_{code}_2000'][r,c],'coast',masks[f'coast_scenario_{code}_2000'][r,c])
