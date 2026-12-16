# Restaurant Menu & Order

A small, real menu-and-ordering web app for a restaurant — browse the menu by
category, build an order in the cart, and see a clear price breakdown.
Built in one week as part of a weekly GitHub project series: one small,
professional project every week, a little work every day.

**Stack:** plain HTML, CSS and JavaScript. No build step, no dependencies —
open `index.html` in a browser and it works.

## What works today (Day 4)

- Menu of 14 dishes across Starters, Mains, Burgers, Drinks and Desserts
- Category tabs to filter the menu
- Search dishes by name, description or category (multi-word search works)
- Veg only / Spicy / ★ Popular picks filter chips — combine them with search
  and category tabs; a result count and a friendly empty state with a
  "Clear search & filters" button keep it obvious what is showing
- ★ Popular badge on the five best-selling dishes
- Veg / Spicy badges on dishes
- Cart with add, quantity +/−, remove and clear
- Subtotal, 5% tax and grand total, updated live
- Cart is saved in the browser (`localStorage`), so a refresh keeps your order
- Checkout form: name, phone, table number or delivery address, optional notes
- Delivery fee $2.50, free on orders of $30+; the cart total updates live and
  tells you how much more you need for free delivery
- Place order with inline validation (bad fields are marked and explained),
  then a confirmation summary: order number (EO-001, EO-002, …), items,
  totals, table/delivery details and an estimated time
- Placed orders are saved in the browser (`localStorage`)
- Orders & kitchen view: every placed order as a card (newest first) with
  customer, table/delivery details, items, notes and total
- Order status flow for the kitchen — New → Preparing → Ready → Completed,
  or Cancel — saved in the browser, so a refresh keeps the kitchen state;
  completed/cancelled orders stay in history with no further actions
- Status filter chips with counts (All / New / Preparing / Ready /
  Completed / Cancelled) and a summary line: total orders, active orders
  and revenue with cancelled orders excluded

## Week plan

- [x] Day 1 — Setup + README, menu with category tabs, cart with totals
- [x] Day 2 — Search dishes, veg/spicy filters, popular picks
- [x] Day 3 — Checkout form (name, phone, table or delivery) and place order
- [x] Day 4 — Order history and kitchen view with order status
- [ ] Day 5 — UI polish, mobile responsive, validation
- [ ] Day 6 — Demo data and final README
- [ ] Day 7 — Final test, fix bugs, mark complete

## Project structure

```
index.html   Page layout: header, menu, cart
styles.css   All styling
app.js       Menu data, search + filters, cart, checkout, orders + kitchen
```

## Run it

Open `index.html` in any modern browser. That's it.
