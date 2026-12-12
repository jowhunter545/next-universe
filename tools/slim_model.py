import json,struct,io,base64,sys
from PIL import Image
src,name=sys.argv[1],sys.argv[2]
f=open(src,'rb').read();cl=struct.unpack('<I',f[12:16])[0];J=json.loads(f[20:20+cl]);b0=20+cl+8
def view(i):
    bv=J['bufferViews'][i];o=b0+bv.get('byteOffset',0);return f[o:o+bv['byteLength']]
m=J['materials'][0];bc=m['pbrMetallicRoughness']['baseColorTexture']['index'];img=J['textures'][bc]['source']
I=Image.open(io.BytesIO(view(J['images'][img]['bufferView']))).convert('RGB').resize((2048,2048),Image.LANCZOS);I.save(f'/home/claude/game/models/{name}_tex.jpg','JPEG',quality=88)
m.pop('normalTexture',None);m['pbrMetallicRoughness']={'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':1}
J['textures']=[{'sampler':0,'source':0}];drop=set(im['bufferView'] for im in J['images']);J['images']=[{'uri':f'{name}_tex.jpg','mimeType':'image/jpeg'}]
out=bytearray();idx={};nb=[]
for i,bv in enumerate(J['bufferViews']):
    if i in drop: continue
    d=view(i)
    while len(out)%4: out+=b'\0'
    b=dict(bv);b['byteOffset']=len(out);b['byteLength']=len(d);out+=d;idx[i]=len(nb);nb.append(b)
for a in J['accessors']:
    if 'bufferView' in a:a['bufferView']=idx[a['bufferView']]
J['bufferViews']=nb;J['buffers']=[{'byteLength':len(out),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bytes(out)).decode()}]
json.dump(J,open(f'/home/claude/game/models/{name}.gltf','w'),separators=(',',':'))
import os;print(name,os.path.getsize(f'/home/claude/game/models/{name}.gltf')/1e6,[a['name'] for a in J.get('animations',[])])
