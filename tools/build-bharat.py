"""Bakes the India data used by MITTIVERSE: map colours, height grid, borders and one terrain patch per tehsil."""
import json,re,glob,os,base64,collections,difflib,sys,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
from shapely.geometry import shape,Point
from shapely.prepared import prep
D='/home/user/dl/';O=sys.argv[1];os.makedirs(O+'/t',exist_ok=True)
# ---- elevation mosaic, zoom 9
X0,X1,Y0,Y1=352,395,198,247
M=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256),np.float32)
for x in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        p=f'{D}z9/{x}_{y}.png'
        if os.path.exists(p):
            a=np.asarray(Image.open(p).convert('RGB'),np.float32);M[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
        else: print('missing',x,y)
N=512*256
def px(lon,lat):
    r=np.radians(lat);return (np.asarray(lon)+180)/360*N-X0*256,(1-np.log(np.tan(r)+1/np.cos(r))/np.pi)/2*N-Y0*256
def el(lon,lat,m=M):
    x,y=px(lon,lat);return nd.map_coordinates(m,[y-.5,x-.5],order=1,mode='nearest')
# ---- states and districts
def fix(s): return re.sub(r'\\x([0-9a-fA-F]{2})',r'\\u00\1',s)
def js(p):
    s=fix(open(p,encoding='utf8').read());i=s.index('{',s.index('_default = '));return json.JSONDecoder().raw_decode(s[i:])[0]
dist=collections.defaultdict(list)
for p in glob.glob(D+'vardhan-maps/package/dist/*-*.js'):
    t=open(p,encoding='utf8').read(120)
    if 'generated/districts/high/' not in t: continue
    for f in js(p)['features']: dist[f['properties']['state']].append((f['properties']['name'],shape(f['geometry']).buffer(0)))
s=fix(open(glob.glob(D+'vardhan-maps/package/dist/states.high*.js')[0],encoding='utf8').read());i=s.index('[');F=json.JSONDecoder()
s2=re.sub(r'([{,]\s*)([A-Za-z_]\w*):',r'\1"\2":',s[i:]);feats=F.raw_decode(s2)[0]
S=[(f['properties']['code'][3:].lower(),f['properties']['name'],shape(f['geometry']).buffer(0)) for f in feats];S.sort()
ISL=[('Kavaratti',72.64,10.57),('Agatti',72.19,10.86),('Amini',72.73,11.12),('Kadmat',72.78,11.22),('Kiltan',73.0,11.49),('Chetlat',72.71,11.69),('Andrott',73.68,10.82),('Kalpeni',73.65,10.08),('Minicoy',73.05,8.28)]
from shapely.ops import unary_union
S=[(c,n,unary_union([Point(x,y).buffer(.075) for _,x,y in ISL]) if c=='ld' else g) for c,n,g in S]
print(len(S),[c for c,_,_ in S],{k:len(v) for k,v in dist.items()})
# ---- map rasters
L0,L1,A0,A1=67.6,97.8,6.2,37.6;W,H=1376,1536;K=2
lon=L0+(np.arange(W)+.5)/W*(L1-L0);lat=A1-(np.arange(H)+.5)/H*(A1-A0)
def raster(geoms,w,h,line=0):
    im=Image.new('L',(w,h));d=ImageDraw.Draw(im)
    for g,v in geoms:
        for q in getattr(g,'geoms',[g]):
            f=lambda r:[((x-L0)/(L1-L0)*w,(A1-y)/(A1-A0)*h) for x,y in r.coords]
            if line: d.line(f(q.exterior),fill=v,width=line)
            else:
                d.polygon(f(q.exterior),fill=v,outline=v)
                for r in q.interiors: d.polygon(f(r),fill=0)
    return im
ids=np.asarray(raster([(g,i+1) for i,(c,n,g) in enumerate(S)],W,H)).copy()
allg=[(g,255) for c,n,g in S];mask=np.asarray(raster(allg,W*K,H*K).resize((W,H),Image.BOX),np.float32)/255
mask=nd.grey_closing(mask,3)
LO,LA=np.meshgrid(lon,lat);sm=nd.gaussian_filter(M,2.2);Z=el(LO.ravel(),LA.ravel(),sm).reshape(H,W);Z=np.maximum(Z,0)
RAIN=[(70.9,26.9,180),(73,28,280),(75.8,26.9,620),(77.2,28.6,760),(74.9,31.6,700),(72.6,23,800),(69.7,23.2,380),(71,21.6,620),(72.9,19.1,2400),(73.6,17.9,4000),(73.9,18.5,760),(75.3,19.9,700),(79.1,21.1,1100),(78.5,17.4,820),(77.6,14.7,540),(77.6,13,950),(74.9,12.9,3600),(76.3,10,3000),(78.1,9.9,850),(80.2,13.1,1350),(83.3,17.7,1080),(85.8,20.3,1450),(88.4,22.6,1750),(85.1,25.6,1080),(80.9,26.8,960),(77.4,23.3,1120),(81.6,21.3,1250),(85.3,23.3,1380),(91.7,26.1,1750),(91.7,25.3,4000),(93.6,27.1,3000),(94,24.8,1400),(91.3,23.8,2200),(77.2,31.1,1400),(74.8,34.1,700),(77.6,34.2,90),(92.7,11.7,3000),(78,30.3,2100),(88.4,27,2900),(73,33.5,900),(79,33,80),(72.8,11,1600)]
def rain(x,y):
    s=w=0
    for a,b,r in RAIN: k=1/((x-a)**2+(y-b)**2+.25)**1.6;s=s+k*r;w=w+k
    return s/w
R=rain(LO,LA);C=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)
def ramp(v,st):
    o=np.zeros(v.shape+(3,),np.float32)
    for c in range(3): o[...,c]=np.interp(v,[a for a,_ in st],[C(h)[c] for _,h in st])
    return o
rng=np.random.default_rng(4);n=sum(nd.zoom(rng.random((H//s+2,W//s+2)),s,order=1)[:H,:W]*k for s,k in((48,.5),(12,.3),(4,.2)))-.5
col=ramp(R*(1+n*.5),[(100,'#d9ad6e'),(350,'#ddb871'),(650,'#c3b75e'),(950,'#93ab48'),(1400,'#6a9a3e'),(2200,'#3f8238'),(4000,'#256b35')])
soil=np.clip(1-((LO-76.3)/4.6)**2-((LA-19.2)/4)**2,0,1)[...,None]*.38;col=col*(1-soil)+C('#8d6a44')*soil
plain=np.clip(1-abs(LA-(30.6-(LO-75)*.42))/2.6,0,1)*np.clip((LO-73.6)/1.5,0,1)*(Z<330)*(LO<89);gold=np.clip(n*2.4+.35,0,1)*plain;col=col*(1-gold[...,None]*.6)+C('#e6c23a')*gold[...,None]*.6
hi=ramp(Z,[(0,'#7f9a4d'),(1200,'#4c7a3c'),(2600,'#5d7a48'),(3600,'#a08a68'),(4700,'#b9aa94'),(5200,'#ffffff'),(6500,'#ffffff')]);dry=ramp(Z,[(0,'#b89567'),(3000,'#b48f66'),(4400,'#a98c6c'),(5300,'#e9e6e0'),(5900,'#ffffff')]);dk=np.clip((450-R)/300,0,1)[...,None];hi=hi*(1-dk)+dry*dk
k=np.clip((Z-700)/1500,0,1)[...,None];k=np.where(LA[...,None]<22,k*.55,k);col=col*(1-k)+hi*k
gx=nd.gaussian_filter(Z,.8);dy,dx=np.gradient(gx);sl=.0075;nx,ny,nz=-dx*sl,-dy*sl,1/np.sqrt(1+(dx*sl)**2+(dy*sl)**2);sh=(nx*-.62+ny*-.62+.62)*nz/.62;sh=np.clip(sh,.45,1.5)[...,None];col=col*(.35+.65*sh)
riv=Image.new('L',(W*2,H*2));d=ImageDraw.Draw(riv)
for g in (lambda q:q['geometries'] if 'geometries' in q else [f['geometry'] for f in q['features']] if 'features' in q else [q])(json.load(open(D+'rivers/package/map.geo.json'))):
    P=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    for q in P:
        r=q[0]
        if not any(L0<x<L1 and A0<y<A1 for x,y in r[:: max(1,len(r)//6)]): continue
        f=[((x-L0)/(L1-L0)*W*2,(A1-y)/(A1-A0)*H*2) for x,y in r];d.polygon(f,fill=255);d.line(f+f[:1],fill=255,width=3)
        for h in q[1:]: d.polygon([((x-L0)/(L1-L0)*W*2,(A1-y)/(A1-A0)*H*2) for x,y in h],fill=0)
rv=np.asarray(riv.resize((W,H),Image.BOX),np.float32)[...,None]/255*.9;col=col*(1-rv)+C('#3f9cc4')*rv
bd=np.asarray(raster(allg,W*2,H*2,3).resize((W,H),Image.BOX),np.float32)[...,None]/255*.55;col=col*(1-bd)+C('#fff3cf')*bd
i0=nd.distance_transform_edt(mask<.5,return_indices=True)[1];col=col[i0[0],i0[1]];far=nd.distance_transform_edt(mask<.5)>14;col[far]=C('#6f8f45');ids=np.where(ids==0,ids[nd.distance_transform_edt(ids==0,return_indices=True)[1][0],nd.distance_transform_edt(ids==0,return_indices=True)[1][1]],ids)
Image.fromarray(np.clip(col,0,255).astype(np.uint8)).save(O+'/india.webp',quality=86,method=6)
q=np.dstack([np.round(np.sqrt(np.clip(Z,0,8600)/8600)*255),ids,np.round(mask*255)]).astype(np.uint8);q[far]=0;Image.fromarray(q[::2,::2]).save(O+'/india-grid.png',optimize=True)
# ---- tehsils
key=lambda s:re.sub(r'[^a-z]','',s.lower())
ALIAS={'Andaman & Nicobar Islands':'an'}
pts=[]
for l in open(D+'postalcodes-india/package/data/IN.txt',encoding='utf8'):
    f=l.rstrip('\n').split('\t');nm=re.sub(r'\s+',' ',re.sub(r'\(.*?\)|\b(H\.?O|S\.?O|B\.?O|Tq|Taluk|Tehsil|Mandal|Tahsil|Block)\b\.?','',f[7],flags=re.I)).strip(' .-,')
    if len(key(nm))<3 or nm.upper() in('NA','NOT AVAILABLE','NULL') or re.search(r'\d',nm): continue
    pts.append((float(f[10]),float(f[9]),nm,f[3]+'|'+f[5]))
P0=np.array([p[:2] for p in pts]);GR=collections.defaultdict(list)
for j,p in enumerate(pts): GR[p[3]+'|'+key(p[2])].append(j)
new=[]
for k,a in GR.items():
    q=P0[a];md=np.median(q,0);dd=np.hypot((q[:,0]-md[0])*.92,q[:,1]-md[1])
    if (dd<.36).mean()<.6: continue
    w=a[int(np.argmin(dd))];nm=collections.Counter(pts[j][2] for j in a).most_common(1)[0][0];new.append((*P0[w],nm,len(a)))
P=np.array([p[:2] for p in new]);cnt=[p[3] for p in new];pts=new;tot=0;IDX=[]
E33=np.linspace(-.5,.5,33)
def patch(lo,la):
    k=9.4;x=lo+E33*k/(111.32*math.cos(math.radians(la)));y=la-E33*k/110.6;a,b=np.meshgrid(x,y);return el(a.ravel(),b.ravel()).reshape(33,33)
import shapely
for ci,(c,n,g) in enumerate(S):
    b=g.bounds;I=np.where((P[:,0]>=b[0])&(P[:,0]<=b[2])&(P[:,1]>=b[1])&(P[:,1]<=b[3]))[0];rows=[]
    for dn,dg in sorted(dist[n],key=lambda q:q[0]):
        J=I[shapely.contains_xy(dg,P[I,0],P[I,1])];G=collections.defaultdict(list)
        for j in J: G[key(pts[j][2])].append(j)
        keep=[];got=0;pn=re.sub(r' [Dd]istrict$','',dn)
        for k in sorted(G,key=lambda k:-max(cnt[j] for j in G[k])):
            w=max(G[k],key=lambda j:cnt[j]);n0=sum(cnt[j] for j in G[k])
            if n0<4 and not(len(J)<6 and n0>=2): continue
            if any(difflib.SequenceMatcher(None,q,k).ratio()>=.8 or (len(k)>4 and (q.startswith(k) or k.startswith(q))) for q in keep): continue
            keep.append(k);nm=pts[w][2];nm=nm if not (nm.isupper() or nm.islower()) else nm.title();rows.append([nm[0].upper()+nm[1:],pn,*P[w],n0]);got+=1
        if not got: r=dg.representative_point();rows.append([pn,pn,r.x,r.y,0])
    if c=='ld': rows=[[a,'Lakshadweep',x,y,1] for a,x,y in ISL]
    rows=[[a,{'Leh':'Leh','Port Blair':'South Andaman'}[a],*{'Leh':(77.58,34.165),'Port Blair':(92.735,11.65)}[a],e] if a in('Leh','Port Blair') else [a,b,x,y,e] for a,b,x,y,e in rows]
    seen=[];out=[];bl=bytearray()
    for r in sorted(rows,key=lambda r:-r[4]):
        if not any(c in "aeiouyAEIOUY" for c in r[0]): continue  # bare codes, not names
        if any(abs(q[2]-r[2])+abs(q[3]-r[3])<.02 or q[0]==r[0] for q in seen): continue
        seen.append(r);z=patch(r[2],r[3]);lo,hi=float(z.min()),float(z.max());lo=max(lo,-30);hi=max(hi,lo+1);bl+=np.clip(np.round((z-lo)/(hi-lo)*255),0,255).astype(np.uint8).tobytes()
        out.append([r[0],r[1],round(r[2],3),round(r[3],3),round(lo),round(hi),round(float(rain(r[2],r[3])))])
    assert len(out)
    json.dump(out,open(f'{O}/t/{c}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));open(f'{O}/t/{c}.bin','wb').write(bl)
    m=shapely.simplify(g,.03);big=[q for q in getattr(m,'geoms',[m]) if q.area>(.004 if c!='ld' else 0)] or sorted(getattr(m,'geoms',[m]),key=lambda q:-q.area)[:12];rp=(max(getattr(g,'geoms',[g]),key=lambda q:q.area)).representative_point();ce=max(getattr(g,'geoms',[g]),key=lambda q:q.area).centroid
    if not g.contains(ce): ce=rp
    IDX.append({'id':c,'name':n,'n':len(out),'at':[round(ce.x,2),round(ce.y,2)],'box':[round(v,2) for v in b],'line':[[round(v,2) for xy in q.exterior.coords for v in xy] for q in big]});tot+=len(out)
from shapely.ops import unary_union
u=unary_union([g.buffer(.012) for _,_,g in S]).simplify(.025);edge=[[round(v,2) for xy in q.exterior.coords for v in xy] for q in u.geoms if q.area>.0025]
json.dump({'box':[L0,L1,A0,A1],'states':IDX,'edge':edge},open(O+'/india.json','w'),separators=(',',':'));print('tehsils',tot,{q['id']:q['n'] for q in IDX})
# ---- the Earth
E=np.zeros((2048,2048),np.float32)
for x in range(8):
    for y in range(8): a=np.asarray(Image.open(f'{D}z3/{x}_{y}.png').convert('RGB'),np.float32);E[y*256:y*256+256,x*256:x*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
w,h=1536,768;la=90-(np.arange(h)+.5)/h*180;lc=np.clip(la,-85,85);r=np.radians(lc);yy=(1-np.log(np.tan(r)+1/np.cos(r))/np.pi)/2*2048;xx=(np.arange(w)+.5)/w*2048;yg,xg=np.meshgrid(yy,xx,indexing='ij');e=nd.map_coordinates(E,[yg-.5,xg-.5],order=1,mode='nearest');LL=np.repeat(la[:,None],w,1);n2=sum(nd.zoom(rng.random((h//s+2,w//s+2)),s,order=1)[:h,:w]*k for s,k in((64,.5),(16,.3),(6,.2)))-.5
dry=np.exp(-((abs(LL)-24)/9)**2);lo2=(np.arange(w)+.5)/w*360-180;dz=nd.gaussian_filter1d(((lo2>-18)&(lo2<74)|(lo2>114)&(lo2<146)).astype(np.float32),22);dry=dry*(.5+.5*dz[None,:]);land=ramp(np.clip(dry+n2*.45,0,1),[(0,'#3f7a35'),(.45,'#8a9a4c'),(.8,'#d5b06d'),(1,'#dfbd80')]);cold=np.clip((abs(LL)-52)/20+n2*.4+np.clip(e-3500,0,3000)/2500,0,1)[...,None];land=land*(1-cold)+C('#f2f6f7')*cold;m1=(e>0)|(LL<-72);sea=ramp(np.clip(e,-6000,0),[(-6000,'#0a2f5c'),(-2500,'#0f4478'),(-150,'#1f7fa6'),(0,'#4fb3b8')]);sea=np.where((LL>78)[...,None],C('#e8f1f5'),sea)
dy,dx=np.gradient(e);sh=np.clip(1+(-dx-dy)*.00028,.75,1.3)[...,None];I2=np.where(m1[...,None],land*sh,sea);Image.fromarray(np.clip(I2,0,255).astype(np.uint8)).save(O+'/earth.webp',quality=84,method=6)
