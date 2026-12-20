# Order taps: which products do buyers actually want?

**Problem:** a seller who sells over WhatsApp and Instagram cannot see which products buyers ask about or order.
The buttons on the shop just open a chat, and Shop Builder has no server to count them.

**Free solution (M36):** the seller makes their own Google Form, pastes its pre-filled link in the editor, and the
downloaded shop sends one small row to that form whenever a buyer taps a WhatsApp or Instagram button
(`js/order-taps.js`). The form's Google Sheet becomes a tiny database; SQL and a free Data Studio dashboard turn it into answers.

```
Buyer taps "Order on WhatsApp"  ->  Google Form (one row per product)  ->  Google Sheet  ->  SQL / Data Studio dashboard
```

| A row | Example | Why |
| --- | --- | --- |
| Timestamp | 12/19/2026 20:41:07 | Added by Google Forms |
| action | `order` or `message` | Sent the cart, or asked about one product (or the whole shop: code `SHOP`) |
| code | `WAT-003` | The product code; never the buyer's details |
| channel | `whatsapp`, `instagram`, `instagram-copy` | Which button |
| cart | `c4k9x2m` | Random number that keeps the rows of one order together |

**Buyer privacy:** no names, phone numbers, message text, location or device id are sent. The shop footer says so,
buyers whose browser sends Do Not Track or Global Privacy Control are not counted, and taps in the editor preview never count.

## Files

| File | What it is |
| --- | --- |
| `make_sample_taps.py` | Makes 60 days of **sample** sheet rows for the demo watch shop (fixed seed). |
| `data/form_responses.csv` | Sample sheet, in the same shape as the real Google Sheet download, including a test row and an unknown code. |
| `data/products.csv` | Sample products (same columns as the dashboard's products CSV). |
| `queries.sql` | Cleans the raw sheet in SQL (text dates to ISO, trims, drops test rows), then 8 questions. CTEs, `CASE`, joins, a self-join, window functions (`RANK`, `LAG`, running `SUM() OVER`). |
| `run_taps.py` | Loads the CSVs into SQLite and runs everything. Standard library only. |
| `RESULTS.md` | The answers on the sample data. |
| `DASHBOARD.md` | Step by step: a free Data Studio (Looker Studio) dashboard on the live sheet, plus a one-formula option. |

## Run it

```bash
python3 analysis/order-taps/run_taps.py                                # sample data
python3 analysis/order-taps/run_taps.py my-sheet.csv my-products.csv   # a real shop's downloads
```

## What the sample data says

Made-up data: this shows the method, not facts about real buyers.

1. **The most asked-about watch is not the best seller.** The Kestrel Diver ($320) gets the most asks (93) but only 22% turn into an order,
   against 33% for the shop's watches overall. Worth checking its price and photos.
2. **A sold watch is still wanted.** The Norvik Chronograph was asked about 71 times after it sold: a sign to look for a similar piece.
3. **WhatsApp brings 70% of orders**, so the WhatsApp button should stay first.
4. **About a third of orders add an extra** (strap, box or cleaning kit), and the strap is the most common add-on: extras are worth keeping.
5. **Most taps come in the evening and at night**, so new stock is best posted around 6 to 9 PM.

## Limits

- A tap is interest, not a sale: the buyer may never press Send in WhatsApp, or may not pay.
- Posting to a Google Form from a web page is widely used but is not an official Google API, so it could stop working (LATER.md #10).
- Ad blockers may block the request, so counts are a floor, not an exact number.
