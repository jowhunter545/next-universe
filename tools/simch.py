import json,sys
from playwright.sync_api import sync_playwright
teams=json.loads(sys.argv[1]);n=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--no-proxy-server"])
    pg=b.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8765/index.html");pg.wait_for_function("window.__nu&&window.__nu.CH()",timeout=15000)
    for t in teams:
        row=[]
        for mi in range(5):
            r=pg.evaluate(f"(async()=>{{const w=__nu.CH().missions[{mi}].waves;const r=await __nu.simulate({json.dumps(t)},{n},w);return [r.win,r.avgRounds,r.deaths]}})()")
            row.append("%d:%3.0f%% %4.1fr %.1fd"%(mi+1,r[0]*100,r[1],r[2]))
        print(','.join(x[:4] for x in t),' | '.join(row))
    print(errs[:3]);b.close()
