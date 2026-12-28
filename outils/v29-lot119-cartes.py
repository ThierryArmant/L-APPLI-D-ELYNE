import os,json,hashlib,math,re,unicodedata
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path('ne119');out=Path('lot119');out.mkdir(exist_ok=True)
manifest=json.loads(Path('outils/v29-lot119-manifest.json').read_text())
missing=set(json.loads(Path('inventaire119.json').read_text())['missingV'])
files={'country':'ne_50m_admin_0_countries','states':'ne_10m_admin_1_states_provinces','regions':'ne_10m_geography_regions_polys','marine':'ne_10m_geography_marine_polys','cities':'ne_10m_populated_places_simple','rivers':'ne_10m_rivers_lake_centerlines','points':'ne_10m_geography_regions_points'}
data={k:json.loads((root/(v+'.geojson')).read_text())['features'] for k,v in files.items()}
digests={v:hashlib.sha256((root/(v+'.geojson')).read_bytes()).hexdigest() for v in files.values()}
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def F(n,b=False):return ImageFont.truetype(bold if b else font,n)
def name(f):
 p=f['properties'];return p.get('NAME_FR') or p.get('name_fr') or p.get('NAME') or p.get('name')
def resolve(layer,sel):
 if isinstance(sel,int):return data[layer][sel]
 return next(f for f in data[layer] if (f['properties'].get('name') or f['properties'].get('ADMIN') or f['properties'].get('NAME'))==sel)
def coords(g):
 def visit(a):
  if isinstance(a[0],(float,int)):yield a[:2]
  else:
   for b in a:yield from visit(b)
 return list(visit(g['coordinates']))
def slug(t):
 t=t.lower().replace('œ','oe').replace('’',' ')
 t=''.join(c for c in unicodedata.normalize('NFD',t) if not unicodedata.combining(c))
 return re.sub(r'[^a-z0-9]+','-',re.sub(r'^(?:le|la|les|l) ','',t)).strip('-')
def polygons(g):
 if g['type']=='Polygon':return [g['coordinates']]
 if g['type']=='MultiPolygon':return g['coordinates']
 return []
def lines(g):
 if g['type']=='LineString':return [g['coordinates']]
 if g['type']=='MultiLineString':return g['coordinates']
 return []
records=[];skips=[]
def norm(t):
 return ''.join(c for c in unicodedata.normalize('NFKD',str(t or '').casefold()) if not unicodedata.combining(c)).strip()
for row in manifest:
 if row['title'] not in missing:continue
 candidates=[]
 for f in data[row['layer']]:
  p=f['properties']; names={norm(p.get(k)) for k in ['name','NAME','name_fr','NAME_FR','name_en','NAME_EN','namealt','NAMEALT','gn_name','GN_NAME']}
  if not names & {norm(n) for n in row['selectors']}:continue
  pts=coords(f['geometry']);x=sum(x for x,y in pts)/len(pts);y=sum(y for x,y in pts)/len(pts)
  x0,y0,x1,y1=row['bbox']
  if x0<=x<=x1 and y0<=y<=y1:candidates.append(f)
 if not candidates:
  skips.append({'titre':row['title'],'raison':'aucune entité exacte et géographiquement cohérente'});continue
 if row['type']=='city' and len(candidates)!=1:
  skips.append({'titre':row['title'],'raison':'plusieurs entités possibles'});continue
 fs=candidates
 row['expected']=[name(f) or f['properties'].get('name') or f['properties'].get('NAME') for f in fs]
 if not all(row['expected']):
  skips.append({'titre':row['title'],'raison':'nom source absent'});continue
 # Normalize around the Alaska date line explicitly; other selected features are away from it.
 mid=-150 if row['title']=='Alaska' else 0
 def wrap(x):return ((x-mid+180)%360)-180+mid
 points=[(wrap(x),y) for f in fs for x,y in coords(f['geometry'])]
 x0,y0=min(x for x,y in points),min(y for x,y in points);x1,y1=max(x for x,y in points),max(y for x,y in points)
 cx=(x0+x1)/2;cy=(y0+y1)/2
 if row['title']=='Alaska':cx=-153;cy=63;x0,x1=-191,-127;y0,y1=51,73
 # Map's aspect ratio approximately accounts for longitude convergence at this latitude.
 cos=max(.28,math.cos(math.radians(cy)));aspect=900/426
 if row['type']=='city':
  sy=row.get('height',3.0);sx=sy*aspect/cos
 else:
  sy=max((y1-y0)*1.6,1.3);sx=max((x1-x0)*1.45,sy*aspect/cos)
  sy=max(sy,sx*cos/aspect)
 if row['title']=='Détroit de Gibraltar':sx=6.0;sy=3.8
 if row['title']=='Scandinavie':cy=60;sx=37;sy=23;cx=15
 if row['title']=='Passage du Nord-Ouest':cx=-95;cy=72;sx=78;sy=24
 if row['title']=='Alaska':sx=105;sy=34
 if cy+sy/2>85:cy=85-sy/2
 if cy-sy/2<-85:cy=-85+sy/2
 west,east=cx-sx/2,cx+sx/2;south,north=cy-sy/2,cy+sy/2
 mw,mh=900,426
 chart=Image.new('RGB',(mw,mh),'#c5e1e9');d=ImageDraw.Draw(chart)
 def project(x,y):return ((x-west)/sx*mw,(north-y)/sy*mh)
 def draw_poly(poly,fill,outline,shift=0):
  if not poly or len(poly[0])<3:return
  pts=[(x+shift,y) for x,y in poly[0]]
  if max(x for x,y in pts)<west or min(x for x,y in pts)>east or max(y for x,y in pts)<south or min(y for x,y in pts)>north:return
  p=[project(x,y) for x,y in pts];d.polygon(p,fill=fill,outline=outline)
  for ring in poly[1:]:
   if len(ring)>2:d.polygon([project(x+shift,y) for x,y in ring],fill='#c5e1e9')
 # Ocean areas first; surrounding land remains clearly visible.
 if row['type']=='water':
  for f in fs:
   for p in polygons(f['geometry']):
    for shift in [-360,0,360]:draw_poly(p,'#54a5c2','#367d9e',shift)
 for f in data['country']:
  for p in polygons(f['geometry']):
   for shift in [-360,0,360]:draw_poly(p,'#e6dfc7','#a8a78d',shift)
 if row['type']=='region':
  for f in fs:
   for p in polygons(f['geometry']):
    for shift in [-360,0,360]:draw_poly(p,'#78b69b','#397e63',shift)
 if row['type']=='river':
  for f in fs:
   for line in lines(f['geometry']):
    d.line([project(wrap(x),y) for x,y in line],fill='#1268a0',width=5,joint='curve')
 # Draw nearby river context for inland places and river maps.
 if row['type'] in ['city','river']:
  for f in data['rivers']:
   if f in fs:continue
   for line in lines(f['geometry']):
    if len(line)>1 and any(west<=x<=east and south<=y<=north for x,y in line):
     d.line([project(x,y) for x,y in line],fill='#83bbc7',width=2,joint='curve')
 # Light geographic reference grid.
 step=next((v for v in [.5,1,2,5,10,20,30,45] if sx/v<=8),45)
 for x in range(math.floor(west/step),math.ceil(east/step)+1):
  xx=x*step
  if west<xx<east:
   px,_=project(xx,cy);d.line((px,0,px,mh),fill='#b9cac3',width=1)
 for y in range(math.floor(south/step),math.ceil(north/step)+1):
  yy=y*step
  if south<yy<north:
   _,py=project(cx,yy);d.line((0,py,mw,py),fill='#b9cac3',width=1)
 # Labels sourced from Natural Earth; suppress labels too near the focus or each other.
 boxes=[]
 def label(x,y,t):
  tx,ty=project(x,y)
  if not (65<tx<mw-65 and 20<ty<mh-20):return
  b=d.textbbox((tx,ty),t,font=F(16,True),anchor='mm');b=(b[0]-5,b[1]-3,b[2]+5,b[3]+3)
  if any(not (b[2]<z[0] or z[2]<b[0] or b[3]<z[1] or z[3]<b[1]) for z in boxes):return
  d.rounded_rectangle(b,radius=5,fill='#faf7ee');d.text((tx,ty),t,font=F(16,True),fill='#384b46',anchor='mm');boxes.append(b)
 mark=project(cx,cy)
 if row['type']=='city':
  x,y=points[0];mark=project(x,y);mx,my=mark
  d.ellipse((mx-11,my-11,mx+11,my+11),fill='#c95d43',outline='white',width=3)
  boxes.append((mx-40,my-30,mx+40,my+30))
 for f in sorted(data['country'],key=lambda f:f['properties'].get('LABELRANK',10)):
  p=f['properties'];x=p.get('LABEL_X');y=p.get('LABEL_Y')
  if not isinstance(x,(int,float)) or not isinstance(y,(int,float)):continue
  t=name(f)
  if t:label(wrap(x),y,t)
 # Nearby major towns, sourced from the populated-places dataset.
 towns=[]
 for f in data['cities']:
  if f in fs:continue
  p=f['properties'];x,y=coords(f['geometry'])[0]
  if not (west<x<east and south<y<north):continue
  t=name(f)
  if not t:continue
  rank=p.get('scalerank',p.get('SCALERANK',10)) or 10
  towns.append((rank,(x-cx)**2+(y-cy)**2,x,y,t))
 for _,__,x,y,t in sorted(towns)[:18]:
  px,py=project(x,y)
  if any(z[0]-7<=px<=z[2]+7 and z[1]-7<=py<=z[3]+7 for z in boxes):continue
  if 60<px<mw-65 and 20<py<mh-50:
   d.ellipse((px-3,py-3,px+3,py+3),fill='#536964')
   # label offset south of point
   label(x,y-0.045*sy,t)
 # Draw north arrow in the map corner.
 d.polygon([(865,18),(852,60),(865,52),(878,60)],fill='#243a3a');d.text((865,72),'N',font=F(16,True),fill='#243a3a',anchor='mm')
 im=Image.new('RGB',(960,600),'#f8f3e7');dr=ImageDraw.Draw(im);dr.rounded_rectangle((24,20,936,580),radius=22,fill='#fffdf7',outline='#d7cfba',width=3)
 title=row['title'];fsz=31
 while dr.textlength(title,font=F(fsz,True))>850:fsz-=1
 dr.text((48,35),title,font=F(fsz,True),fill='#243a3a');dr.text((48,78),row['sub'],font=F(18),fill='#435951')
 im.paste(chart,(30,116));dr.rectangle((30,116,930,542),outline='#a5ada2',width=2)
 legend={'city':'Repère de localisation','water':'Zone maritime indicative','region':'Zone géographique indicative','river':'Cours d’eau représenté'}[row['type']]
 col={'city':'#c95d43','water':'#54a5c2','region':'#78b69b','river':'#1268a0'}[row['type']]
 dr.rectangle((43,552,65,568),fill=col);dr.text((76,550),legend,font=F(15,True),fill='#243a3a')
 dr.text((918,559),'Natural Earth 5.1.2 · carte simplifiée',font=F(14),fill='#435951',anchor='rm')
 f='v-'+slug(title)+'.webp';p=out/f;im.save(p,'WEBP',quality=90)
 records.append({'titre':title,'fichier':f,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'dimensions':[960,600],'source_layer':files[row['layer']],'source_features':row['expected'],'caption':row['sub']+' ; '+legend+'.','bounds':[west,south,east,north]})
 print(title,flush=True)
(out/'refus.json').write_text(json.dumps(skips,ensure_ascii=False,indent=2)+'\n')
(out/'records.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
(out/'provenance.json').write_text(json.dumps({'version':'v5.1.2','source':'https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson','licence':'https://www.naturalearthdata.com/about/terms-of-use/','empreintes_sources':digests},ensure_ascii=False,indent=2)+'\n')
for k in range(0,len(records),12):
 page=Image.new('RGB',(1200,900),'white');d=ImageDraw.Draw(page)
 for j,r in enumerate(records[k:k+12]):
  x=j%3*400;y=j//3*225
  with Image.open(out/r['fichier']) as im:im.thumbnail((396,220));page.paste(im,(x,y))
 page.save(out/f'sheet-{k//12}.jpg',quality=92)
