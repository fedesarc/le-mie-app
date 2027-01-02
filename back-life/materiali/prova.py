import sys,http.server,threading
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory='/home/claude/bl/web',**k)
    def log_message(s,*a):pass
def run(f,w=1200,h=800,touch=False):
    S=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=S.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture=/tmp/cam.mjpeg']);c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,permissions=['camera']);g=c.new_page();g.set_default_timeout(150000)
        g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:m.type in('error','warning') and 'GPU stall' not in m.text and print('CON',m.text[:900]))
        g.route('**/three@**',lambda r:r.fulfill(path='/tmp/three/package/build/three.min.js',content_type='text/javascript'));g.route('**fonts.g*/**',lambda r:r.abort())
        g.goto(f'http://127.0.0.1:{S.server_port}/index.html');g.wait_for_selector('#bbase',state='visible');f(g);b.close()
