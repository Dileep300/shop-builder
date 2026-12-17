# LATER: changes needed for the real version

Each item: why, what must change, how hard.

## 1. Login for sellers
- **Why:** Right now data lives in one browser. A real seller needs to open their shop from any device.
- **Must change:** Add accounts (email login), and send saved data to a server instead of only the browser.
- **Difficulty:** Medium.

## 2. Database
- **Why:** Browser storage is about 5 MB and can be wiped by the user.
- **Must change:** Replace the code in the one storage file with calls to a database. The rest of the app should not need to change (this is why storage lives in one place).
- **Difficulty:** Medium.

## 3. A public link per seller
- **Why:** Buyers need a link like `site.com/their-shop`. Today the shop only exists inside the seller's browser.
- **Must change:** Store shops on a server, and add a page that loads a shop by its name or id.
- **Difficulty:** Medium to hard (needs a server or a backend service).

## 4. Photo storage
- **Why:** Photos are shrunk and kept inside browser storage in the demo.
- **Must change:** Upload photos to a file storage service and save only the link.
- **Difficulty:** Medium.

## 5. Payments
- **Why:** Buyers message the seller today. Online payment would remove the back-and-forth.
- **Must change:** Add a payment provider, orders, and tax/refund rules.
- **Difficulty:** Hard.

## 6. Other currencies and languages
- **Why:** The demo is dollars and English only.
- **Must change:** Currency setting per shop; translate screen text.
- **Difficulty:** Easy (currency), medium (languages).

## 7. Instagram pre-filled message
- **Why:** Instagram may not allow a pre-filled DM from a link (to be checked in M5).
- **Must change:** Depends on the official docs; the demo uses a Copy message button.
- **Difficulty:** Easy to hard, depending on what Instagram allows.

## 8. Photo and logo size limits
- **Why:** Photos are shrunk to about 1000 px and stored as text in the browser (about 5 MB total).
- **Must change:** Move to file storage (see item 4); then the limit goes away.
- **Difficulty:** Medium.

## 9. Private data and spam
- **Why:** Once shops are public, sellers' contact details are visible to anyone, and bots may spam them.
- **Must change:** Rate limits and a report button; consider letting sellers hide the phone number behind the Message button.
- **Difficulty:** Medium.
