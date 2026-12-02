import numpy as np,struct,subprocess,tempfile
from pathlib import Path
D=Path('analysis/ray_rebuild');w=h=20

def run(name,heights,land,edges,ox=2.5,oy=10.5,flag=0):
 p=D/('test_'+name+'.bin');out=D/('test_'+name+'_out.bin')
 with open(p,'wb')as f:
  f.write(struct.pack('<iii',w,h,len(edges)))
  for a in [land.astype('uint8'),np.zeros((h,w),'float32'),heights,heights,heights,heights]:f.write(np.ascontiguousarray(a).tobytes())
  f.write(np.array(edges,dtype='<f8').reshape(-1,4).tobytes());f.write(struct.pack('<i',1));f.write(struct.pack('<dddii',ox,oy,1.7,flag,1))
 subprocess.run([str((D/'rays').resolve()),str(p),str(out)],check=True,stdout=subprocess.DEVNULL)
 masks={}
 with open(out,'rb')as f:
  assert struct.unpack('<ii',f.read(8))==(w,h)
  while hd:=f.read(12):
   i,state,mode=struct.unpack('<iii',hd);masks[(state,mode)]=np.frombuffer(f.read(w*h),'uint8').reshape(h,w)
 return masks
flat=np.zeros((h,w),'float32');water=np.zeros((h,w),bool);m=run('flat',flat,water,[]);assert m[(1,1)].all()and m[(1,0)].all()
H=flat.copy();H[:,10]=10;lm=water.copy();lm[:,10]=True;edges=[[10,0,10,20],[10,20,11,20],[11,20,11,0],[11,0,10,0]];m=run('wall',H,lm,edges);assert m[(1,1)][10,8]and not m[(1,1)][10,14]
H=flat.copy();H[10,10]=8;edges=[[10.2,10.1,10.2,10.2],[10.2,10.2,10.8,10.2],[10.8,10.2,10.8,10.1],[10.8,10.1,10.2,10.1]]
m=run('coastal_miss',H,water,edges);assert m[(1,1)][10,14]and not m[(1,0)][10,14]
m=run('small_island_hit',H,water,edges,oy=9.5);assert not m[(1,1)][10,14]
H=flat.copy();H[:,10:12]=10;lm=water.copy();lm[:,10:12]=True;edges=[[10,0,10,20],[10,20,12,20],[12,20,12,0],[12,0,10,0]]
m=run('observer_on_shore',H,lm,edges,ox=10,flag=2);assert m[(1,1)][10,8]and not m[(1,1)][10,14]
print('PASS: flat water; wall shadow; no coastal-cell spill; small land portion blocks the ray; source on shore classified by ray direction')
(D/'synthetic_validation.txt').write_text('PASS: flat water; wall shadow; no coastal-cell spill; small land portion blocks the ray; source on shore classified by ray direction.\n')
