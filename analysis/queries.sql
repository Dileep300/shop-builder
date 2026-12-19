-- queries.sql
-- Questions a seller would ask, answered in SQL (SQLite dialect).
-- Tables (loaded from data/ by run_analysis.py):
--   products(product_id, name, brand, year, condition, price, status)
--   events(event_id, session_id, event_date, source, event_type, product_id)
--     event_type: visit, view, save, cart, message, share
-- The data is SAMPLE data (see make_sample_data.py): the shop is not online yet.
-- Each query starts with a line "-- name: <title>" so run_analysis.py can label it.

-- name: 1. Funnel: how many visitors reach each step?
WITH per_session AS (
  SELECT session_id,
         MAX(event_type = 'view')    AS viewed,
         MAX(event_type = 'cart')    AS carted,
         MAX(event_type = 'message') AS messaged
  FROM events
  GROUP BY session_id
)
SELECT 'Visited'          AS step, COUNT(*)      AS visitors, '100%' AS of_all_visitors FROM per_session
UNION ALL
SELECT 'Opened a product', SUM(viewed),   printf('%.1f%%', 100.0 * SUM(viewed)   / COUNT(*)) FROM per_session
UNION ALL
SELECT 'Added to cart',    SUM(carted),   printf('%.1f%%', 100.0 * SUM(carted)   / COUNT(*)) FROM per_session
UNION ALL
SELECT 'Sent a message',   SUM(messaged), printf('%.1f%%', 100.0 * SUM(messaged) / COUNT(*)) FROM per_session;

-- name: 2. Which traffic source brings buyers, not just visitors?
WITH per_session AS (
  SELECT session_id, source, MAX(event_type = 'message') AS messaged
  FROM events
  GROUP BY session_id, source
)
SELECT source,
       COUNT(*)                                        AS visitors,
       printf('%.0f%%', 100.0 * COUNT(*) / SUM(COUNT(*)) OVER ()) AS share_of_visitors,
       SUM(messaged)                                   AS messages,
       printf('%.1f%%', 100.0 * SUM(messaged) / COUNT(*)) AS visit_to_message
FROM per_session
GROUP BY source
ORDER BY SUM(messaged) * 1.0 / COUNT(*) DESC;

-- name: 3. Product performance, ranked by messages
SELECT p.name,
       p.price,
       p.status,
       SUM(e.event_type = 'view')    AS views,
       SUM(e.event_type = 'cart')    AS carts,
       SUM(e.event_type = 'message') AS messages,
       printf('%.1f%%', 100.0 * SUM(e.event_type = 'message') / NULLIF(SUM(e.event_type = 'view'), 0)) AS view_to_message,
       RANK() OVER (ORDER BY SUM(e.event_type = 'message') DESC) AS rank_by_messages
FROM products p
LEFT JOIN events e ON e.product_id = p.product_id
GROUP BY p.product_id
ORDER BY rank_by_messages;

-- name: 4. Do cheaper watches convert better? (price bands)
SELECT CASE WHEN p.price < 200 THEN 'Under $200'
            WHEN p.price < 300 THEN '$200 to $299'
            ELSE '$300 and up' END AS price_band,
       COUNT(DISTINCT p.product_id)  AS products,
       SUM(e.event_type = 'view')    AS views,
       SUM(e.event_type = 'message') AS messages,
       printf('%.1f%%', 100.0 * SUM(e.event_type = 'message') / SUM(e.event_type = 'view')) AS view_to_message
FROM products p
JOIN events e ON e.product_id = p.product_id
GROUP BY price_band
ORDER BY MIN(p.price);

-- name: 5. Weekends vs weekdays (average visitors per day)
WITH daily AS (
  SELECT event_date,
         CASE WHEN strftime('%w', event_date) IN ('0', '6') THEN 'Weekend' ELSE 'Weekday' END AS day_kind,
         COUNT(*) AS visitors
  FROM events
  WHERE event_type = 'visit'
  GROUP BY event_date
)
SELECT day_kind, COUNT(*) AS days, ROUND(AVG(visitors), 1) AS avg_visitors_per_day
FROM daily
GROUP BY day_kind;

-- name: 6. Week by week: visitors, messages and change from last week
WITH weekly AS (
  SELECT strftime('%Y-W%W', event_date)  AS week,
         MIN(event_date)                 AS starts,
         COUNT(DISTINCT event_date)      AS days,
         SUM(event_type = 'visit')       AS visitors,
         SUM(event_type = 'message')     AS messages
  FROM events
  GROUP BY week
)
SELECT week, starts, days, visitors, messages,
       visitors - LAG(visitors) OVER (ORDER BY week) AS visitors_change
FROM weekly
WHERE days = 7          -- full weeks only, so the comparison is fair
ORDER BY week;
