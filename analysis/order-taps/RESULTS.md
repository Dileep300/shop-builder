# Order-taps results (SAMPLE data)

Made by `run_taps.py` from `queries.sql`. **The data is made up** (see `make_sample_taps.py`); it shows the method, not facts about real buyers.
Rows loaded: 564 sheet rows, 9 products.
A tap means a buyer started a message or an order. It is not a sale.

## 1. Data check: what is in the sheet, and what does not match a product?

| action | rows | unknown_code | unknown_codes |
|---|---|---|---|
| message | 405 | 1 | WAT-010 |
| order | 158 | 0 |  |
| test | 1 | 1 | TEST-001 |

## 2. Most wanted products: asks, orders and order rate

| rank | code | name | item_kind | price | status | asks | orders | orders_per_ask | share_of_orders |
|---|---|---|---|---|---|---|---|---|---|
| 1 | WAT-006 | Veyra Minimal | main | 95 | available | 37 | 30 | 81% | 19% |
| 2 | WAT-001 | Marlowe Field Watch | main | 240 | available | 69 | 27 | 39% | 17% |
| 3 | WAT-005 | Calder Pilot | main | 150 | available | 50 | 27 | 54% | 17% |
| 4 | WAT-002 | Kestrel Diver | main | 320 | available | 93 | 20 | 22% | 13% |
| 5 | WAT-007 | Leather strap, 20 mm | extra | 35 | available | 21 | 17 |  | 11% |
| 6 | WAT-003 | Aldine Dress Watch | main | 185 | available | 36 | 14 | 39% | 9% |
| 7 | WAT-009 | Wooden watch box | extra | 45 | available | 7 | 13 |  | 8% |
| 8 | WAT-008 | Watch cleaning kit | extra | 18 | available | 6 | 10 |  | 6% |
| 9 | WAT-004 | Norvik Chronograph | main | 410 | sold | 71 | 0 | 0% | 0% |

## 3. Asked about a lot, rarely ordered (check price, photos or details)

| code | name | price | status | asks | orders | orders_per_ask | shop_average | idea |
|---|---|---|---|---|---|---|---|---|
| WAT-002 | Kestrel Diver | 320 | available | 93 | 20 | 22% | 33% | Popular but stuck: check price and photos |
| WAT-004 | Norvik Chronograph | 410 | sold | 71 | 0 | 0% | 33% | Sold, still wanted: find a similar one |

## 4. Which app do buyers use?

| app | asks | orders_sent | share_of_orders |
|---|---|---|---|
| whatsapp | 252 | 88 | 70% |
| instagram | 153 | 38 | 30% |

## 5. Order size: items per order, value, and how often an extra is added

| orders_sent | avg_items | avg_order_value | total_asked_for | orders_with_an_extra |
|---|---|---|---|---|
| 126 | 1.25 | $188 | $23730 | 32% |

## 6. Bought together: which products are in the same order?

| product | product_name | with_product | with_name | orders_together |
|---|---|---|---|---|
| WAT-001 | Marlowe Field Watch | WAT-009 | Wooden watch box | 5 |
| WAT-001 | Marlowe Field Watch | WAT-007 | Leather strap, 20 mm | 4 |
| WAT-002 | Kestrel Diver | WAT-008 | Watch cleaning kit | 4 |
| WAT-006 | Veyra Minimal | WAT-007 | Leather strap, 20 mm | 4 |
| WAT-005 | Calder Pilot | WAT-007 | Leather strap, 20 mm | 3 |
| WAT-002 | Kestrel Diver | WAT-009 | Wooden watch box | 2 |
| WAT-005 | Calder Pilot | WAT-008 | Watch cleaning kit | 2 |
| WAT-005 | Calder Pilot | WAT-009 | Wooden watch box | 2 |

## 7. Week by week: asks, orders and change from last week

| week_start | asks | orders | change_in_orders | running_total_orders |
|---|---|---|---|---|
| 2026-10-19 | 21 | 7 |  | 7 |
| 2026-10-26 | 33 | 10 | 3 | 17 |
| 2026-11-02 | 40 | 10 | 0 | 27 |
| 2026-11-09 | 47 | 13 | 3 | 40 |
| 2026-11-16 | 45 | 7 | -6 | 47 |
| 2026-11-23 | 44 | 20 | 13 | 67 |
| 2026-11-30 | 61 | 15 | -5 | 82 |
| 2026-12-07 | 61 | 21 | 6 | 103 |
| 2026-12-14 | 53 | 23 | 2 | 126 |

## 8. When do buyers tap? Time of day, weekdays against weekends

| time_of_day | weekday_taps | weekend_taps | share |
|---|---|---|---|
| 1. Morning (before 12) | 18 | 7 | 4% |
| 2. Afternoon (12-5 PM) | 98 | 61 | 28% |
| 3. Evening (5-9 PM) | 124 | 66 | 34% |
| 4. Night (9 PM+) | 137 | 52 | 34% |
