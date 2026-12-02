from pathlib import Path
from osgeo import ogr
import json,numpy as np
D=Path('analysis/ray_rebuild');m=np.load(D/'masks.npz');z=np.load(D/'surfaces.npz');obs=json.load(open(D/'observers.json'));land=ogr.CreateGeometryFromJson(Path('analysis/land_faces.geojson').read_text());rng=np.random.default_rng(20261130)
def reference(o,r,c,state,mode):
 ox,oy=o['x'],o['y'];tx=585000+(c+.5)*20;ty=6716000-(r+.5)*20;dx=tx-ox;dy=ty-oy;d2=dx*dx+dy*dy
 if d2<1e-14:return True
 ts=[0.,1.]
 for begin,delta,origin in [(ox,dx,585000),(oy,dy,6706500)]:
  if abs(delta)>1e-9:
   t=(np.arange(origin,origin+20000,20)-begin)/delta;ts.extend(t[(t>0)&(t<1)].tolist())
 intervals=[]
 if mode:
  line=ogr.Geometry(ogr.wkbLineString);line.AddPoint_2D(ox,oy);line.AddPoint_2D(tx,ty);cut=line.Intersection(land)
  def parts(g):
   if g.GetGeometryName()=='LINESTRING':return[g]
   return[q for i in range(g.GetGeometryCount())for q in parts(g.GetGeometryRef(i))]
  for g in parts(cut):
   if not g.GetPointCount():continue
   coords=np.array(g.GetPoints())[:,:2];pars=((coords[:,0]-ox)*dx+(coords[:,1]-oy)*dy)/d2;a,b=float(pars.min()),float(pars.max());intervals.append((a,b));ts.extend([a,b])
 tt=np.unique(np.clip(ts,0,1));a=tt[:-1];b=tt[1:];mid=(a+b)/2;xx=ox+dx*mid;yy=oy+dy*mid;cc=np.clip(((xx-585000)/20).astype(int),0,549);rr=np.clip(((6716000-yy)/20).astype(int),0,474);height=z[(''if mode else'old_')+('scenario'if state else'now')][rr,cc].copy();origin=(rr==o['row'])&(cc==o['col']);height[origin]=o['eye_absolute_m']-1.7
 if mode:
  dry=np.zeros(len(mid),bool)
  for lo,hi in intervals:dry|=(mid>=lo-1e-11)&(mid<=hi+1e-11)
  height[~dry]=0
 C=.85714*d2/(2*6371000);eye=o['eye_absolute_m'];f=lambda t:height+C*t*(1-t)-eye*(1-t);mx=np.maximum(f(a),f(b));peak=(C+eye)/(2*C)
 if 0<peak<1:
  q=(peak>a)&(peak<b);mx[q]=np.maximum(mx[q],f(peak)[q])
 return not bool(np.any((mx>1e-7)&(b-a>1e-12)))
# Name used by the engine's surface arrays.
# scenario is stored under this public name; the older branch is old_scenario.
all_tests=[]
for o in obs:
 for state in [0,1]:
  if not state and not o['existing']:continue
  st='scenario'if state else'now';yy,xx=np.indices((475,550));distance=np.hypot(585000+(xx+.5)*20-o['x'],6716000-(yy+.5)*20-o['y']);eligible=(distance<=2000)&~z['land']
  for mode in [0,1]:
   method='coast'if mode else'grid';actual=m[f'{method}_{st}_{o["code"]}_2000']
   for visible in [False,True]:
    ids=np.column_stack(np.where(eligible&(actual==visible)))
    if not len(ids):continue
    for r,c in ids[rng.choice(len(ids),min(5,len(ids)),replace=False)]:
     expected=reference(o,int(r),int(c),state,mode);assert expected==bool(actual[r,c]),(o['code'],st,mode,int(r),int(c),expected,bool(actual[r,c]));all_tests.append((o['code'],st,mode,int(r),int(c)))
# Independent control rays from the user's three outlines.
controls=[]
for code,r,c,expect in [('Э08-3',189,184,False),('Э09-1',319,290,True),('P10',363,315,True)]:
 o=next(o for o in obs if o['code']==code);ref=reference(o,r,c,1,1);actual=bool(m[f'coast_scenario_{code}_2000'][r,c]);assert ref==actual==expect;controls.append(dict(code=code,row=r,col=c,visible=actual))
result=dict(independent_rays=len(all_tests),all_match=True,controls=controls,reference='Independent Python cell-boundary traversal; OGR/GEOS intersections with vector land; same curvature/eye and heights.',fixed_coordinates_within_run=True)
(D/'validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False))
