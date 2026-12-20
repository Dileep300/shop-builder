"""Make SAMPLE order-tap data in the same shape as a seller's Google Form sheet.

The shop is the made-up demo "Lantern Hour Vintage" (watches). Nothing here is
real: shops built with Shop Builder are not online with real buyers yet.

Writes:
  data/form_responses.csv  - like File > Download > CSV from the form's linked
                             Google Sheet: Timestamp, action, code, channel, cart
  data/products.csv        - like the dashboard's "Download your data" products
                             file (only the columns used here)

Fixed random seed, so every run makes the same files. Standard library only.
    python3 analysis/order-taps/make_sample_taps.py
"""
import csv
import random
from datetime import datetime, timedelta
from pathlib import Path

HERE = Path(__file__).parent
DATA = HERE / "data"
random.seed(36)

# product_code, name, item_kind, price, status, how often buyers ask (weight),
# how likely an ask turns into an order
PRODUCTS = [
    ("WAT-001", "Marlowe Field Watch", "main", 240, "available", 9, 0.30),
    ("WAT-002", "Kestrel Diver", "main", 320, "available", 12, 0.18),
    ("WAT-003", "Aldine Dress Watch", "main", 185, "available", 6, 0.40),
    ("WAT-004", "Norvik Chronograph", "main", 410, "sold", 7, 0.05),
    ("WAT-005", "Calder Pilot", "main", 150, "available", 8, 0.42),
    ("WAT-006", "Veyra Minimal", "main", 95, "available", 5, 0.50),
    ("WAT-007", "Leather strap, 20 mm", "extra", 35, "available", 2, 0.35),
    ("WAT-008", "Watch cleaning kit", "extra", 18, "available", 1, 0.30),
    ("WAT-009", "Wooden watch box", "extra", 45, "available", 1, 0.25),
]
MAIN = [p for p in PRODUCTS if p[2] == "main" and p[4] == "available"]
EXTRAS = [p for p in PRODUCTS if p[2] == "extra"]
START = datetime(2026, 10, 21)
DAYS = 60


def stamp(day, hour):
    t = day + timedelta(hours=hour, minutes=random.randint(0, 59), seconds=random.randint(0, 59))
    return f"{t.month}/{t.day}/{t.year} {t.hour}:{t.minute:02d}:{t.second:02d}"  # Google Sheets (US) style


def channel():
    return random.choices(["whatsapp", "instagram", "instagram-copy"], [0.62, 0.13, 0.25])[0]


def cart_id():
    return "c" + "".join(random.choice("abcdefghijklmnopqrstuvwxyz0123456789") for _ in range(6))


rows = []
for d in range(DAYS):
    day = START + timedelta(days=d)
    weekend = day.weekday() >= 5
    growth = 1 + d / DAYS                     # the shop gets a little busier over time
    asks = random.randint(2, 6) * (1.5 if weekend else 1) * growth
    for _ in range(int(asks)):
        p = random.choices(PRODUCTS, [x[5] for x in PRODUCTS])[0]
        ch = channel()
        hour = random.choice([12, 13, 19, 20, 21, 22]) if random.random() < 0.7 else random.randint(8, 23)
        rows.append((stamp(day, hour), "message", p[0], ch, ""))
        # some asks turn into an order (in the cart, Instagram orders are always copied); most orders are one watch, some add an extra
        if p[4] == "available" and random.random() < p[6]:
            items = [p]
            if p[2] == "main" and random.random() < 0.35:
                items.append(random.choice(EXTRAS))
            cid = cart_id()
            when = stamp(day, min(hour + 1, 23))
            for it in items:
                rows.append((when, "order", it[0], ch if ch != "instagram" else "instagram-copy", cid))
    # a few buyers order straight from the cart without asking first
    if random.random() < 0.25 * growth:
        p = random.choice(MAIN)
        ch = channel()
        rows.append((stamp(day, 20), "order", p[0], "instagram-copy" if ch == "instagram" else ch, cart_id()))
    # buyers who message the whole shop, not one product
    if random.random() < 0.3:
        rows.append((stamp(day, 18), "message", "SHOP", channel(), ""))

# Real sheets are messy: the seller's own test rows, and an old code that was renamed.
rows.append(("10/21/2026 9:02:11", "test", "TEST-001", "editor", "test"))
rows.append(("11/14/2026 16:40:05", "message", "WAT-010", "whatsapp", ""))
rows.sort(key=lambda r: datetime.strptime(r[0], "%m/%d/%Y %H:%M:%S"))

DATA.mkdir(exist_ok=True)
with open(DATA / "form_responses.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["Timestamp", "action", "code", "channel", "cart"])
    w.writerows(rows)
with open(DATA / "products.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["product_code", "name", "item_kind", "price", "status"])
    w.writerows([p[:5] for p in PRODUCTS])
print(f"Wrote {len(rows)} form rows and {len(PRODUCTS)} products to {DATA}")
