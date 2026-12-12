import json,os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--no-proxy-server","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    pg=b.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8765/bake.html");pg.wait_for_function("window.OUT",timeout=120000)
    O=pg.evaluate("window.OUT");print(errs);b.close()
os.makedirs('/home/claude/game/data/anims',exist_ok=True)
for k,v in O.items():
    for t in v['tracks']: t['values']=[round(x,4) for x in t['values']]
    fn=f'/home/claude/game/data/anims/kael_{k}.json';json.dump(v,open(fn,'w'),separators=(',',':'));print(k,v['duration'],len(v['tracks']),os.path.getsize(fn))
