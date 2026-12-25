# -*- coding: utf-8 -*-
"""Finestra di SimDash su Windows e icona nell'area di notifica (vicino all'orologio).
All'avvio la finestra resta nascosta: si apre con un clic sull'icona di SimDash."""
import os
import queue
import subprocess
import sys
import threading
import time

import qr

IS_WIN = sys.platform.startswith("win")
COL = dict(bg="#0b0d10", card="#14171d", line="#252b35", text="#e9edf2", dim="#8a93a1",
           green="#2fd36b", red="#ff4d4d", yellow="#ffc928", blue="#3d8bff")


# ---------------------------------------------------------------------------
# Icona nell'area di notifica (solo Windows, con ctypes)
# ---------------------------------------------------------------------------
class TrayIcon:
    WM_USER_TRAY = 0x0400 + 20
    ID_OPEN, ID_BROWSER, ID_FOLDER, ID_QUIT = 1001, 1002, 1003, 1004

    def __init__(self, ico_path, tip, events):
        self.ico_path, self.tip, self.events = ico_path, tip, events
        self.hwnd = None
        self.ready = threading.Event()
        threading.Thread(target=self._run, daemon=True).start()
        self.ready.wait(5)

    def _run(self):
        import ctypes
        from ctypes import wintypes
        u32, s32, k32 = ctypes.windll.user32, ctypes.windll.shell32, ctypes.windll.kernel32
        LRESULT = ctypes.c_ssize_t
        WNDPROC = ctypes.WINFUNCTYPE(LRESULT, wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM)

        class WNDCLASSEXW(ctypes.Structure):
            _fields_ = [("cbSize", wintypes.UINT), ("style", wintypes.UINT), ("lpfnWndProc", WNDPROC),
                        ("cbClsExtra", ctypes.c_int), ("cbWndExtra", ctypes.c_int), ("hInstance", wintypes.HINSTANCE),
                        ("hIcon", wintypes.HICON), ("hCursor", wintypes.HANDLE), ("hbrBackground", wintypes.HBRUSH),
                        ("lpszMenuName", wintypes.LPCWSTR), ("lpszClassName", wintypes.LPCWSTR), ("hIconSm", wintypes.HICON)]

        class GUID(ctypes.Structure):
            _fields_ = [("a", ctypes.c_uint32), ("b", ctypes.c_uint16), ("c", ctypes.c_uint16), ("d", ctypes.c_ubyte * 8)]

        class NOTIFYICONDATAW(ctypes.Structure):
            _fields_ = [("cbSize", wintypes.DWORD), ("hWnd", wintypes.HWND), ("uID", wintypes.UINT),
                        ("uFlags", wintypes.UINT), ("uCallbackMessage", wintypes.UINT), ("hIcon", wintypes.HICON),
                        ("szTip", ctypes.c_wchar * 128), ("dwState", wintypes.DWORD), ("dwStateMask", wintypes.DWORD),
                        ("szInfo", ctypes.c_wchar * 256), ("uVersion", wintypes.UINT), ("szInfoTitle", ctypes.c_wchar * 64),
                        ("dwInfoFlags", wintypes.DWORD), ("guidItem", GUID), ("hBalloonIcon", wintypes.HICON)]

        u32.DefWindowProcW.argtypes = [wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM]
        u32.DefWindowProcW.restype = LRESULT
        u32.CreateWindowExW.argtypes = [wintypes.DWORD, wintypes.LPCWSTR, wintypes.LPCWSTR, wintypes.DWORD,
                                        ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, wintypes.HWND,
                                        wintypes.HMENU, wintypes.HINSTANCE, wintypes.LPVOID]
        u32.CreateWindowExW.restype = wintypes.HWND
        u32.LoadImageW.argtypes = [wintypes.HINSTANCE, wintypes.LPCWSTR, wintypes.UINT, ctypes.c_int, ctypes.c_int, wintypes.UINT]
        u32.LoadImageW.restype = wintypes.HANDLE
        u32.RegisterClassExW.argtypes = [ctypes.POINTER(WNDCLASSEXW)]
        u32.RegisterWindowMessageW.argtypes = [wintypes.LPCWSTR]
        u32.TrackPopupMenu.argtypes = [wintypes.HMENU, wintypes.UINT, ctypes.c_int, ctypes.c_int, ctypes.c_int, wintypes.HWND, wintypes.LPVOID]
        u32.AppendMenuW.argtypes = [wintypes.HMENU, wintypes.UINT, ctypes.c_size_t, wintypes.LPCWSTR]
        u32.CreatePopupMenu.restype = wintypes.HMENU
        u32.DestroyMenu.argtypes = [wintypes.HMENU]
        u32.SetForegroundWindow.argtypes = [wintypes.HWND]
        u32.PostMessageW.argtypes = [wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM]
        s32.Shell_NotifyIconW.argtypes = [wintypes.DWORD, ctypes.POINTER(NOTIFYICONDATAW)]
        k32.GetModuleHandleW.restype = wintypes.HMODULE

        hinst = k32.GetModuleHandleW(None)
        # icona: piccola (16 px) per la barra, grande per i messaggi
        small = u32.GetSystemMetrics(49) or 16   # SM_CXSMICON
        large = u32.GetSystemMetrics(11) or 32   # SM_CXICON
        hicon = u32.LoadImageW(None, self.ico_path, 1, small, small, 0x10)  # IMAGE_ICON, LR_LOADFROMFILE
        self.hicon_big = u32.LoadImageW(None, self.ico_path, 1, large, large, 0x10) or hicon
        self.hicon = hicon
        taskbar_created = u32.RegisterWindowMessageW("TaskbarCreated")
        nid = NOTIFYICONDATAW()
        nid.cbSize = ctypes.sizeof(NOTIFYICONDATAW)
        nid.uID = 1
        nid.uFlags = 0x1 | 0x2 | 0x4  # NIF_MESSAGE | NIF_ICON | NIF_TIP
        nid.uCallbackMessage = self.WM_USER_TRAY
        nid.hIcon = hicon
        nid.szTip = self.tip[:127]
        self.nid = nid
        self._s32 = s32

        def menu(hwnd):
            m = u32.CreatePopupMenu()
            u32.AppendMenuW(m, 0, self.ID_OPEN, "Apri SimDash")
            u32.AppendMenuW(m, 0, self.ID_BROWSER, "Apri la pagina nel browser del PC")
            u32.AppendMenuW(m, 0, self.ID_FOLDER, "Apri la cartella delle registrazioni")
            u32.AppendMenuW(m, 0x800, 0, None)  # separatore
            u32.AppendMenuW(m, 0, self.ID_QUIT, "Esci da SimDash")
            pt = wintypes.POINT()
            u32.GetCursorPos(ctypes.byref(pt))
            u32.SetForegroundWindow(hwnd)
            cmd = u32.TrackPopupMenu(m, 0x0100 | 0x0080 | 0x0008 | 0x0020, pt.x, pt.y, 0, hwnd, None)
            u32.PostMessageW(hwnd, 0, 0, 0)  # WM_NULL: il menu si chiude bene cliccando altrove
            u32.DestroyMenu(m)
            return cmd

        def wndproc(hwnd, msg, wp, lp):
            if msg == self.WM_USER_TRAY:
                ev = lp & 0xFFFF
                if ev in (0x0202, 0x0203):        # clic o doppio clic sinistro
                    self.events.put("open")
                elif ev == 0x0205:                # clic destro
                    cmd = menu(hwnd)
                    self.events.put({self.ID_OPEN: "open", self.ID_BROWSER: "browser",
                                     self.ID_FOLDER: "folder", self.ID_QUIT: "quit"}.get(cmd, ""))
                return 0
            if msg == taskbar_created:            # Esplora risorse riavviato: rimetti l'icona
                s32.Shell_NotifyIconW(0, ctypes.byref(nid))
                return 0
            if msg == 0x0010:                     # WM_CLOSE
                u32.DestroyWindow(hwnd)
                return 0
            if msg == 0x0002:                     # WM_DESTROY
                s32.Shell_NotifyIconW(2, ctypes.byref(nid))  # NIM_DELETE
                u32.PostQuitMessage(0)
                return 0
            return u32.DefWindowProcW(hwnd, msg, wp, lp)

        self._wndproc = WNDPROC(wndproc)  # va tenuto in vita
        wc = WNDCLASSEXW()
        wc.cbSize = ctypes.sizeof(WNDCLASSEXW)
        wc.lpfnWndProc = self._wndproc
        wc.hInstance = hinst
        wc.lpszClassName = "SimDashTray"
        u32.RegisterClassExW(ctypes.byref(wc))
        self.hwnd = u32.CreateWindowExW(0, "SimDashTray", "SimDash", 0, 0, 0, 0, 0, None, None, hinst, None)
        nid.hWnd = self.hwnd
        s32.Shell_NotifyIconW(0, ctypes.byref(nid))  # NIM_ADD
        self._u32 = u32
        self.ready.set()
        msg = wintypes.MSG()
        while u32.GetMessageW(ctypes.byref(msg), None, 0, 0) > 0:
            u32.TranslateMessage(ctypes.byref(msg))
            u32.DispatchMessageW(ctypes.byref(msg))

    def notify(self, title, text):
        """Fumetto di Windows vicino all'orologio."""
        if not self.hwnd:
            return
        import ctypes
        n = self.nid
        n.uFlags = 0x10  # NIF_INFO
        n.szInfo, n.szInfoTitle = text[:255], title[:63]
        n.dwInfoFlags = 0x4 | 0x20  # NIIF_USER | NIIF_LARGE_ICON: usa l'icona di SimDash
        n.hBalloonIcon = self.hicon_big
        self._s32.Shell_NotifyIconW(1, ctypes.byref(n))  # NIM_MODIFY
        n.uFlags = 0x1 | 0x2 | 0x4

    def set_tip(self, tip):
        if not self.hwnd or tip == self.tip:
            return
        import ctypes
        self.tip = tip
        self.nid.uFlags = 0x4
        self.nid.szTip = tip[:127]
        self._s32.Shell_NotifyIconW(1, ctypes.byref(self.nid))
        self.nid.uFlags = 0x1 | 0x2 | 0x4

    def close(self):
        if self.hwnd:
            self._u32.PostMessageW(self.hwnd, 0x0010, 0, 0)


# ---------------------------------------------------------------------------
# Finestra (tkinter)
# ---------------------------------------------------------------------------
class Window:
    def __init__(self, app):
        """app: dizionario con funzioni e dati forniti da simdash.py"""
        import tkinter as tk
        self.tk = tk
        self.app = app
        self.events = queue.Queue()
        if IS_WIN:
            try:
                import ctypes
                ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("SimDash.Cruscotto")
                ctypes.windll.shcore.SetProcessDpiAwareness(1)
            except Exception:
                pass
        self.root = root = tk.Tk()
        root.title("SimDash")
        root.configure(bg=COL["bg"])
        root.resizable(False, False)
        ico = os.path.join(app["base"], "simdash.ico")
        win_icon = False
        if IS_WIN and os.path.exists(ico):
            try:
                # stessa icona del collegamento (simdash.ico ha anche le versioni piccole per la barra)
                root.iconbitmap(ico)
                root.iconbitmap(default=ico)
                win_icon = True
            except Exception:
                pass
        try:
            self.logo = tk.PhotoImage(file=os.path.join(app["base"], "web", "icon-192.png")).subsample(3 if root.winfo_fpixels("1i") < 120 else 2)
            if not win_icon:
                root.iconphoto(True, tk.PhotoImage(file=os.path.join(app["base"], "web", "icon-192.png")))
        except Exception:
            self.logo = None
        self.font = "Segoe UI" if IS_WIN else "DejaVu Sans"
        self.k = max(1.0, root.winfo_fpixels("1i") / 96.0)  # schermi ad alta risoluzione
        self._build()
        root.protocol("WM_DELETE_WINDOW", self.hide)  # la X nasconde, non chiude
        self.tray = None
        if IS_WIN:
            try:
                self.tray = TrayIcon(ico, "SimDash", self.events)
            except Exception as e:
                print("Icona vicino all'orologio non disponibile:", e)
        app["show_hook"] = lambda: self.events.put("open")
        app["request_quit"] = lambda: self.events.put("quit")
        if self.tray and "--aggiornato" in sys.argv:
            self.root.after(1500, lambda: self.tray.notify(
                "SimDash aggiornato", "C'è la versione nuova. I tablet e telefoni collegati si ricaricano da soli."))
        if self.tray and not app.get("show_at_start"):
            root.withdraw()
            if "--aggiornato" in sys.argv:
                self.root.after(1500, lambda: self.tray.notify(
                    "SimDash aggiornato", "C'è la versione nuova. I tablet e telefoni collegati si ricaricano da soli."))
            else:
                self.root.after(1500, lambda: self.tray.notify(
                    "SimDash è attivo", "Apri sull'iPad: " + self.app["urls"]()[0] + "\nClic sull'icona per il codice QR."))
        self._center()
        self.root.after(300, self._tick)

    # ---------- interfaccia ----------
    def _lbl(self, parent, text="", size=10, color="text", bold=False, **kw):
        return self.tk.Label(parent, text=text, bg=kw.pop("bg", parent["bg"]), fg=COL[color],
                             font=(self.font, size, "bold" if bold else "normal"), **kw)

    def _btn(self, parent, text, cmd, primary=False):
        b = self.tk.Label(parent, text=text, bg=COL["blue"] if primary else "#1c2129", fg="#ffffff",
                          font=(self.font, 10, "bold"), padx=14, pady=8, cursor="hand2")
        b.bind("<Button-1>", lambda e: cmd())
        hover = "#5a9dff" if primary else "#262c36"
        b.bind("<Enter>", lambda e: b.configure(bg=hover))
        b.bind("<Leave>", lambda e: b.configure(bg=COL["blue"] if primary else "#1c2129"))
        return b

    def _card(self, parent):
        f = self.tk.Frame(parent, bg=COL["card"], highlightthickness=1, highlightbackground=COL["line"], padx=16, pady=14)
        return f

    def _build(self):
        tk, r = self.tk, self.root
        outer = tk.Frame(r, bg=COL["bg"], padx=20, pady=18)
        outer.pack()
        head = tk.Frame(outer, bg=COL["bg"])
        head.pack(fill="x")
        if self.logo:
            tk.Label(head, image=self.logo, bg=COL["bg"]).pack(side="left", padx=(0, 12))
        t = tk.Frame(head, bg=COL["bg"])
        t.pack(side="left", fill="x", expand=True)
        self._lbl(t, "SimDash", 20, bold=True).pack(anchor="w")
        st = tk.Frame(t, bg=COL["bg"])
        st.pack(anchor="w", pady=(2, 0))
        self.dot = tk.Canvas(st, width=12, height=12, bg=COL["bg"], highlightthickness=0)
        self.dot_id = self.dot.create_oval(1, 1, 11, 11, fill=COL["red"], outline="")
        self.dot.pack(side="left", padx=(0, 6))
        self.status = self._lbl(st, "In attesa di un gioco…", 10, "dim")
        self.status.pack(side="left")

        card = self._card(outer)
        card.pack(fill="x", pady=(16, 10))
        self._lbl(card, "COLLEGA TABLET E TELEFONO", 9, "dim", bold=True).pack(anchor="w")
        row = tk.Frame(card, bg=COL["card"])
        row.pack(fill="x", pady=(10, 0))
        self.qs = int(172 * self.k)
        self.qr = tk.Canvas(row, width=self.qs, height=self.qs, bg="#ffffff", highlightthickness=0)
        self.qr.pack(side="left")
        info = tk.Frame(row, bg=COL["card"], padx=16)
        info.pack(side="left", fill="both", expand=True)
        self._lbl(info, "Inquadra il codice con la fotocamera\noppure scrivi nel browser:", 10, "dim", justify="left").pack(anchor="w")
        self.url = self._lbl(info, "", 15, bold=True)
        self.url.pack(anchor="w", pady=(6, 2))
        self.alt = self._lbl(info, "", 9, "dim", justify="left")
        self.alt.configure(wraplength=300)
        self.alt.pack(anchor="w")
        self._lbl(info, "Stessa rete WiFi del PC.", 9, "dim").pack(anchor="w", pady=(8, 0))
        b = tk.Frame(info, bg=COL["card"])
        b.pack(anchor="w", pady=(10, 0))
        self._btn(b, "Copia indirizzo", self.copy_url).pack(side="left")

        stats = tk.Frame(outer, bg=COL["bg"])
        stats.pack(fill="x", pady=(0, 10))
        self.s_dev = self._stat(stats, "DISPOSITIVI COLLEGATI", "0")
        self.s_game = self._stat(stats, "GIOCO", "—")
        self.s_rec = self._stat(stats, "REGISTRAZIONE", "spenta")
        self.s_conn = self._lbl(outer, "", 9, "dim", justify="left")
        self.s_conn.configure(wraplength=620)
        self.s_conn.pack(anchor="w", pady=(0, 8))

        gm = tk.Frame(outer, bg=COL["card"], highlightthickness=1, highlightbackground=COL["line"], padx=12, pady=8)
        gm.pack(fill="x", pady=(0, 10))
        self._lbl(gm, "SIMULATORI SU QUESTO PC", 8, "dim", bold=True).pack(anchor="w")
        self.s_inst = self._lbl(gm, "Cerco…", 10, justify="left")
        self.s_inst.configure(wraplength=560)
        self.s_inst.pack(anchor="w")
        gb = tk.Frame(gm, bg=COL["card"])
        gb.pack(anchor="w", pady=(6, 0))
        self._btn(gb, "Assegna i tasti mancanti", lambda: self.events.put("assign")).pack(side="left", padx=(0, 8))
        self._btn(gb, "Prepara i comandi per Claude", lambda: self.events.put("collect")).pack(side="left")
        self.s_coll = self._lbl(gm, "", 9, "dim", justify="left")
        self.s_coll.configure(wraplength=560)
        self.s_coll.pack(anchor="w", pady=(4, 0))
        self._inst_t = 0

        up = tk.Frame(outer, bg=COL["card"], highlightthickness=1, highlightbackground=COL["line"], padx=12, pady=8)
        up.pack(fill="x", pady=(0, 10))
        upl = tk.Frame(up, bg=COL["card"])
        upl.pack(side="left", fill="x", expand=True)
        self._lbl(upl, "VERSIONE E AGGIORNAMENTI", 8, "dim", bold=True).pack(anchor="w")
        self.s_upd = self._lbl(upl, "", 10, justify="left")
        self.s_upd.configure(wraplength=420)
        self.s_upd.pack(anchor="w")
        self._btn(up, "Aggiorna ora", lambda: self.events.put("update")).pack(side="right")

        if self.app.get("autostart_get"):
            ast = tk.Frame(outer, bg=COL["bg"])
            ast.pack(fill="x", pady=(0, 10))
            self.v_auto = tk.BooleanVar(value=bool(self.app["autostart_get"]()))
            tk.Checkbutton(ast, text="Avvia SimDash all'avvio di Windows (parte nascosto, vicino all'orologio)",
                           variable=self.v_auto, command=lambda: self.events.put("autostart"),
                           bg=COL["bg"], fg=COL["text"], selectcolor="#1c2129", activebackground=COL["bg"],
                           activeforeground=COL["text"], font=(self.font, 10), bd=0, highlightthickness=0,
                           cursor="hand2").pack(anchor="w")

        acts = tk.Frame(outer, bg=COL["bg"])
        acts.pack(fill="x")
        self._btn(acts, "Apri nel browser", lambda: self.events.put("browser")).pack(side="left")
        self._btn(acts, "Registrazioni", lambda: self.events.put("folder")).pack(side="left", padx=8)
        self._btn(acts, "Esci da SimDash", lambda: self.events.put("quit")).pack(side="right")
        self._btn(acts, "Nascondi", self.hide, primary=True).pack(side="right", padx=8)
        note = "Chiudendo la finestra SimDash resta attivo: lo trovi vicino all'orologio." if IS_WIN else ""
        self._lbl(outer, note, 9, "dim").pack(anchor="w", pady=(12, 0))
        self._draw_qr()

    def _stat(self, parent, title, value):
        f = self.tk.Frame(parent, bg=COL["card"], highlightthickness=1, highlightbackground=COL["line"], padx=12, pady=8)
        f.pack(side="left", fill="x", expand=True, padx=(0, 8))
        self._lbl(f, title, 8, "dim", bold=True).pack(anchor="w")
        v = self._lbl(f, value, 12, bold=True)
        v.pack(anchor="w")
        return v

    def _draw_qr(self):
        urls = self.app["urls"]()
        self.url.configure(text=urls[0])
        plain = [u for u in urls if u.startswith("http://")]
        if urls[0].startswith("https://"):
            self.alt.configure(text="La prima volta il dispositivo avvisa che la connessione non è privata: "
                                    "scegli Avanzate › Procedi (è il tuo PC). Serve a tenere lo schermo acceso."
                                    + ("\nSenza avviso: " + plain[0] if plain else ""))
        else:
            self.alt.configure(text=("Se non funziona: " + "  ".join(urls[1:3])) if len(urls) > 1 else "")
        self.qr.delete("all")
        try:
            m = qr.encode(urls[0])
        except Exception:
            return
        n = len(m) + 8
        cell = self.qs / n
        for y, row in enumerate(m):
            for x, v in enumerate(row):
                if v:
                    x0, y0 = (x + 4) * cell, (y + 4) * cell
                    self.qr.create_rectangle(x0, y0, x0 + cell, y0 + cell, fill="#000000", outline="#000000")

    def _center(self):
        r = self.root
        r.update_idletasks()
        w, h = r.winfo_reqwidth(), r.winfo_reqheight()
        r.geometry("+%d+%d" % ((r.winfo_screenwidth() - w) // 2, (r.winfo_screenheight() - h) // 3))

    # ---------- azioni ----------
    def show(self):
        r = self.root
        self._draw_qr()
        r.deiconify()
        r.lift()
        r.attributes("-topmost", True)
        r.after(200, lambda: r.attributes("-topmost", False))
        r.focus_force()

    def hide(self):
        if self.tray:
            self.root.withdraw()
        else:
            self.root.iconify()

    def copy_url(self):
        self.root.clipboard_clear()
        self.root.clipboard_append(self.app["urls"]()[0])
        self.url.configure(fg=COL["green"])
        self.root.after(800, lambda: self.url.configure(fg=COL["text"]))

    def quit(self):
        if self.tray:
            self.tray.close()
        try:
            self.app["on_quit"]()
        finally:
            self.root.destroy()
            os._exit(0)

    def _tick(self):
        while True:
            try:
                ev = self.events.get_nowait()
            except queue.Empty:
                break
            if ev == "open":
                self.show()
            elif ev == "browser":
                import webbrowser
                webbrowser.open("http://localhost:%d/collega.html" % self.app["port"])
            elif ev == "folder":
                d = self.app["log_dir"]
                os.makedirs(d, exist_ok=True)
                if IS_WIN:
                    os.startfile(d)
                else:
                    subprocess.Popen(["xdg-open", d])
            elif ev == "autostart":
                on = bool(self.v_auto.get())
                threading.Thread(target=lambda: self.app["autostart_set"](on), daemon=True).start()
            elif ev == "update":
                if self.app.get("update_now"):
                    self.app["update_now"]()
                    self.s_upd.configure(text="Controllo in corso…")
            elif ev == "assign":
                self.s_coll.configure(text="Assegno i tasti mancanti…")
                threading.Thread(target=self._assign, daemon=True).start()
            elif ev == "collect":
                self.s_coll.configure(text="Raccolgo i file dei comandi…")
                threading.Thread(target=self._collect, daemon=True).start()
            elif isinstance(ev, tuple) and ev[0] == "collected":
                self.s_coll.configure(text=ev[1])
            elif ev == "quit":
                self.quit()
                return
        if time.time() - self._inst_t > 30 and self.app.get("installed"):
            self._inst_t = time.time()
            threading.Thread(target=self._installed, daemon=True).start()
        if self.app.get("update_info"):
            u = self.app["update_info"]()
            if u.get("temp"):
                t = "Attenzione: SimDash è avviato da dentro lo zip. Estrai lo zip (tasto destro › Estrai tutto) e lancia INSTALLA.bat."
            else:
                t = "%s · %s%s\nCartella: %s" % (u.get("versione"), u.get("stato") or "aggiornamento automatico attivo",
                                                 (" (" + u["quando"] + ")") if u.get("quando") else "", u.get("cartella"))
            if self.s_upd.cget("text") != t:
                self.s_upd.configure(text=t, fg=COL["red"] if u.get("temp") or "non riuscito" in t else COL["text"])
        s = self.app["state"]()
        on = bool(s.get("connected"))
        self.dot.itemconfigure(self.dot_id, fill=COL["green"] if on else COL["red"])
        txt = (s.get("game") or "") + (" · " + s["car"] if s.get("car") else "") if on else (s.get("hint") or "In attesa di un gioco…")
        self.status.configure(text=txt[:70])
        self.s_dev.configure(text=str(s.get("clients", 0)))
        try:
            ci = self.app["conn_info"]() if "conn_info" in self.app else []
        except Exception:
            ci = []
        ct = ("Ultimi dispositivi: " + " · ".join(ci)) if ci else "Nessun dispositivo ha ancora provato a collegarsi a questo PC."
        if self.s_conn.cget("text") != ct:
            self.s_conn.configure(text=ct, fg=COL["red"] if ci and "rifiuta" in ci[0] else COL["dim"])
        self.s_game.configure(text=(s.get("game") or "—")[:22] if on else "—")
        self.s_rec.configure(text="attiva" if s.get("logging") else "spenta", fg=COL["red"] if s.get("logging") else COL["text"])
        if self.tray:
            n = s.get("clients", 0)
            self.tray.set_tip("SimDash · " + (s.get("game") if on else "in attesa") + " · %d dispositiv%s" % (n, "o" if n == 1 else "i"))
        self.root.after(500, self._tick)

    def _installed(self):
        try:
            gs = self.app["installed"]()
        except Exception as e:
            gs, err = [], str(e)
        if not gs:
            txt = "Non ho trovato simulatori installati."
        else:
            ok = [g["name"] for g in gs if g["comandi"]]
            no = [g["name"] for g in gs if not g["comandi"]]
            txt = ""
            if ok:
                txt += "Tasti letti dal gioco: " + ", ".join(ok) + "."
            if no:
                txt += ("\n" if txt else "") + "Tasti predefiniti: " + ", ".join(no) + \
                       ". Con \"Prepara i comandi per Claude\" mandi i loro file a Claude per insegnare a SimDash a leggerli."
        self.root.after(0, lambda: self.s_inst.configure(text=txt))

    def _assign(self):
        try:
            r = self.app["assign_keys"]()
            names = {g["id"]: g["name"] for g in (self.app["installed"]() or [])}
            parts = ["%s: %s" % (names.get(g["game"], g["game"]), g["msg"]) for g in r.get("giochi", [])]
            msg = " · ".join(parts) or "Nessun gioco da sistemare."
        except Exception as e:
            msg = "Non riuscito: %s" % e
        self.events.put(("collected", msg))

    def _collect(self):
        try:
            path, n = self.app["collect"]()
            msg = "Fatto: %d file in %s. Allegalo nella chat con Claude." % (n, os.path.basename(path))
            if IS_WIN:
                subprocess.Popen(["explorer", "/select,", path])
        except Exception as e:
            msg = "Non riuscito: %s" % e
        self.events.put(("collected", msg))

    def run(self):
        self.root.mainloop()
