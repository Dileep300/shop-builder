# Shop analysis: SQL + Python on sample data

**All data here is made up.** Shop Builder shops are not online yet, so there are no real buyers.
This folder shows how I would answer a seller's questions once real data exists, using the
same five events the app already counts (`js/stats.js`: view, cart, save, message, share) plus a visit.

| File | What it is |
| --- | --- |
| `make_sample_data.py` | Makes 60 days of sample visits and clicks for the demo watch shop "Lantern Hour Vintage" (fixed seed, so the same every run). |
| `data/sample_products.csv`, `data/sample_events.csv` | The sample data: 6 products, about 4,100 events from about 1,900 visits. |
| `queries.sql` | Six questions in SQL (SQLite): funnel, traffic sources, product ranking, price bands, weekends, week-over-week. Uses CTEs, `CASE`, window functions (`RANK`, `LAG`, `SUM() OVER`). |
| `run_analysis.py` | Loads the CSVs into SQLite and runs every query. Python standard library only, nothing to install. |
| `RESULTS.md` | The answers, written by `run_analysis.py`. |

## Run it

```bash
python3 analysis/run_analysis.py
```

## What the sample data says

These are findings from **made-up data**. They show the method, not facts about real sellers.

1. **About 1 in 7 visitors sends a message** (13.6%). The biggest drop is before anyone opens a product (only 56% do), so better cover photos would help most.
2. **WhatsApp visitors message the most** (21.7% of visits), Instagram brings the most visitors (53%) but converts at 12.7%, and **TikTok visitors rarely message (3.4%)**. A seller should keep posting on Instagram for reach but share the link in WhatsApp chats for sales.
3. **Cheaper watches convert better**: under $200, 30.8% of product views turn into a message, against 19.7% at $300 and up.
4. **Weekends are busier**: about 42 visitors a day against 28 on weekdays, so new stock should go up on Friday.
5. **Visitors grew most weeks, but messages did not grow at the same pace**, which is worth watching once there is real data.

## The same data in the app

On the dashboard, **Download your data** saves two CSV files for the seller's own shop: one row per product
(price, status, photos, details, the type's own fields and clicks) and one row per day of activity.
They open in Excel or Google Sheets, or load into SQL or Python the same way as the files here.

## Real order taps (M36)

[order-taps/](order-taps/) works on the data a real online shop can collect for free: each order or "ask" tap goes into the
seller's own Google Form and Sheet (no buyer details). It has SQL that cleans the raw sheet and answers 8 questions,
sample results, and a free Data Studio (Looker Studio) dashboard guide.
