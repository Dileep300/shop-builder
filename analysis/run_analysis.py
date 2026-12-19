"""Load the sample CSVs into SQLite, run every query in queries.sql, and
write the answers to RESULTS.md (and print them).

Python standard library only (csv + sqlite3), so there is nothing to install.
Run from the repo folder:
    python3 analysis/make_sample_data.py   # only if data/ is missing
    python3 analysis/run_analysis.py
"""
import csv
import sqlite3
from pathlib import Path

HERE = Path(__file__).parent
DATA = HERE / "data"


def load(con, table, path, ints=()):
    with open(path, newline="") as f:
        rows = list(csv.DictReader(f))
    cols = list(rows[0].keys())
    con.execute(f"CREATE TABLE {table} ({', '.join(cols)})")
    con.executemany(
        f"INSERT INTO {table} VALUES ({', '.join('?' for _ in cols)})",
        [[int(r[c]) if c in ints else r[c] for c in cols] for r in rows],
    )
    return len(rows)


def queries(sql_text):
    """Split queries.sql on its '-- name:' lines -> [(title, sql)]."""
    out, title, buf = [], None, []
    for line in sql_text.splitlines():
        if line.startswith("-- name:"):
            if title:
                out.append((title, "\n".join(buf)))
            title, buf = line[len("-- name:"):].strip(), []
        elif title:
            buf.append(line)
    if title:
        out.append((title, "\n".join(buf)))
    return out


def as_markdown(cursor):
    head = [d[0] for d in cursor.description]
    rows = cursor.fetchall()
    lines = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    lines += ["| " + " | ".join("" if v is None else str(v) for v in r) + " |" for r in rows]
    return "\n".join(lines)


con = sqlite3.connect(":memory:")
n_products = load(con, "products", DATA / "sample_products.csv", ints=("year", "price"))
n_events = load(con, "events", DATA / "sample_events.csv", ints=("event_id", "session_id"))

parts = [
    "# Analysis results (SAMPLE data)",
    "",
    "Made by `run_analysis.py` from `queries.sql`. **The data is made up** "
    "(see `make_sample_data.py`): the shop is not online yet, so there are no real buyers.",
    f"Rows loaded: {n_products} products, {n_events} events.",
]
for title, sql in queries((HERE / "queries.sql").read_text()):
    parts += ["", f"## {title}", "", as_markdown(con.execute(sql))]

text = "\n".join(parts) + "\n"
(HERE / "RESULTS.md").write_text(text)
print(text)
