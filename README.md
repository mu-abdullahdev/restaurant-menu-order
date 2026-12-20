# Restaurant Menu & Order

A small, real menu-and-ordering web app for a restaurant — browse the menu,
build an order in the cart, check out for a table or delivery, and manage
placed orders in a kitchen view. Built in one week as part of a weekly
GitHub project series: one small, professional project every week, a little
work every day.

**Stack:** plain HTML, CSS and JavaScript. No build step, no dependencies —
open `index.html` in a browser and it works. The demo restaurant is
"Ember & Oak"; swap the menu data in `app.js` to make it your own.

## Try the demo

Open `index.html`, scroll to **Try it out** and click **Load demo orders**.
Six sample orders appear in the kitchen view — table and delivery orders in
every status (New, Preparing, Ready, Completed, Cancelled) — so you can try
moving an order along, filtering by status, and watching the revenue summary
update. **Clear demo orders** removes only the samples; orders you placed
yourself are always kept, and loading again replaces the samples instead of
duplicating them.

## Features

- Menu of 14 dishes across Starters, Mains, Burgers, Drinks and Desserts,
  with category tabs
- Search dishes by name, description or category (multi-word search works)
- Veg only / Spicy / ★ Popular picks filter chips — combine them with search
  and category tabs; a result count and a friendly empty state with a
  "Clear search & filters" button keep it obvious what is showing
- ★ Popular badge on the five best-selling dishes; Veg / Spicy badges
- Cart with add, quantity +/−, remove and clear, plus "Added ✓" feedback
- Subtotal, delivery fee, 5% tax and grand total, updated live
- Checkout form: name, phone, table number (1–99) or delivery address
  (house number required), optional notes — with inline validation, field
  hints, `aria-invalid` on bad fields, and an error message that clears as
  you fix the fields
- Delivery fee $2.50, free on orders of $30+; the cart tells you how much
  more you need for free delivery
- Place order and get a confirmation summary: order number (EO-001,
  EO-002, …), items, totals, table/delivery details and an estimated time
- Orders & kitchen view: every placed order as a card (newest first) with
  customer, table/delivery details, items, notes and total
- Order status flow for the kitchen — New → Preparing → Ready → Completed,
  or Cancel — forward-only, with completed/cancelled orders kept in history
- Status filter chips with counts (All / New / Preparing / Ready /
  Completed / Cancelled) and a summary line: total orders, active orders
  and revenue with cancelled orders excluded
- Demo data: load/clear six sample orders (tagged with a Demo badge)
  without touching your own orders
- Mobile friendly: sticky "View order" bar with item count and total,
  horizontally scrollable category tabs, 44px tap targets, 16px inputs
  (no iOS zoom), full-width kitchen actions, reduced-motion support
- Everything is saved in the browser (`localStorage`) — cart, placed orders
  and kitchen status all survive a refresh. There is no backend, so data
  lives on the device where the page was opened.

## How to use

1. Browse the menu, or search/filter to find a dish.
2. Click **Add to order** and adjust quantities in the cart.
3. Fill in checkout — your name, phone, and a table number or delivery
   address — then **Place order**.
4. The order appears in **Orders & kitchen** below, where staff move it
   from New → Preparing → Ready → Completed (or cancel it).

## Week plan

- [x] Day 1 — Setup + README, menu with category tabs, cart with totals
- [x] Day 2 — Search dishes, veg/spicy filters, popular picks
- [x] Day 3 — Checkout form (name, phone, table or delivery) and place order
- [x] Day 4 — Order history and kitchen view with order status
- [x] Day 5 — UI polish, mobile responsive, validation
- [x] Day 6 — Demo data and final README
- [x] Day 7 — Final test, fix bugs, mark complete

**Week 3 complete.** Final test fixes: `[hidden]` now always wins over the
grid/flex layouts (the checkout form and the table/address fields could
stay visible when they should hide), table "0" is rejected and "07" is
normalised to table 7, phone numbers like "(0300) 1234567" are accepted,
and corrupt saved orders are cleaned up instead of rendering `NaN` in the
kitchen view.

## Project structure

```
index.html   Page layout: header, menu, cart + checkout, demo card, kitchen view
styles.css   All styling, including the mobile layout
app.js       Menu data, search + filters, cart, checkout, orders + kitchen, demo data
```

## Run it

Open `index.html` in any modern browser. That's it.
