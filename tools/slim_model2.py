import json,struct,io,base64,sys,os
from PIL import Image
# usage: slim2.py src.glb name tex_px anim1,anim2,...
src,name,tpx,keep=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4].split(',')
out_dir='/home/claude/next-universe/models'
f=open(src,'rb').read();cl=struct.unpack('<I',f[12:16])[0];J=json.loads(f[20:20+cl]);b0=20+cl+8
def view(i):
    bv=J['bufferViews'][i];o=b0+bv.get('byteOffset',0);return f[o:o+bv['byteLength']]
m=J['materials'][0];bc=m['pbrMetallicRoughness']['baseColorTexture']['index'];img=J['textures'][bc]['source']
I=Image.open(io.BytesIO(view(J['images'][img]['bufferView']))).convert('RGB').resize((tpx,tpx),Image.LANCZOS);I.save(f'{out_dir}/{name}_tex.jpg','JPEG',quality=86)
for mm in J['materials']:
    mm.pop('normalTexture',None);mm.pop('occlusionTexture',None);mm.pop('emissiveTexture',None);mm['pbrMetallicRoughness']={'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1}
J['textures']=[{'sampler':0,'source':0}];J['samplers']=J.get('samplers') or [{}]
drop=set(im['bufferView'] for im in J['images']);J['images']=[{'uri':f'{name}_tex.jpg','mimeType':'image/jpeg'}]
# keep only wanted animations; drop accessors they alone used
J['animations']=[a for a in J.get('animations',[]) if a['name'] in keep]
used=set()
def mark(x):
    if isinstance(x,dict):
        for k,v in x.items():
            if k in ('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0','indices','inverseBindMatrices','input','output') and isinstance(v,int): used.add(v)
            else: mark(v)
    elif isinstance(x,list):
        for v in x: mark(v)
for k in ('meshes','skins','animations'): mark(J.get(k,[]))
for me in J['meshes']:
    for pr in me['primitives']:
        for k in list(pr['attributes']):
            if k not in ('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0'): pr['attributes'].pop(k)
        used.update(pr['attributes'].values())
amap={};nacc=[]
for i,a in enumerate(J['accessors']):
    if i in used: amap[i]=len(nacc);nacc.append(a)
def remap(x):
    if isinstance(x,dict):
        for k,v in list(x.items()):
            if k in ('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0','indices','inverseBindMatrices','input','output') and isinstance(v,int): x[k]=amap[v]
            else: remap(v)
    elif isinstance(x,list):
        for v in x: remap(v)
for k in ('meshes','skins','animations'): remap(J.get(k,[]))
J['accessors']=nacc
usedbv=set(a['bufferView'] for a in nacc if 'bufferView' in a)
out=bytearray();idx={};nb=[]
for i,bv in enumerate(J['bufferViews']):
    if i in drop or i not in usedbv: continue
    d=view(i)
    while len(out)%4: out+=b'\0'
    b=dict(bv);b['byteOffset']=len(out);b['byteLength']=len(d);out+=d;idx[i]=len(nb);nb.append(b)
for a in J['accessors']:
    if 'bufferView' in a:a['bufferView']=idx[a['bufferView']]
J['bufferViews']=nb;J['buffers']=[{'byteLength':len(out),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bytes(out)).decode()}]
json.dump(J,open(f'{out_dir}/{name}.gltf','w'),separators=(',',':'))
print(name,round(os.path.getsize(f'{out_dir}/{name}.gltf')/1e6,2),'MB tex',round(os.path.getsize(f'{out_dir}/{name}_tex.jpg')/1e3),'KB',[a['name'] for a in J['animations']])
