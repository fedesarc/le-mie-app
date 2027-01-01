#!/usr/bin/env python3
"""Genera le versioni installabili (PWA + progetto desktop Electron) delle app HTML.

Rilancialo ogni volta che aggiorni uno dei file HTML originali:
    python3 prepara.py

Per ogni app crea/aggiorna:
    <app>/web/       PWA installabile da browser (Windows, macOS, Linux, Android, iOS, ChromeOS)
    <app>/desktop/   progetto Electron che produce .dmg (macOS), .exe (Windows), .AppImage (Linux)
Le icone in <app>/web/icons/ non vengono toccate: puoi sostituirle con le tue (stessi nomi e misure).
"""
import hashlib
import html
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# cartella sul Mac con gli HTML originali e la cartella ia; se non c'è, usa la cartella superiore
SRC = Path.home() / "Documents/FS APP"
if not SRC.exists():
    SRC = ROOT.parent

APPS = [
    {
        "dir": "botte-in-prima-pagina",
        "src": "Botte in Prima Pagina.html",
        "name": "Botte in Prima Pagina",
        "short": "Botte!",
        "pkg": "botte-in-prima-pagina",
        "web_id": "/le-mie-app/botte/",
        "app_id": "app.botte.primapagina",
        "theme": "#ffd400",
        "bg": "#ffd400",
        "categories": ["games", "entertainment"],
        "mac_category": "public.app-category.action-games",
        "linux_category": "Game",
        "mic": "Il gioco usa il microfono solo se lo attivi tu.",
        "cam": "La fotocamera serve per creare un lottatore da una foto.",
        "size": [1280, 800],
        # solo web app: niente versione desktop
        "desktop": False,
    },
    {
        "dir": "presa-diretta",
        "src": "Presa diretta.html",
        "name": "Presa diretta",
        # cartella dei dati dell'app desktop: resta quella del vecchio nome, così non si perde niente
        "data_dir": "Presa diretta 2",
        # nomi usati in passato: i loro collegamenti su Windows vengono tolti all'installazione
        "old_names": ["Presa diretta 2", "presa-diretta", "Presa Diretta"],
        "short": "Presa diretta",
        "pkg": "presa-diretta",
        "app_id": "app.presadiretta.recorder",
        "theme": "#2a343a",
        "bg": "#2a343a",
        "categories": ["music", "productivity", "utilities"],
        "mac_category": "public.app-category.music",
        "linux_category": "AudioVideo",
        "mic": "Presa diretta registra l'audio dagli ingressi che scegli.",
        "cam": "Presa diretta registra il video dalle fotocamere che scegli.",
        "size": [1440, 900],
        # cartella con le IA gratuite (modelli e motori), da tenere accanto all'HTML originale
        "extra": ["ia"],
        # motore audio nativo nell'app desktop: tutti gli ingressi delle schede audio (il browser ne passa 2)
        "native_audio": True,
        # l'app per computer si apre a tutto schermo (si esce con il tasto verde sul Mac o F11 su Windows)
        "fullscreen": True,
        # la pagina dell'app per computer si aggiorna da sola da GitHub Pages (aggiorna.js); il motore nativo con l'installer
        "auto_update": {"sito": "https://fedesarc.github.io/le-mie-app/presa-diretta/", "releases": "https://github.com/fedesarc/le-mie-app/releases/latest"},
        # Mac: due installer separati (Apple Silicon e Intel); Windows: solo x64 (la libreria audio non c'è per arm64)
        "mac_arch": ["arm64", "x64"],
        "win_arch": ["x64"],
    },
]

# file del motore audio nativo (restano nella cartella desktop/, prepara.py non li tocca)
NATIVE_FILES = ["audio-nativo.js", "motore-audio.js", "preload.js"]

HEAD_SNIPPET = """
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="{short}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<script>
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {{
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {{}}));
}}
</script>
"""

SW = """// Service worker generato da prepara.py - versione {version}
const CACHE = '{pkg}-{version}';
const CORE = ['./', 'index.html', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
// librerie esterne da tenere anche offline
const CDN = ['https://cdn.jsdelivr.net/npm/peerjs'];

self.addEventListener('install', e => {{
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', e => {{
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('{pkg}-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
}});
self.addEventListener('fetch', e => {{
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') {{
    // rete prima (per avere gli aggiornamenti), cache se offline
    e.respondWith(fetch(req).then(r => {{
      const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return r;
    }}).catch(() => caches.match('index.html')));
    return;
  }}
  const sameOrigin = url.origin === location.origin;
  if (!sameOrigin && !CDN.some(p => req.url.startsWith(p))) return;
  if (url.pathname.includes('/modelli-grandi/')) return; // li conserva l'app (IndexedDB), non due volte
  e.respondWith(caches.match(req).then(hit => {{
    const net = fetch(req).then(r => {{
      if (r.ok || r.type === 'opaque') {{ const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }}
      return r;
    }}).catch(() => hit);
    return hit || net;
  }}));
}});
"""

MAIN_JS = """// Processo principale Electron generato da prepara.py
const {{ app, BrowserWindow, session, shell, desktopCapturer }} = require('electron');
const path = require('path');

const ALLOWED = new Set(['media', 'midi', 'midiSysex', 'fullscreen', 'pointerLock',
  'clipboard-sanitized-write', 'display-capture', 'speaker-selection', 'window-management',
  // salvare i progetti nella cartella scelta (showDirectoryPicker): senza questo la scelta falliva
  'fileSystem']);

{userdata}{native_req}{upd_req}if (!app.requestSingleInstanceLock()) app.quit();

let win;
function createWindow() {{
  win = new BrowserWindow({{
    width: {w}, height: {h}, minWidth: 800, minHeight: 500,{fullscreen}
    title: {title},
    backgroundColor: '{bg}',
    icon: path.join(__dirname, 'app', 'icons', {win_icon}),
    autoHideMenuBar: true,
    webPreferences: {{ contextIsolation: true, sandbox: true, backgroundThrottling: false{preload} }},
  }});
{native_attach}{load}
  // i link esterni si aprono nel browser di sistema
  win.webContents.setWindowOpenHandler(({{ url }}) => {{
    if (/^https?:/.test(url)) shell.openExternal(url);
    return {{ action: 'deny' }};
  }});
  win.webContents.on('will-navigate', (e, url) => {{
    if (/^https?:/.test(url)) {{ e.preventDefault(); shell.openExternal(url); }}
  }});
}}

app.on('second-instance', () => {{ if (win) {{ if (win.isMinimized()) win.restore(); win.focus(); }} }});

app.whenReady().then(() => {{
  const s = session.defaultSession;
  s.setPermissionRequestHandler((_wc, perm, cb) => cb(ALLOWED.has(perm)));
  s.setPermissionCheckHandler((_wc, perm) => ALLOWED.has(perm));
  // condivisione schermo (getDisplayMedia)
  s.setDisplayMediaRequestHandler((_req, cb) => {{
    desktopCapturer.getSources({{ types: ['screen', 'window'] }})
      .then(src => cb(src.length ? {{ video: src[0], audio: process.platform === 'win32' ? 'loopback' : undefined }} : {{}}))
      .catch(() => cb({{}}));
  }}, {{ useSystemPicker: true }});
{native_setup}  createWindow();
  app.on('activate', () => {{ if (BrowserWindow.getAllWindows().length === 0) createWindow(); }});
}});

app.on('window-all-closed', () => {{ if (process.platform !== 'darwin') app.quit(); }});
"""


def description(src_html: str) -> str:
    m = re.search(r'<meta name="claude:search" content="([^"]*)"', src_html)
    return html.unescape(m.group(1)) if m else ""


def inject(src_html: str, cfg: dict) -> str:
    # niente marcatori interni a Claude nella versione distribuita
    out = re.sub(r'<meta name="claude:search"[^>]*>\n?', "", src_html, count=1)
    i = out.find("<head>")
    if i < 0:
        raise SystemExit(f"{cfg['src']}: tag <head> non trovato")
    i += len("<head>")
    # dopo <meta charset> se c'e' subito
    m = re.match(r'\s*<meta charset="[^"]*">', out[i:])
    if m:
        i += m.end()
    return out[:i] + HEAD_SNIPPET.format(short=html.escape(cfg["short"])) + out[i:]


def build(cfg: dict) -> None:
    src = (SRC / cfg["src"]).read_text(encoding="utf-8")
    base = ROOT / cfg["dir"]
    web, icons = base / "web", base / "web" / "icons"
    if not (icons / "icon-512.png").exists():
        raise SystemExit(f"Mancano le icone in {icons}")
    desc = description(src)
    page = inject(src, cfg)
    pkg_ver = None
    if cfg.get("desktop") is not False and (base / "desktop" / "package.json").exists():
        pkg_ver = json.loads((base / "desktop" / "package.json").read_text()).get("version")
    if pkg_ver:
        # numero di versione mostrato in piccolo nell'app
        page = page.replace('<link rel="manifest"', f'<meta name="app-version" content="{pkg_ver}">\n<link rel="manifest"', 1)
    version = hashlib.sha256(page.encode()).hexdigest()[:10]

    (web / "index.html").write_text(page, encoding="utf-8")
    for extra in cfg.get("extra", []):
        src_dir, dst_dir = SRC / extra, web / extra
        if src_dir.exists():
            if dst_dir.exists():
                shutil.rmtree(dst_dir)
            shutil.copytree(src_dir, dst_dir)
        elif not dst_dir.exists():
            print(f"Attenzione: manca la cartella {src_dir} (le IA gratuite non saranno incluse)")
    manifest = {
        "name": cfg["name"],
        "short_name": cfg["short"],
        "description": desc,
        # si calcola dalla radice del dominio, non dalla cartella: deve essere diverso per ogni app
        "id": cfg.get("web_id", "./"),
        "start_url": "./",
        "scope": "./",
        "display": "standalone",
        "display_override": ["window-controls-overlay", "standalone"],
        "orientation": "any",
        "lang": "it",
        "dir": "ltr",
        "theme_color": cfg["theme"],
        "background_color": cfg["bg"],
        "categories": cfg["categories"],
        "icons": [
            {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
            {"src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        ],
    }
    (web / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (web / "sw.js").write_text(SW.format(pkg=cfg["pkg"], version=version), encoding="utf-8")
    if cfg.get("auto_update") and pkg_ver:
        # versione.json: l'app per computer lo legge da GitHub Pages e scarica solo i file cambiati.
        # "nativo" = impronta del motore nativo: se cambia, la pagina nuova vuole il nuovo installer.
        h = hashlib.sha256()
        for n in ["preload.js", "audio-nativo.js", "motore-audio.js", "finestra.js"]:
            f = base / "desktop" / n
            h.update(n.encode() + b"\0" + (f.read_bytes() if f.exists() else b""))
        h.update(b"main\0" + MAIN_JS.encode())  # anche i permessi del processo principale richiedono il nuovo installer
        files = {}
        for f in sorted(web.rglob("*")):
            rel = f.relative_to(web).as_posix()
            # modelli-grandi/ si scarica solo quando serve, non con gli aggiornamenti
            if f.is_file() and not rel.startswith("modelli-grandi/") and rel not in ("sw.js", "manifest.webmanifest", "versione.json"):
                files[rel] = [hashlib.sha256(f.read_bytes()).hexdigest(), f.stat().st_size]
        (web / "versione.json").write_text(json.dumps({"versione": pkg_ver, "nativo": h.hexdigest()[:16], "file": files}, ensure_ascii=False), encoding="utf-8")

    # ---- desktop (Electron) ----
    if cfg.get("desktop") is False:
        print(f"ok  {cfg['name']:<24} web/  (solo web app)")
        return
    desk = base / "desktop"
    app_dir = desk / "app"
    if app_dir.exists():
        shutil.rmtree(app_dir)
    shutil.copytree(web, app_dir, ignore=shutil.ignore_patterns("sw.js", "manifest.webmanifest", "modelli-grandi"))
    (desk / "build").mkdir(parents=True, exist_ok=True)
    # icona dell'app per computer: con gli angoli tondi e trasparenti se c'è icon-desktop.png (le icone della web app restano piene)
    shutil.copy(icons / ("icon-desktop.png" if (icons / "icon-desktop.png").exists() else "icon-1024.png"), desk / "build" / "icon.png")
    # Windows: collegamento sul desktop con il nome giusto; toglie quelli vecchi con altri nomi
    # Windows non distingue maiuscole e minuscole: un nome vecchio uguale al nome attuale ("Presa Diretta" = "Presa diretta")
    # cancellerebbe il collegamento del menu Start appena creato, che l'installer usa per "Avvia" alla fine.
    old = [n for n in cfg.get("old_names", []) if n.lower() != cfg["name"].lower()]
    # nomi da togliere: quelli vecchi e le copie fatte a mano ("… - Collegamento", "… - Shortcut", "… (2)")
    gone = []
    for n in [cfg["name"]] + old:
        gone += [f"{n} - Collegamento", f"{n} - collegamento", f"{n} - Shortcut", f"{n} (2)", f"{n} - Collegamento (2)"]
    gone = old + gone
    (desk / "build" / "installer.nsh").write_text(
        "!macro customInstall\n"
        + "".join(f'  Delete "$DESKTOP\\{n}.lnk"\n  Delete "$SMPROGRAMS\\{n}.lnk"\n' for n in gone)
        + f'  Delete "$DESKTOP\\{cfg["name"]}*Collegamento*.lnk"\n  Delete "$DESKTOP\\{cfg["name"]}*Shortcut*.lnk"\n'
        + f'  Delete "$DESKTOP\\{cfg["name"]}.lnk"\n'
        + f'  CreateShortCut "$DESKTOP\\{cfg["name"]}.lnk" "$INSTDIR\\${{PRODUCT_FILENAME}}.exe"\n'
        + "!macroend\n", encoding="utf-8")
    userdata = (f"app.setPath('userData', path.join(app.getPath('appData'), {json.dumps(cfg['data_dir'])}));\n" if cfg.get("data_dir") else "")
    nat = cfg.get("native_audio")
    au = cfg.get("auto_update")
    (desk / "main.js").write_text(MAIN_JS.format(userdata=userdata, win_icon=json.dumps("icon-desktop.png" if (icons / "icon-desktop.png").exists() else "icon-512.png"),
        native_req="// motore audio nativo: tutti gli ingressi delle schede audio\nconst audio = require('./audio-nativo');\n\n" if nat else "",
        preload=", preload: path.join(__dirname, 'preload.js')" if nat else "",
        fullscreen=" fullscreen: true," if cfg.get("fullscreen") else "",
        upd_req=(f"// aggiornamento automatico e discreto della pagina\nconst upd = require('./aggiorna').create({{ sito: {json.dumps(au['sito'])}, bundled: path.join(__dirname, 'app'), releases: {json.dumps(au['releases'])} }});\n\n" if au else ""),
        load=(("  require('./finestra').attach(win);\n" if cfg.get("fullscreen") else "") + "  upd.load(win);\n  upd.attach(win);\n" if au else "  win.loadFile(path.join(__dirname, 'app', 'index.html'));\n"),
        native_attach="  audio.attach(win);\n" if nat else "",
        native_setup="  audio.setup(() => win);\n" if nat else "",
        w=cfg["size"][0], h=cfg["size"][1], title=json.dumps(cfg["name"]), bg=cfg["bg"]), encoding="utf-8")

    pkg_path = desk / "package.json"
    old = json.loads(pkg_path.read_text()) if pkg_path.exists() else {}
    pkg = {
        "name": cfg["pkg"],
        "productName": cfg["name"],
        "version": old.get("version", "1.0.0"),
        "description": desc[:200],
        "author": cfg["name"],
        "license": "UNLICENSED",
        "private": True,
        "main": "main.js",
        "scripts": {
            "start": "electron .",
            "dist": "electron-builder",
            "dist:mac": "electron-builder --mac",
            "dist:win": "electron-builder --win",
            "dist:linux": "electron-builder --linux",
        },
        "devDependencies": old.get("devDependencies", {"electron": "latest", "electron-builder": "latest"}),
        **({"dependencies": {"audify": "^1.10.1"}} if nat else {}),
        "build": {
            "appId": cfg["app_id"],
            "productName": cfg["name"],
            "artifactName": cfg["pkg"] + "-${version}-${os}-${arch}.${ext}",
            "directories": {"output": "dist", "buildResources": "build"},
            **({"asarUnpack": ["node_modules/audify/**"]} if nat else {}),
            "files": ["main.js", "app/**/*"] + (NATIVE_FILES if nat else []) + (["aggiorna.js"] if au else []) + (["finestra.js"] if au and cfg.get("fullscreen") else []),
            "mac": {
                "category": cfg["mac_category"],
                "target": [{"target": "dmg", "arch": cfg.get("mac_arch", ["universal"])}],
                "extendInfo": {
                    "NSMicrophoneUsageDescription": cfg["mic"],
                    "NSCameraUsageDescription": cfg["cam"],
                },
            },
            "win": {"target": [{"target": "nsis", "arch": cfg.get("win_arch", ["x64", "arm64"])}, {"target": "portable", "arch": ["x64"]}]},
            # installer e versione portatile con nomi diversi (prima avevano lo stesso nome e la portatile sostituiva l'installer)
            "portable": {"artifactName": cfg["pkg"] + "-${version}-win-${arch}-portatile.${ext}"},
            "nsis": {"artifactName": cfg["pkg"] + "-${version}-win-${arch}-installer.${ext}", "oneClick": False, "allowToChangeInstallationDirectory": True, "shortcutName": cfg["name"],
                     "createDesktopShortcut": "always", "createStartMenuShortcut": True, "include": "build/installer.nsh"},
            "linux": {"target": [{"target": "AppImage", "arch": ["x64", "arm64"]}], "category": cfg["linux_category"]},
        },
    }
    pkg_path.write_text(json.dumps(pkg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"ok  {cfg['name']:<24} web/ + desktop/  (versione cache {version})")


if __name__ == "__main__":
    for c in APPS:
        build(c)
