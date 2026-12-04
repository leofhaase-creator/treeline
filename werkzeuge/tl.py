"""Gemeinsame Helfer für Browsertests (Playwright + Chrome mit SwiftShader)."""
import json, subprocess, time
from playwright.sync_api import sync_playwright

URL = 'http://localhost:8000/index.html?server=http://localhost:8787'
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
PG = ['psql', '-X', '-q', '-At', '-h', '/tmp', '-p', '5433', '-U', 'postgres']


def sql(q):
    return subprocess.run(PG + ['-c', q], capture_output=True, text=True).stdout.strip()


def server_save(code):
    r = sql("select spielstand::text||'|'||version||'|'||geaendert_ms from treeline_spieler where code='%s'" % code)
    if not r:
        return None
    s, v, t = r.rsplit('|', 2)
    return {'s': json.loads(s), 'v': int(v), 't': int(t)}


def until(page, expr, timeout=240, step=0.5):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            if page.evaluate('()=>{try{return !!(%s)}catch(e){return false}}' % expr):
                return time.time() - t0
        except Exception:
            pass
        time.sleep(step)
    raise TimeoutError('Zeitüberschreitung: ' + expr)


def new_page(pw_browser, init_storage=None, viewport=(1180, 820)):
    ctx = pw_browser.new_context(viewport={'width': viewport[0], 'height': viewport[1]}, device_scale_factor=1)
    if init_storage:
        ctx.add_init_script("""(()=>{if(sessionStorage.getItem('__init'))return;sessionStorage.setItem('__init','1');
          const d=%s;for(const k in d)localStorage.setItem(k,d[k])})()""" % json.dumps(init_storage))
    page = ctx.new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.on('console', lambda m: page.errors.append('console.' + m.type + ': ' + m.text) if m.type == 'error' else None)
    return ctx, page
