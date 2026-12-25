"""Certificato https creato da SimDash, solo con la libreria standard di Python.

Serve perché i browser permettono di tenere lo schermo acceso (Wake Lock) solo
sulle pagine sicure (https). Il certificato è "autofirmato": la prima volta il
telefono avvisa che la connessione non è privata, si conferma una volta e basta.
Ogni PC crea la sua chiave, che resta nella cartella di SimDash.
"""
import base64
import datetime
import hashlib
import ipaddress
import os
import secrets

# ---------------------------- RSA ----------------------------
_SMALL = [p for p in range(3, 2000) if all(p % d for d in range(2, int(p ** 0.5) + 1))]


def _probable_prime(n, rounds=40):
    for p in _SMALL:
        if n % p == 0:
            return n == p
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2
        s += 1
    for _ in range(rounds):
        a = secrets.randbelow(n - 3) + 2
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = pow(x, 2, n)
            if x == n - 1:
                break
        else:
            return False
    return True


def _prime(bits):
    while True:
        n = secrets.randbits(bits) | (1 << (bits - 1)) | (1 << (bits - 2)) | 1
        if _probable_prime(n):
            return n


def rsa_key(bits=2048, e=65537):
    while True:
        p, q = _prime(bits // 2), _prime(bits // 2)
        if p == q:
            continue
        phi = (p - 1) * (q - 1)
        try:
            d = pow(e, -1, phi)
        except ValueError:
            continue
        return {"n": p * q, "e": e, "d": d, "p": p, "q": q}


# ---------------------------- DER ----------------------------
def _len(n):
    if n < 128:
        return bytes([n])
    b = n.to_bytes((n.bit_length() + 7) // 8, "big")
    return bytes([0x80 | len(b)]) + b


def _tlv(tag, body):
    return bytes([tag]) + _len(len(body)) + body


def _int(v):
    b = v.to_bytes(max(1, (v.bit_length() + 8) // 8), "big")
    return _tlv(0x02, b)


def _seq(*items):
    return _tlv(0x30, b"".join(items))


def _oid(dotted):
    parts = [int(x) for x in dotted.split(".")]
    out = bytes([40 * parts[0] + parts[1]])
    for p in parts[2:]:
        enc = [p & 0x7F]
        p >>= 7
        while p:
            enc.append(0x80 | (p & 0x7F))
            p >>= 7
        out += bytes(reversed(enc))
    return _tlv(0x06, out)


def _utf8(s):
    return _tlv(0x0C, s.encode("utf-8"))


def _time(dt):
    if dt.year < 2050:
        return _tlv(0x17, dt.strftime("%y%m%d%H%M%SZ").encode())
    return _tlv(0x18, dt.strftime("%Y%m%d%H%M%SZ").encode())


def _bitstr(b):
    return _tlv(0x03, b"\x00" + b)


def _octet(b):
    return _tlv(0x04, b)


def _ctx(n, body, constructed=True):
    return _tlv((0xA0 if constructed else 0x80) | n, body)


SHA256_RSA = _seq(_oid("1.2.840.113549.1.1.11"), b"\x05\x00")


def make_cert(key, ips, cn="SimDash"):
    name = _seq(_tlv(0x31, _seq(_oid("2.5.4.3"), _utf8(cn))),
                _tlv(0x31, _seq(_oid("2.5.4.10"), _utf8("SimDash"))))
    now = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0)
    validity = _seq(_time(now - datetime.timedelta(days=1)), _time(now + datetime.timedelta(days=800)))
    pub = _seq(_seq(_oid("1.2.840.113549.1.1.1"), b"\x05\x00"),
               _bitstr(_seq(_int(key["n"]), _int(key["e"]))))
    san = b"".join([_tlv(0x82, b"localhost")] +
                   [_tlv(0x87, ipaddress.ip_address(ip).packed) for ip in ips])
    exts = _ctx(3, _seq(
        _seq(_oid("2.5.29.17"), _octet(_seq(san))),
        _seq(_oid("2.5.29.19"), _octet(_seq())),                       # non è una CA
        _seq(_oid("2.5.29.37"), _octet(_seq(_oid("1.3.6.1.5.5.7.3.1")))),  # server web
    ))
    tbs = _seq(_ctx(0, _int(2)), _int(secrets.randbits(63) | 1), SHA256_RSA, name, validity, name, pub, exts)
    # firma PKCS#1 v1.5 con SHA-256
    digest_info = _seq(_seq(_oid("2.16.840.1.101.3.4.2.1"), b"\x05\x00"), _octet(hashlib.sha256(tbs).digest()))
    k = (key["n"].bit_length() + 7) // 8
    em = b"\x00\x01" + b"\xff" * (k - 3 - len(digest_info)) + b"\x00" + digest_info
    sig = pow(int.from_bytes(em, "big"), key["d"], key["n"]).to_bytes(k, "big")
    return _seq(tbs, SHA256_RSA, _bitstr(sig))


def key_der(key):
    p, q, d = key["p"], key["q"], key["d"]
    return _seq(_int(0), _int(key["n"]), _int(key["e"]), _int(d), _int(p), _int(q),
                _int(d % (p - 1)), _int(d % (q - 1)), _int(pow(q, -1, p)))


def _pem(label, der):
    b = base64.b64encode(der).decode()
    return "-----BEGIN %s-----\n%s\n-----END %s-----\n" % (
        label, "\n".join(b[i:i + 64] for i in range(0, len(b), 64)), label)


def ensure(folder, ips):
    """Crea cert.pem e key.pem, e li tiene uguali il più a lungo possibile: il tablet ha accettato
    QUEL certificato, uno nuovo gli farebbe rifiutare il collegamento (senza dirlo) finché non
    riaccetti l'avviso. Si rifà solo se manca, sta per scadere o c'è un indirizzo nuovo del PC
    (e allora tiene anche tutti i vecchi indirizzi)."""
    cert, keyf, tag = (os.path.join(folder, n) for n in ("simdash-cert.pem", "simdash-key.pem", "simdash-cert.ip"))
    ips = [ip for ip in ips if not ip.startswith("169.254.")]   # schede senza rete: vanno e vengono
    try:
        with open(tag, encoding="utf-8") as fh:
            old = set(x for x in fh.read().strip().split(",") if x)
    except OSError:
        old = set()
    import time
    ok = os.path.isfile(cert) and os.path.isfile(keyf) and time.time() - os.path.getmtime(cert) < 700 * 86400
    if ok and set(ips) <= old:
        return cert, keyf
    allips = sorted(old | set(ips)) if ok else sorted(set(ips))
    k = None
    if os.path.isfile(keyf):
        k = _load_key(keyf)
    if not k:
        k = rsa_key()
        with open(keyf, "w", encoding="ascii") as fh:
            fh.write(_pem("RSA PRIVATE KEY", key_der(k)))
    with open(cert, "w", encoding="ascii") as fh:
        fh.write(_pem("CERTIFICATE", make_cert(k, allips)))
    with open(tag, "w", encoding="utf-8") as fh:
        fh.write(",".join(allips))
    print("Certificato https nuovo per", ", ".join(allips))
    return cert, keyf


def _load_key(path):
    """Rilegge la chiave salvata (per non rigenerarla quando cambia l'indirizzo del PC)."""
    try:
        with open(path, encoding="ascii") as fh:
            b = base64.b64decode("".join(l for l in fh.read().splitlines() if not l.startswith("-----")))
        vals, i = [], 0
        assert b[0] == 0x30
        i = 1
        n = b[i]
        i += 1 + (n & 0x7F if n & 0x80 else 0)
        while i < len(b):
            assert b[i] == 0x02
            i += 1
            ln = b[i]
            i += 1
            if ln & 0x80:
                c = ln & 0x7F
                ln = int.from_bytes(b[i:i + c], "big")
                i += c
            vals.append(int.from_bytes(b[i:i + ln], "big"))
            i += ln
        _, n_, e, d, p, q = vals[:6]
        return {"n": n_, "e": e, "d": d, "p": p, "q": q}
    except Exception:
        return None
