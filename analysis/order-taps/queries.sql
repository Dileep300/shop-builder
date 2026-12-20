-- queries.sql  (SQLite)
-- Questions a seller can answer from their order-taps Google Sheet.
-- Table loaded by run_taps.py, exactly as the sheet's CSV download:
--   raw_responses(Timestamp, action, code, channel, cart)
--     Timestamp like "12/19/2026 14:03:22" (Google Sheets, US format)
--     action: message (asked about a product or the shop) or order (sent the cart); test = seller's test
--     code:   product code like WAT-003, or SHOP for a message to the whole shop
--     channel: whatsapp, instagram, instagram-copy;  cart: same random id for rows of one order
--   products(product_code, name, item_kind, price, status)   (from the dashboard's "Download your data")
-- A tap shows INTEREST, not a sale: the buyer may not send or pay. Read "orders" as "order messages started".
-- Data is SAMPLE data (make_sample_taps.py). Each query starts with a "name" comment line that run_taps.py uses as its title.

-- setup: Clean the raw sheet into a view: ISO dates, tidy text, test rows dropped.
DROP VIEW IF EXISTS taps;
CREATE VIEW taps AS
WITH p1 AS (
  SELECT *, CAST(substr(Timestamp, 1, instr(Timestamp, '/') - 1) AS INTEGER) AS mo,
            substr(Timestamp, instr(Timestamp, '/') + 1) AS r1
  FROM raw_responses
), p2 AS (
  SELECT *, CAST(substr(r1, 1, instr(r1, '/') - 1) AS INTEGER) AS dy,
            substr(r1, instr(r1, '/') + 1) AS r2
  FROM p1
), p3 AS (
  SELECT *, CAST(substr(r2, 1, 4) AS INTEGER) AS yr, trim(substr(r2, 5)) AS hms FROM p2
)
SELECT printf('%04d-%02d-%02d', yr, mo, dy)                                   AS tap_date,
       printf('%04d-%02d-%02d %02d:%s', yr, mo, dy,
              CAST(substr(hms, 1, instr(hms, ':') - 1) AS INTEGER),
              substr(hms, instr(hms, ':') + 1))                                 AS tapped_at,
       CAST(substr(hms, 1, instr(hms, ':') - 1) AS INTEGER)                     AS tap_hour,
       lower(trim(action))  AS action,
       upper(trim(code))    AS code,
       lower(trim(channel)) AS channel,
       NULLIF(trim(cart), '') AS cart
FROM p3
WHERE lower(trim(action)) IN ('message', 'order');

-- name: 1. Data check: what is in the sheet, and what does not match a product?
SELECT lower(trim(r.action)) AS action,
       COUNT(*) AS rows,
       SUM(CASE WHEN upper(trim(r.code)) <> 'SHOP' AND p.product_code IS NULL THEN 1 ELSE 0 END) AS unknown_code,
       GROUP_CONCAT(DISTINCT CASE WHEN upper(trim(r.code)) <> 'SHOP' AND p.product_code IS NULL THEN r.code END) AS unknown_codes
FROM raw_responses r
LEFT JOIN products p ON p.product_code = upper(trim(r.code))
GROUP BY 1
ORDER BY rows DESC;

-- name: 2. Most wanted products: asks, orders and order rate
WITH per_product AS (
  SELECT code,
         SUM(action = 'message') AS asks,
         SUM(action = 'order')   AS orders
  FROM taps
  WHERE code <> 'SHOP'
  GROUP BY code
)
SELECT RANK() OVER (ORDER BY pp.orders DESC, pp.asks DESC) AS rank,
       pp.code, p.name, p.item_kind, p.price, p.status,
       pp.asks, pp.orders,
       -- extras are often added to an order without being asked about, so no rate for them
       CASE WHEN p.item_kind = 'main' AND pp.asks > 0 THEN printf('%.0f%%', 100.0 * pp.orders / pp.asks) END AS orders_per_ask,
       printf('%.0f%%', 100.0 * pp.orders / SUM(pp.orders) OVER ()) AS share_of_orders
FROM per_product pp
JOIN products p ON p.product_code = pp.code
ORDER BY rank;

-- name: 3. Asked about a lot, rarely ordered (check price, photos or details)
WITH per_product AS (
  SELECT code, SUM(action = 'message') AS asks, SUM(action = 'order') AS orders
  FROM taps WHERE code <> 'SHOP' GROUP BY code
), main_only AS (
  SELECT pp.* FROM per_product pp JOIN products p ON p.product_code = pp.code WHERE p.item_kind = 'main'
), avg_rate AS (
  SELECT 1.0 * SUM(orders) / SUM(asks) AS shop_rate FROM main_only
)
SELECT pp.code, p.name, p.price, p.status, pp.asks, pp.orders,
       printf('%.0f%%', 100.0 * pp.orders / pp.asks)  AS orders_per_ask,
       printf('%.0f%%', 100.0 * a.shop_rate)          AS shop_average,
       CASE WHEN p.status = 'sold' THEN 'Sold, still wanted: find a similar one'
            ELSE 'Popular but stuck: check price and photos' END AS idea
FROM main_only pp
JOIN products p ON p.product_code = pp.code
CROSS JOIN avg_rate a
WHERE pp.asks >= 15 AND 1.0 * pp.orders / pp.asks < a.shop_rate * 0.75
ORDER BY pp.asks DESC;

-- name: 4. Which app do buyers use?
SELECT CASE WHEN channel LIKE 'instagram%' THEN 'instagram' ELSE channel END AS app,
       SUM(action = 'message')                           AS asks,
       COUNT(DISTINCT CASE WHEN action = 'order' THEN cart END) AS orders_sent,
       printf('%.0f%%', 100.0 * COUNT(DISTINCT CASE WHEN action = 'order' THEN cart END)
              / SUM(COUNT(DISTINCT CASE WHEN action = 'order' THEN cart END)) OVER ()) AS share_of_orders
FROM taps
GROUP BY 1
ORDER BY orders_sent DESC;

-- name: 5. Order size: items per order, value, and how often an extra is added
WITH carts AS (
  SELECT t.cart,
         COUNT(*)                         AS items,
         SUM(p.price)                     AS value,
         MAX(p.item_kind = 'extra')       AS has_extra
  FROM taps t
  JOIN products p ON p.product_code = t.code
  WHERE t.action = 'order'
  GROUP BY t.cart
)
SELECT COUNT(*)                                     AS orders_sent,
       printf('%.2f', AVG(items))                  AS avg_items,
       printf('$%.0f', AVG(value))                  AS avg_order_value,
       printf('$%d', SUM(value))                    AS total_asked_for,
       printf('%.0f%%', 100.0 * AVG(has_extra))     AS orders_with_an_extra
FROM carts;

-- name: 6. Bought together: which products are in the same order?
SELECT a.code AS product, pa.name AS product_name,
       b.code AS with_product, pb.name AS with_name,
       COUNT(*) AS orders_together
FROM taps a
JOIN taps b ON a.cart = b.cart AND a.code < b.code
JOIN products pa ON pa.product_code = a.code
JOIN products pb ON pb.product_code = b.code
WHERE a.action = 'order' AND b.action = 'order'
GROUP BY a.code, b.code
ORDER BY orders_together DESC
LIMIT 8;

-- name: 7. Week by week: asks, orders and change from last week
WITH weekly AS (
  SELECT date(tap_date, 'weekday 0', '-6 days')                AS week_start,   -- Monday
         SUM(action = 'message')                              AS asks,
         COUNT(DISTINCT CASE WHEN action = 'order' THEN cart END) AS orders
  FROM taps
  GROUP BY 1
)
SELECT week_start, asks, orders,
       orders - LAG(orders) OVER (ORDER BY week_start) AS change_in_orders,
       SUM(orders) OVER (ORDER BY week_start)          AS running_total_orders
FROM weekly
ORDER BY week_start;

-- name: 8. When do buyers tap? Time of day, weekdays against weekends
SELECT CASE WHEN tap_hour < 12 THEN '1. Morning (before 12)'
            WHEN tap_hour < 17 THEN '2. Afternoon (12-5 PM)'
            WHEN tap_hour < 21 THEN '3. Evening (5-9 PM)'
            ELSE '4. Night (9 PM+)' END                          AS time_of_day,
       SUM(strftime('%w', tap_date) NOT IN ('0', '6'))            AS weekday_taps,
       SUM(strftime('%w', tap_date) IN ('0', '6'))                AS weekend_taps,
       printf('%.0f%%', 100.0 * COUNT(*) / SUM(COUNT(*)) OVER ()) AS share
FROM taps
GROUP BY 1
ORDER BY 1;
