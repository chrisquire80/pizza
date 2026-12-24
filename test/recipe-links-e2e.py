"""Optional browser regression: python test/recipe-links-e2e.py (Playwright + Chromium).
Synthetic local state only; no external origins or user records.
"""
import functools
import os
import http.server
import threading
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
LINK = '?r=2&st=pala&b=2&bw=795&h=78&sa=2.8&o=2&ta=8&tc=16&ac=21&pt=direct&pp=0&fl=custom&fp=70&fw=300&ym=lbf&fn=Farina%20A&f2n=Farina%20B&f2w=350&pl=42&pw=30&pn=0.63'
OLD_BLEND = '?r=1&st=napoletana&fl=custom&fp=70&fw=300&fn=Farina%20A&f2n=Farina%20B&f2w=350'
LEGACY = '?r=1&st=napoletana&fl=custom&fp=70&fw=300'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), args=['--no-sandbox'])
    errors = []
    def opened(seed=None):
        context = browser.new_context()
        context.route('**/*', lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
        context.add_init_script('''(() => {
          localStorage.setItem('pizza-seen-version','v1.7.8');
          Object.defineProperty(navigator, 'share', { configurable: true, value: data => { window.lastShare = data; return Promise.resolve(); }});
        })()''')
        if seed:
            context.add_init_script(f'''(() => {{ if (!localStorage.getItem('pizza-state-v1')) localStorage.setItem('pizza-state-v1', JSON.stringify({seed})); }})()''')
        page = context.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        return context, page

    def state(page):
        return page.evaluate("JSON.parse(localStorage.getItem('pizza-state-v1'))")

    def blend(page):
        r = state(page)['recipe']
        return [r[k] for k in ('flour1Name','flour1W','flour2Name','flour2W')]

    def pala(page):
        s = state(page)
        assert [s['style'],s['palaL'],s['palaW'],s['palaDensity'],s['recipe']['ballWeight']] == ['pala',42,30,.63,795], s
        assert blend(page) == ['Farina A',300,'Farina B',350]
        assert page.locator('body').get_by_text('Farina B', exact=False).count() > 0

    ctx, page = opened()
    page.goto(base + LINK)
    pala(page)
    page.locator('[data-action="share-recipe-link"]').click()
    data = page.evaluate('window.lastShare')
    assert '?' + urlparse(data['url']).query == LINK
    assert 'richiede Pizza Android 1.7.19 o Web 1.7.8' in data['text'] and 'Farina B W350' in data['text']
    page.evaluate('navigator.serviceWorker.ready')
    page.wait_for_function('!!navigator.serviceWorker.controller')
    cached = page.evaluate("async () => (await (await caches.open('pizza-shell-v1.7.8')).keys()).map(x=>x.url)")
    assert any('pizza-math.js?v=1.7.8' in asset for asset in cached), cached
    ctx.set_offline(True)
    page.goto(base)
    pala(page)
    ctx.close()
    print('PASS fresh import, actual share, versioned SW cache, offline reopen')

    seed = '{"style":"napoletana","palaL":29,"palaW":19,"palaDensity":0.4,"recipe":{"flour1Name":"Vecchia","flour1W":220,"flour2Name":"Vecchia2","flour2W":220,"flour1Pct":80},"doneSteps":{"mix":true},"bakeAt":"2099-01-01T20:30"}'
    ctx, page = opened(seed)
    page.goto(base + LINK); pala(page)
    assert state(page)['doneSteps'] == {}
    page.goto(base + OLD_BLEND)
    assert blend(page) == ['Farina A',300,'Farina B',350]
    page.goto(base + LEGACY)
    assert blend(page) == ['Tipo 00',300,'Tipo 1',260]
    assert 'vecchio link' in page.locator('#toastPill').inner_text()
    before = state(page)
    page.goto(base + LINK.replace('&pn=0.63',''))
    assert state(page) == before
    assert 'non caricata' in page.locator('#toastPill').inner_text()
    ctx.close()
    print('PASS existing recipe, v1 snapshot/default warning, invalid v2 no mutation')

    ctx, page = opened(seed)
    page.goto(base)
    before = state(page)
    ctx.add_init_script('''(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function(k,v) { if (k === 'pizza-state-v1' && JSON.parse(v).style === 'pala') throw new Error('forced'); return set.call(this,k,v); }; })()''')
    page.goto(base + LINK)
    assert state(page) == before
    assert 'salvataggio non riuscito' in page.locator('#toastPill').inner_text()
    ctx.close()
    assert not errors, errors
    print('PASS persistence failure leaves old recipe, no console errors')
    browser.close()
server.shutdown()
