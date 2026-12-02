#!/usr/bin/env python3
"""Rebuild the published ray masks from the self-contained prepared inputs.
Requires Python with NumPy and GDAL/OGR, plus g++ supporting C++17.
Example: /usr/bin/python3 run.py --out reproduced_visibility
"""
from pathlib import Path
import argparse,json,subprocess,tempfile,shutil,sys
import numpy as np
from osgeo import ogr,gdal,osr
ROOT=Path(__file__).resolve().parent
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--out',type=Path,default=Path('reproduced_visibility'));args=parser.parse_args();out=args.out.resolve();out.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory(prefix='sovetsky_rays_')as temp:
 work=Path(temp);d=work/'analysis/ray_rebuild';d.mkdir(parents=True)
 for name in ['input.bin','observers.json','rays.cpp','read_results.py','validate.py','test_synthetic.py','surfaces.npz']:shutil.copy2(ROOT/name,d/name)
 shutil.copy2(ROOT/'land_faces.geojson',work/'analysis/land_faces.geojson')
 subprocess.run(['g++','-O3','-std=c++17',str(d/'rays.cpp'),'-o',str(d/'rays')],check=True)
 with open(d/'engine.log','w')as log:subprocess.run([str(d/'rays'),str(d/'input.bin'),str(d/'results.bin')],cwd=work,stdout=log,check=True)
 for name in ['read_results.py','validate.py','test_synthetic.py']:subprocess.run([sys.executable,str(d/name)],cwd=work,check=True)
 actual=np.load(d/'masks.npz');published=np.load(ROOT/'masks.npz');assert set(actual.files)==set(published.files)
 for key in actual.files:assert np.array_equal(actual[key],published[key]),key
 land=ogr.CreateGeometryFromJson((ROOT/'land_faces.geojson').read_text());bounds=ogr.CreateGeometryFromWkt('POLYGON ((585000 6706500,596000 6706500,596000 6716000,585000 6716000,585000 6706500))');water=bounds.Difference(land);sr=osr.SpatialReference();sr.ImportFromEPSG(32635);areas={}
 for key,expected in json.loads((ROOT/'areas.json').read_text()).items():
  a=actual[key]
  if not a.any():areas[key]=0;continue
  raster=gdal.GetDriverByName('MEM').Create('',550,475,1,gdal.GDT_Byte);raster.SetGeoTransform((585000,20,0,6716000,0,-20));raster.SetProjection(sr.ExportToWkt());raster.GetRasterBand(1).WriteArray(a.astype('uint8'));v=ogr.GetDriverByName('Memory').CreateDataSource('');l=v.CreateLayer('x',sr,ogr.wkbPolygon);gdal.Polygonize(raster.GetRasterBand(1),raster.GetRasterBand(1),l,-1,[]);g=ogr.Geometry(ogr.wkbMultiPolygon)
  for f in l:g.AddGeometry(f.GetGeometryRef())
  area=g.Intersection(water).Area()/10000;assert abs(area-expected)<.000051,(key,area,expected);areas[key]=round(area,4)
 for name in ['masks.npz','validation.json','summary_raster.json','records.json','synthetic_validation.txt','engine.log']:shutil.copy2(d/name,out/name)
 (out/'reproduced_areas.json').write_text(json.dumps(areas,ensure_ascii=False,indent=2));(out/'reproduction_check.json').write_text(json.dumps(dict(all_mask_arrays_identical=True,array_count=len(actual.files),all_published_areas_match=True,area_count=len(areas)),indent=2))
print('PASS: all ray masks and published polygon areas reproduced:',out)
