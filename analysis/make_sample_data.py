"""Make a SAMPLE dataset for the demo watch shop "Lantern Hour Vintage".

All of this data is made up. The shop is not online yet, so there are no real
buyers. The numbers follow simple, believable rules (more visits at weekends,
Instagram brings most visitors, cheaper watches get more messages) so the SQL
in queries.sql has patterns to find.

Python standard library only. A fixed seed means the same files every run.
Run:  python3 analysis/make_sample_data.py
"""
import csv
import random
from datetime import date, timedelta
from pathlib import Path

random.seed(2026)
OUT = Path(__file__).parent / "data"
OUT.mkdir(exist_ok=True)

# Same products as the watch demo shop in js/demo.js.
PRODUCTS = [
    # product_id, name, brand, year, condition, price, status
    ("p1", "Marlowe Field Watch", "Marlowe", 1968, "Good", 240, "available"),
    ("p2", "Kestrel Diver", "Kestrel", 1974, "Good", 320, "available"),
    ("p3", "Aldine Dress Watch", "Aldine", 1959, "Like new", 185, "available"),
    ("p4", "Norvik Chronograph", "Norvik", 1981, "Fair", 410, "sold"),
    ("p5", "Calder Pilot", "Calder", 1992, "Good", 150, "available"),
    ("p6", "Veyra Minimal", "Veyra", 2003, "Like new", 95, "available"),
]
# How eye-catching each product is (share of product views it gets).
APPEAL = {"p1": 1.3, "p2": 1.6, "p3": 1.0, "p4": 1.2, "p5": 0.9, "p6": 0.8}
SOURCES = [("instagram", 0.52), ("whatsapp", 0.20), ("tiktok", 0.16), ("direct", 0.12)]
# How likely a visitor from each source is to message (people sent a link on WhatsApp already trust the seller).
SOURCE_INTENT = {"instagram": 1.0, "whatsapp": 1.6, "tiktok": 0.6, "direct": 1.2}

START = date(2026, 10, 20)
DAYS = 60


def pick_source():
    r, total = random.random(), 0.0
    for name, share in SOURCES:
        total += share
        if r < total:
            return name
    return SOURCES[-1][0]


def pick_product():
    ids = list(APPEAL)
    return random.choices(ids, weights=[APPEAL[i] for i in ids])[0]


with open(OUT / "sample_products.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["product_id", "name", "brand", "year", "condition", "price", "status"])
    w.writerows(PRODUCTS)

price = {p[0]: p[5] for p in PRODUCTS}
event_id = 0
session_id = 0
with open(OUT / "sample_events.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["event_id", "session_id", "event_date", "source", "event_type", "product_id"])

    def add(sid, day, source, kind, pid=""):
        global event_id
        event_id += 1
        w.writerow([event_id, sid, day.isoformat(), source, kind, pid])

    for d in range(DAYS):
        day = START + timedelta(days=d)
        weekend = day.weekday() >= 5
        visits = int(random.gauss(22 + d * 0.25 + (12 if weekend else 0), 4))
        for _ in range(max(visits, 0)):
            session_id += 1
            source = pick_source()
            add(session_id, day, source, "visit")
            if random.random() > 0.55:          # about 45% open a product
                continue
            pid = pick_product()
            add(session_id, day, source, "view", pid)
            cheap = 1.25 if price[pid] < 200 else 1.0
            if random.random() < 0.30 * cheap:
                add(session_id, day, source, "save", pid)
            if random.random() < 0.38 * cheap:
                add(session_id, day, source, "cart", pid)
                if random.random() < 0.42 * SOURCE_INTENT[source] * cheap:
                    add(session_id, day, source, "message", pid)
            elif random.random() < 0.06 * SOURCE_INTENT[source]:
                add(session_id, day, source, "message", pid)   # asked without using the cart
            if random.random() < 0.04:
                add(session_id, day, source, "share", pid)

print(f"Wrote {len(PRODUCTS)} products and {event_id} events ({session_id} visits) to {OUT}/")
