"""Obudowa ESP32 DevKit (30 pin) + przetwornica MP1584 + płytka 5x7 cm
Druk: PLA/PETG, bez podpór (pudełko dnem w dół, pokrywa płaską stroną w dół).
"""
import numpy as np
import trimesh
from manifold3d import Manifold, Mesh

SEG = 48

def box(x, y, z, sx, sy, sz):
    return Manifold.cube([sx, sy, sz]).translate([x, y, z])

def cyl(x, y, z, h, r):
    return Manifold.cylinder(h, r, r, SEG).translate([x, y, z])

def union(parts):
    out = parts[0]
    for p in parts[1:]:
        out = out + p
    return out

# --- wymiary ---
T = 2.4          # ścianka
F = 2.4          # dno
L, W, H = 145.0, 85.0, 45.0   # wymiary zewnętrzne pudełka (bez pokrywy)
IL, IW = L - 2*T, W - 2*T     # wnętrze
POST = 8.0       # słupki narożne
LID_T = 2.4

# ESP32 DevKit 30 pin (USB-C): 51.5 x 28.5 mm, płytka 1.6 mm
ESP_L, ESP_W = 51.5, 28.5
ESP_Z = F + 11.0                 # spód płytki ESP (piny w dół mieszczą się pod spodem)
ESP_X1 = L - T - 0.6             # koniec z USB przy ścianie
ESP_X0 = ESP_X1 - ESP_L
ESP_Y0 = (W - ESP_W) / 2

# płytka uniwersalna 50 x 70 mm (otwory 2 mm od krawędzi -> rozstaw 66 x 46)
PB_X0, PB_Y0 = T + 8.0, (W - 50.0) / 2

def shell():
    outer = box(0, 0, 0, L, W, H)
    inner = box(T, T, F, IL, IW, H)
    b = outer - inner
    # słupki narożne z otworem pod wkręt M3 (2.6 mm - samogwintujący)
    posts, holes = [], []
    for (px, py) in [(T, T), (L - T - POST, T), (T, W - T - POST), (L - T - POST, W - T - POST)]:
        posts.append(box(px, py, F, POST, POST, H - F))
        holes.append(cyl(px + POST/2, py + POST/2, H - 16, 17, 1.3))
    b = b + union(posts) - union(holes)
    return b

def esp_supports():
    # dwa bloczki pod krótkimi krawędziami ESP (piny są dalej od końców)
    parts = []
    d = 4.0
    for x in (ESP_X0 - 1.0, ESP_X1 - d + 0.2):
        parts.append(box(x, ESP_Y0 - 2.0, F, d + 0.8, ESP_W + 4.0, ESP_Z - F))
    # ścianki boczne prowadzące płytkę (tylko przy bloczkach)
    for x in (ESP_X0 - 1.0, ESP_X1 - 4.0):
        for y in (ESP_Y0 - 2.0, ESP_Y0 + ESP_W + 0.4):
            parts.append(box(x, y, F, 4.8, 1.6, ESP_Z - F + 4.0))
    # ogranicznik od strony anteny
    parts.append(box(ESP_X0 - 2.6, ESP_Y0 - 2.0, F, 1.6, ESP_W + 4.0, ESP_Z - F + 4.0))
    return union(parts)

def perfboard_standoffs():
    parts, holes = [], []
    for dx in (2.0, 68.0):
        for dy in (2.0, 48.0):
            x, y = PB_X0 + dx, PB_Y0 + dy
            parts.append(cyl(x, y, F, 6.0, 3.2))
            holes.append(cyl(x, y, F + 0.6, 7.0, 1.0))   # wkręt M2 / samogwintujący
    return union(parts), union(holes)

def zip_tie_anchor():
    # mostek pod opaskę zaciskową - odciążenie kabla przy wejściu
    x, y = T + 10.0, W/2
    base = box(x, y - 8, F, 4, 16, 6)
    slot = box(x - 1, y - 5, F + 1.2, 6, 10, 2.6)
    return base - slot

def vent_slots_walls():
    cuts = []
    sw, sh, pitch, z0 = 3.0, 24.0, 7.0, 9.0
    # długie ściany (y = 0 i y = W)
    x = 16.0
    while x < L - 16.0:
        for y in (-1, W - T - 1):
            cuts.append(box(x, y, z0, sw, T + 2, sh))
        x += pitch
    # krótka ściana z kablem (x = 0): szczeliny po bokach wejścia kabla
    for yc in list(np.arange(14, W/2 - 12, pitch)) + list(np.arange(W/2 + 12, W - 14, pitch)):
        cuts.append(box(-1, yc, z0, T + 2, sw, sh))
    # krótka ściana z USB (x = L): szczeliny poza otworem USB
    for yc in list(np.arange(14, W/2 - 12, pitch)) + list(np.arange(W/2 + 12, W - 14, pitch)):
        cuts.append(box(L - T - 1, yc, z0, T + 2, sw, sh))
    return union(cuts)

def vent_slots_floor():
    cuts = []
    sw, sl, pitch = 3.0, 22.0, 7.0
    # pas pod płytką uniwersalną (między słupkami)
    for x in np.arange(PB_X0 + 8, PB_X0 + 62, pitch):
        cuts.append(box(x, W/2 - sl/2, -1, sw, sl, F + 2))
    # pas pod ESP (między bloczkami)
    for x in np.arange(ESP_X0 + 6, ESP_X1 - 9, pitch):
        cuts.append(box(x, W/2 - 9, -1, sw, 18, F + 2))
    return union(cuts)

def openings():
    cuts = []
    # wejście kabla RJ12 - wycięcie od góry w krótkiej ścianie x = 0
    cuts.append(box(-1, W/2 - 5, H - 14, T + 2, 10, 15))
    # otwór na USB-C (dostęp do wgrywania)
    usb_zc = ESP_Z + 1.6 + 1.6
    cuts.append(box(L - T - 1, W/2 - 6.5, usb_zc - 4.0, T + 2, 13, 8))
    return union(cuts)

def mounting_ears():
    ears, holes = [], []
    for x in (22.0, L - 22.0 - 14.0):
        for (y, dy) in ((-12.0, 0), (W, 0)):
            ears.append(box(x, y, 0, 14, 12, 3.0))
            hy = y + 6.0
            holes.append(cyl(x + 7, hy, -1, 5, 2.25))
    return union(ears), union(holes)

def lid():
    plate = box(0, 0, 0, L, W, LID_T)
    # kołnierz centrujący wchodzący w pudełko (luz 0.4 mm)
    c = 0.4
    rim_o = box(T + c, T + c, LID_T, IL - 2*c, IW - 2*c, 3.0)
    rim_i = box(T + c + 1.6, T + c + 1.6, LID_T - 0.1, IL - 2*c - 3.2, IW - 2*c - 3.2, 3.2)
    rim = rim_o - rim_i
    # wycięcia w kołnierzu na słupki
    for (px, py) in [(T, T), (L - T - POST, T), (T, W - T - POST), (L - T - POST, W - T - POST)]:
        rim = rim - box(px - 0.5, py - 0.5, LID_T - 0.1, POST + 1.0, POST + 1.0, 3.5)
    # wycięcie w kołnierzu nad wejściem kabla
    rim = rim - box(T - 1, W/2 - 6, LID_T - 0.1, 6, 12, 3.5)
    l = plate + rim
    # otwory na wkręty M3 z pogłębieniem
    for (px, py) in [(T, T), (L - T - POST, T), (T, W - T - POST), (L - T - POST, W - T - POST)]:
        cx, cy = px + POST/2, py + POST/2
        l = l - cyl(cx, cy, -1, LID_T + 5, 1.7)
        l = l - Manifold.cylinder(1.8, 3.2, 1.7, SEG).translate([cx, cy, -0.01])
    # szczeliny wentylacyjne
    cuts = []
    for x in np.arange(18, L - 18, 7.0):
        cuts.append(box(x, 16, -1, 3.0, W - 32, LID_T + 2))
    l = l - union(cuts)
    # ząbek nad wejściem kabla - dociska kabel od góry
    l = l + box(T - 0.2, W/2 - 4.6, LID_T, 2.6, 9.2, 9.0)
    return l

def to_trimesh(m):
    mesh = m.to_mesh()
    return trimesh.Trimesh(vertices=np.asarray(mesh.vert_properties)[:, :3],
                           faces=np.asarray(mesh.tri_verts), process=True)

body = shell()
body = body + esp_supports()
so, so_holes = perfboard_standoffs()
body = body + so - so_holes
body = body + zip_tie_anchor()
ears, ear_holes = mounting_ears()
body = body + ears - ear_holes
body = body - vent_slots_walls() - vent_slots_floor() - openings()

lid_m = lid()

tb = to_trimesh(body)
tl = to_trimesh(lid_m)
tb.export('/home/claude/obudowa/obudowa_kominek_tech_pudelko.stl')
tl.export('/home/claude/obudowa/obudowa_kominek_tech_pokrywa.stl')
print('pudelko', tb.is_watertight, tb.bounds.tolist(), 'vol cm3', round(tb.volume/1000, 1))
print('pokrywa', tl.is_watertight, tl.bounds.tolist(), 'vol cm3', round(tl.volume/1000, 1))
