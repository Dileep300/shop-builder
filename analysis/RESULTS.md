# Analysis results (SAMPLE data)

Made by `run_analysis.py` from `queries.sql`. **The data is made up** (see `make_sample_data.py`): the shop is not online yet, so there are no real buyers.
Rows loaded: 6 products, 4140 events.

## 1. Funnel: how many visitors reach each step?

| step | visitors | of_all_visitors |
|---|---|---|
| Visited | 1906 | 100% |
| Opened a product | 1071 | 56.2% |
| Added to cart | 499 | 26.2% |
| Sent a message | 259 | 13.6% |

## 2. Which traffic source brings buyers, not just visitors?

| source | visitors | share_of_visitors | messages | visit_to_message |
|---|---|---|---|---|
| whatsapp | 355 | 19% | 77 | 21.7% |
| direct | 221 | 12% | 43 | 19.5% |
| instagram | 1009 | 53% | 128 | 12.7% |
| tiktok | 321 | 17% | 11 | 3.4% |

## 3. Product performance, ranked by messages

| name | price | status | views | carts | messages | view_to_message | rank_by_messages |
|---|---|---|---|---|---|---|---|
| Norvik Chronograph | 410 | sold | 207 | 93 | 48 | 23.2% | 1 |
| Calder Pilot | 150 | available | 126 | 67 | 46 | 36.5% | 2 |
| Marlowe Field Watch | 240 | available | 207 | 89 | 44 | 21.3% | 3 |
| Kestrel Diver | 320 | available | 255 | 107 | 43 | 16.9% | 4 |
| Veyra Minimal | 95 | available | 144 | 78 | 40 | 27.8% | 5 |
| Aldine Dress Watch | 185 | available | 132 | 65 | 38 | 28.8% | 6 |

## 4. Do cheaper watches convert better? (price bands)

| price_band | products | views | messages | view_to_message |
|---|---|---|---|---|
| Under $200 | 3 | 402 | 124 | 30.8% |
| $200 to $299 | 1 | 207 | 44 | 21.3% |
| $300 and up | 2 | 462 | 91 | 19.7% |

## 5. Weekends vs weekdays (average visitors per day)

| day_kind | days | avg_visitors_per_day |
|---|---|---|
| Weekday | 44 | 28.2 |
| Weekend | 16 | 41.6 |

## 6. Week by week: visitors, messages and change from last week

| week | starts | days | visitors | messages | visitors_change |
|---|---|---|---|---|---|
| 2026-W43 | 2026-10-26 | 7 | 187 | 33 |  |
| 2026-W44 | 2026-11-02 | 7 | 174 | 31 | -13 |
| 2026-W45 | 2026-11-09 | 7 | 205 | 30 | 31 |
| 2026-W46 | 2026-11-16 | 7 | 229 | 22 | 24 |
| 2026-W47 | 2026-11-23 | 7 | 238 | 28 | 9 |
| 2026-W48 | 2026-11-30 | 7 | 262 | 33 | 24 |
| 2026-W49 | 2026-12-07 | 7 | 263 | 40 | 1 |
