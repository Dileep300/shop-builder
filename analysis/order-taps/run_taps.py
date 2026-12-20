"""Load the order-taps sheet (CSV) into SQLite, run queries.sql, write RESULTS.md.

Standard library only (csv + sqlite3), nothing to install. From the repo folder:
    python3 analysis/order-taps/make_sample_taps.py   # only if data/ is missing
    python3 analysis/order-taps/run_taps.py
With a real shop: download your form's Google Sheet as CSV (File > Download >
Comma-separated values) and the products CSV from the dashboard, then:
    python3 analysis/order-taps/run_taps.py my-sheet.csv my-products.csv
The products file may be the dashboard's full CSV: only product_code, name,
item_kind, price and status are used.
"""
import csv
import sqlite3
import sys
from pathlib import Path

HERE = Path(__file__).parent
RESPONSES = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "data" / "form_responses.csv"
PRODUCTS = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE / "data" / "products.csv"
SAMPLE = len(sys.argv) == 1


def load(con, table, path, cols, ints=()):
    with open(path, newline="", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    missing = [c for c in cols if rows and c not in rows[0]]
    if missing:
        sys.exit(f"{path} has no column(s) {', '.join(missing)}. Name the form questions action, code, channel, cart.")
    con.execute(f"CREATE TABLE {table} ({', '.join(cols)})")
    con.executemany(f"INSERT INTO {table} VALUES ({', '.join('?' for _ in cols)})",
                    [[int(float(r[c] or 0)) if c in ints else r[c] for c in cols] for r in rows])
    return len(rows)


def sections(sql_text):
    """-> setup sql, [(title, sql)] split on '-- name:' lines."""
    head, rest = sql_text.split("-- name:", 1)
    out = []
    for block in ("-- name:" + rest).split("-- name:")[1:]:
        title, _, body = block.partition("\n")
        out.append((title.strip(), body))
    return head, out


def as_markdown(cur):
    head = [d[0] for d in cur.description]
    rows = cur.fetchall()
    lines = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    lines += ["| " + " | ".join("" if v is None else str(v) for v in r) + " |" for r in rows]
    return "\n".join(lines)


con = sqlite3.connect(":memory:")
n_rows = load(con, "raw_responses", RESPONSES, ["Timestamp", "action", "code", "channel", "cart"])
n_prod = load(con, "products", PRODUCTS, ["product_code", "name", "item_kind", "price", "status"], ints=("price",))
setup, queries = sections((HERE / "queries.sql").read_text())
con.executescript(setup)

parts = ["# Order-taps results" + (" (SAMPLE data)" if SAMPLE else ""), "",
         "Made by `run_taps.py` from `queries.sql`. " +
         ("**The data is made up** (see `make_sample_taps.py`); it shows the method, not facts about real buyers."
          if SAMPLE else f"Data: `{RESPONSES.name}` and `{PRODUCTS.name}`."),
         f"Rows loaded: {n_rows} sheet rows, {n_prod} products.",
         "A tap means a buyer started a message or an order. It is not a sale."]
for title, sql in queries:
    parts += ["", f"## {title}", "", as_markdown(con.execute(sql))]
text = "\n".join(parts) + "\n"
if SAMPLE:
    (HERE / "RESULTS.md").write_text(text)
print(text)
