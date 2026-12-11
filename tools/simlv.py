import json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--no-proxy-server"])
    pg=b.new_page();pg.goto("http://localhost:8765/index.html");pg.wait_for_function("window.__nu&&window.__nu.CH()");pg.wait_for_timeout(500)
    for lv in [1,6,10]:
      for t in [["Kael","Veyra","Azhara","Rinael"],["Kael","Veyra","Azhara","Toran"],["Kael","Azhara","Rinael","Mira"]]:
        r=pg.evaluate(f"(async()=>{{const S=__nu.SAVE;for(const n of {json.dumps(t)})S.lv[n]={{lv:{lv},exp:0}};const r=await __nu.simulate({json.dumps(t)},40,__nu.CH().missions[4].waves);return [r.win,r.avgRounds]}})()")
        print(lv,t,r)
    b.close()
