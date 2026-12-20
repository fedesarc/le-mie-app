# -*- coding: utf-8 -*-
"""Generatore di codici QR minimo (modalità byte, correzione M, versioni 1-10).
Solo libreria standard: serve per mostrare l'indirizzo da inquadrare."""

# (codewords di correzione per blocco, [(numero blocchi, codewords dati per blocco), ...])
_TABLE = {
    1: (10, [(1, 16)]), 2: (16, [(1, 28)]), 3: (26, [(1, 44)]), 4: (18, [(2, 32)]),
    5: (24, [(2, 43)]), 6: (16, [(4, 27)]), 7: (18, [(4, 31)]), 8: (22, [(2, 38), (2, 39)]),
    9: (22, [(3, 36), (2, 37)]), 10: (26, [(4, 43), (1, 44)]),
}
_ALIGN = {1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38],
          8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]}

# --- aritmetica GF(256) per Reed-Solomon ---
_EXP, _LOG = [0] * 512, [0] * 256
_x = 1
for _i in range(255):
    _EXP[_i] = _x
    _LOG[_x] = _i
    _x <<= 1
    if _x & 0x100:
        _x ^= 0x11D
for _i in range(255, 512):
    _EXP[_i] = _EXP[_i - 255]


def _gmul(a, b):
    return 0 if a == 0 or b == 0 else _EXP[_LOG[a] + _LOG[b]]


def _rs_ec(data, n):
    gen = [1]
    for i in range(n):
        gen = [a ^ b for a, b in zip(gen + [0], [0] + [_gmul(g, _EXP[i]) for g in gen])]
    res = list(data) + [0] * n
    for i in range(len(data)):
        c = res[i]
        if c:
            for j, g in enumerate(gen):
                res[i + j] ^= _gmul(g, c)
    return res[len(data):]


def _bch(value, poly, bits):
    v = value << bits
    plen = poly.bit_length()
    while v.bit_length() >= plen:
        v ^= poly << (v.bit_length() - plen)
    return (value << bits) | v


def encode(text):
    """Restituisce la matrice del QR come lista di liste di bool (True = nero)."""
    data = text.encode("utf-8")
    for ver in range(1, 11):
        ec, groups = _TABLE[ver]
        cap = sum(c * d for c, d in groups)
        cbits = 8 if ver < 10 else 16
        if 4 + cbits + 8 * len(data) <= cap * 8:
            break
    else:
        raise ValueError("testo troppo lungo per il QR")
    # flusso di bit
    bits = [0, 1, 0, 0] + [int(b) for b in format(len(data), "0%db" % cbits)]
    for byte in data:
        bits += [int(b) for b in format(byte, "08b")]
    bits += [0] * min(4, cap * 8 - len(bits))
    bits += [0] * (-len(bits) % 8)
    words = [int("".join(map(str, bits[i:i + 8])), 2) for i in range(0, len(bits), 8)]
    pad = [0xEC, 0x11]
    while len(words) < cap:
        words.append(pad[(len(words) - len(bits) // 8) % 2])
    # blocchi e correzione
    blocks, pos = [], 0
    for count, size in groups:
        for _ in range(count):
            blocks.append(words[pos:pos + size])
            pos += size
    ecs = [_rs_ec(b, ec) for b in blocks]
    final = []
    for i in range(max(len(b) for b in blocks)):
        final += [b[i] for b in blocks if i < len(b)]
    for i in range(ec):
        final += [e[i] for e in ecs]
    return _place(ver, final)


def _place(ver, codewords):
    size = 17 + 4 * ver
    m = [[None] * size for _ in range(size)]

    def finder(r, c):
        for dr in range(-1, 8):
            for dc in range(-1, 8):
                rr, cc = r + dr, c + dc
                if 0 <= rr < size and 0 <= cc < size:
                    on = (0 <= dr <= 6 and dc in (0, 6)) or (0 <= dc <= 6 and dr in (0, 6)) or (2 <= dr <= 4 and 2 <= dc <= 4)
                    m[rr][cc] = on
    finder(0, 0)
    finder(0, size - 7)
    finder(size - 7, 0)
    for i in range(8, size - 8):
        m[6][i] = m[i][6] = i % 2 == 0
    al = _ALIGN[ver]
    last = len(al) - 1
    for i, r in enumerate(al):
        for j, c in enumerate(al):
            if (i, j) in ((0, 0), (0, last), (last, 0)):  # angoli occupati dai riquadri grandi
                continue
            for dr in range(-2, 3):
                for dc in range(-2, 3):
                    m[r + dr][c + dc] = max(abs(dr), abs(dc)) != 1
    m[size - 8][8] = True  # modulo scuro fisso
    # aree riservate: formato e versione
    reserved = set()
    for i in range(9):
        reserved.add((8, i))
        reserved.add((i, 8))
    for i in range(8):
        reserved.add((8, size - 1 - i))
        reserved.add((size - 1 - i, 8))
    if ver >= 7:
        for i in range(6):
            for j in range(3):
                reserved.add((i, size - 11 + j))
                reserved.add((size - 11 + j, i))
    func = [[m[r][c] is not None or (r, c) in reserved for c in range(size)] for r in range(size)]
    # dati a zig-zag
    bits = []
    for w in codewords:
        bits += [(w >> (7 - i)) & 1 for i in range(8)]
    idx, up, col = 0, True, size - 1
    while col > 0:
        if col == 6:
            col -= 1
        for k in range(size):
            r = size - 1 - k if up else k
            for c in (col, col - 1):
                if not func[r][c]:
                    m[r][c] = bool(bits[idx]) if idx < len(bits) else False
                    idx += 1
        up = not up
        col -= 2
    best, best_score = None, None
    for mask in range(8):
        t = _apply(m, func, mask, size, ver)
        s = _penalty(t, size)
        if best_score is None or s < best_score:
            best, best_score = t, s
    return best


_MASKS = [lambda r, c: (r + c) % 2 == 0, lambda r, c: r % 2 == 0, lambda r, c: c % 3 == 0,
          lambda r, c: (r + c) % 3 == 0, lambda r, c: (r // 2 + c // 3) % 2 == 0,
          lambda r, c: (r * c) % 2 + (r * c) % 3 == 0, lambda r, c: ((r * c) % 2 + (r * c) % 3) % 2 == 0,
          lambda r, c: ((r + c) % 2 + (r * c) % 3) % 2 == 0]


def _apply(m, func, mask, size, ver):
    t = [row[:] for row in m]
    f = _MASKS[mask]
    for r in range(size):
        for c in range(size):
            if not func[r][c]:
                t[r][c] = t[r][c] ^ f(r, c)
    fmt = _bch((0 << 3) | mask, 0x537, 10) ^ 0x5412  # livello M = 00
    fb = [(fmt >> i) & 1 for i in range(15)]  # bit 0 = meno significativo
    for i in range(15):
        b = bool(fb[i])
        # copia vicino all'angolo in alto a sinistra
        if i < 6:
            t[i][8] = b
        elif i < 8:
            t[i + 1][8] = b
        else:
            t[8][14 - i if i > 8 else 7] = b
        # seconda copia
        if i < 8:
            t[8][size - 1 - i] = b
        else:
            t[size - 15 + i][8] = b
    t[size - 8][8] = True
    if ver >= 7:
        v = _bch(ver, 0x1F25, 12)
        for i in range(18):
            b = bool((v >> i) & 1)
            t[i // 3][size - 11 + i % 3] = b
            t[size - 11 + i % 3][i // 3] = b
    return t


def _penalty(t, size):
    s = 0
    for grid in (t, [list(c) for c in zip(*t)]):
        for row in grid:
            run, prev = 0, None
            for v in row:
                if v == prev:
                    run += 1
                else:
                    if run >= 5:
                        s += run - 2
                    run, prev = 1, v
            if run >= 5:
                s += run - 2
            line = "".join("1" if v else "0" for v in row)
            s += 40 * (line.count("10111010000") + line.count("00001011101"))
    for r in range(size - 1):
        for c in range(size - 1):
            if t[r][c] == t[r][c + 1] == t[r + 1][c] == t[r + 1][c + 1]:
                s += 3
    dark = sum(v for row in t for v in row)
    s += abs(dark * 20 // (size * size) - 10) * 10
    return s


def svg(text, scale=8, border=4, dark="#000", light="#fff"):
    q = encode(text)
    n = len(q) + 2 * border
    rects = "".join('<rect x="%d" y="%d" width="1" height="1"/>' % (c + border, r + border)
                    for r, row in enumerate(q) for c, v in enumerate(row) if v)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" shape-rendering="crispEdges">'
            '<rect width="100%%" height="100%%" fill="%s"/><g fill="%s">%s</g></svg>') % (n, n, n * scale, n * scale, light, dark, rects)
