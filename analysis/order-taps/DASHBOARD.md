# Free dashboard for order taps (Data Studio, formerly Looker Studio)

This turns a seller's order-taps Google Sheet into a dashboard that updates by itself.
Everything here is free: Google Forms, Google Sheets and Data Studio.

> **Name change:** Google renamed Looker Studio back to **Data Studio** in April 2026
> ([Google Cloud blog](https://cloud.google.com/blog/products/data-analytics/looker-studio-is-data-studio)).
> The base version is still free; only "Data Studio Pro" (for teams) is paid. Older guides and job ads still say Looker Studio.
> Menu names below follow [Google's Sheets connector guide](https://docs.cloud.google.com/looker/docs/studio/connect-to-google-sheets);
> Google moves buttons around, so a label may differ slightly.

## Before you start

1. The shop counts taps into your Google Form (Shop Builder editor, step 09, **See which products buyers order**).
2. The form is linked to a sheet (form **Responses** tab, **Link to Sheets**). Its first tab is called **Form Responses 1**,
   with the columns **Timestamp, action, code, channel, cart**.
3. Optional, for product names and prices: in the shop's dashboard press **Download your data**, then in the same
   spreadsheet use **File → Import → Upload → Insert new sheet(s)** with the products CSV. Name that tab **products**.

## 1. Connect the sheet

1. Open Data Studio and sign in with the same Google account.
2. **Create → Data source → Google Sheets**.
3. Pick the spreadsheet and the **Form Responses 1** worksheet. Keep **Use first row as headers** on.
4. Press **Connect**. Check that **Timestamp** is a Date & Time field and **code** is Text.

## 2. Add calculated fields

In the data source, press **Add a field** for each of these:

| Field name | Formula | What it means |
| --- | --- | --- |
| `Asks` | `SUM(CASE WHEN action = "message" THEN 1 ELSE 0 END)` | Taps on a Message button |
| `Order rows` | `SUM(CASE WHEN action = "order" THEN 1 ELSE 0 END)` | Items in sent orders |
| `Orders` | `COUNT_DISTINCT(CASE WHEN action = "order" THEN cart ELSE NULL END)` | Orders sent (one per cart) |
| `App` | `CASE WHEN CONTAINS_TEXT(channel, "instagram") THEN "Instagram" WHEN channel = "whatsapp" THEN "WhatsApp" ELSE "Other" END` | WhatsApp or Instagram |

Then add a **report-level filter** that excludes `action = test`, so your own test rows never count.

## 3. Build the page (about 15 minutes)

| Chart | Set up | Answers |
| --- | --- | --- |
| 3 scorecards | Metrics `Asks`, `Orders`, `Order rows` | How busy was the shop? |
| Bar chart | Dimension `code`, metrics `Order rows` and `Asks`, sort by `Order rows` | Which products do buyers want most? |
| Time series | Dimension `Timestamp` (set to **ISO Year Week**), metrics `Asks` and `Orders` | Is it growing week by week? |
| Pie or donut | Dimension `App`, metric `Orders` | Where do orders come from? |
| Table | Dimensions `code`, `action`, `channel`, metric `Record Count` | The detail, for checking |
| Date range control | Default: last 28 days | Any period you want |

With the **products** tab: **Resource → Manage blends → Add a blend**, left table Form Responses 1, right table
products, join **Left outer** on `code` = `product_code`. Then the bar chart can show `name` and `price` too.

## 4. Share it

**Share → Invite people** as Viewer, or **Share → Manage access → Anyone with the link can view**.
The dashboard reads the sheet each time it opens, so new taps show up without any work.

## No dashboard? Use a formula

In a new tab of the same spreadsheet, this one formula lists products by orders (Google Sheets `QUERY`):

```
=QUERY('Form Responses 1'!A:E, "select C, count(C) where B = 'order' group by C order by count(C) desc label C 'code', count(C) 'orders'", 1)
```

## Privacy

The sheet holds only a time, a product code, the app and a random cart number. No buyer names, phone numbers,
messages or locations are ever sent, so the dashboard can be shared without exposing buyers.
