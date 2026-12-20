"use strict";

const TAX_RATE = 0.05;
const DELIVERY_FEE = 2.5;
const FREE_DELIVERY_FROM = 30;
const CART_KEY = "ember-oak-cart-v1";
const ORDERS_KEY = "ember-oak-orders-v1";

const MENU = [
  { id: "wings", name: "Smoked Chicken Wings", category: "Starters", price: 8.5, desc: "Char-grilled wings tossed in house chilli glaze, served with garlic dip.", spicy: true , popular: true },
  { id: "hummus", name: "Hummus & Warm Pita", category: "Starters", price: 6.0, desc: "Whipped chickpea hummus, olive oil, smoked paprika and toasted pita.", veg: true },
  { id: "soup", name: "Roasted Tomato Soup", category: "Starters", price: 5.5, desc: "Slow-roasted tomatoes and basil, finished with a swirl of cream.", veg: true },
  { id: "steak", name: "Ember Grilled Steak", category: "Mains", price: 18.0, desc: "28-day aged steak, pepper sauce, crispy potatoes and seasonal greens." , popular: true },
  { id: "chicken", name: "Herb Roast Chicken", category: "Mains", price: 13.5, desc: "Half chicken marinated overnight, lemon-herb butter and house rice." },
  { id: "pasta", name: "Creamy Alfredo Pasta", category: "Mains", price: 11.0, desc: "Parmesan cream sauce, grilled mushrooms and cracked black pepper.", veg: true },
  { id: "salmon", name: "Pan-Seared Salmon", category: "Mains", price: 16.5, desc: "Crisp-skin salmon, garlic greens and a light citrus butter sauce." },
  { id: "burger", name: "Oak Smash Burger", category: "Burgers", price: 10.5, desc: "Double smashed beef, cheddar, pickles and secret sauce in a brioche bun." , popular: true },
  { id: "veg-burger", name: "Garden Veggie Burger", category: "Burgers", price: 9.0, desc: "Grilled vegetable patty, avocado spread and crunchy slaw.", veg: true },
  { id: "zinger", name: "Spicy Crispy Burger", category: "Burgers", price: 9.5, desc: "Crispy fried chicken thigh, chilli mayo and shredded lettuce.", spicy: true },
  { id: "lemonade", name: "Fresh Mint Lemonade", category: "Drinks", price: 3.5, desc: "Hand-pressed lemons, fresh mint and lightly sparkling water.", veg: true , popular: true },
  { id: "coffee", name: "Iced Spanish Latte", category: "Drinks", price: 4.5, desc: "Double espresso over sweetened milk and ice.", veg: true },
  { id: "brownie", name: "Warm Chocolate Brownie", category: "Desserts", price: 5.0, desc: "Fudgy brownie served warm with vanilla ice cream.", veg: true , popular: true },
  { id: "cheesecake", name: "Baked Cheesecake", category: "Desserts", price: 6.5, desc: "Classic baked cheesecake with a seasonal berry topping.", veg: true },
];

let activeCategory = "All";
let searchText = "";
const activeFilters = { veg: false, spicy: false, popular: false };
let cart = loadCart();
const ORDER_STATUSES = ["New", "Preparing", "Ready", "Completed", "Cancelled"];
const NEXT_STATUS = { New: "Preparing", Preparing: "Ready", Ready: "Completed" };
const NEXT_LABEL = { New: "Start preparing", Preparing: "Mark ready", Ready: "Complete order" };
let activeOrderFilter = "All";

const $ = (id) => document.getElementById(id);
const money = (n) => "$" + n.toFixed(2);
const dishById = (id) => MENU.find((d) => d.id === id);
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
    const clean = {};
    Object.entries(raw).forEach(([id, qty]) => {
      if (dishById(id) && Number.isInteger(qty) && qty > 0) clean[id] = Math.min(qty, 99);
    });
    return clean;
  } catch { return {}; }
}

function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* private mode */ }
}

function categories() {
  return ["All", ...new Set(MENU.map((d) => d.category))];
}

function renderTabs() {
  $("categoryTabs").innerHTML = categories().map((c) =>
    `<button type="button" class="tab${c === activeCategory ? " active" : ""}" data-category="${c}">${c}</button>`
  ).join("");
  document.querySelectorAll("[data-category]").forEach((btn) => {
    btn.addEventListener("click", () => { activeCategory = btn.dataset.category; renderTabs(); renderMenu(); });
  });
}

function badges(dish) {
  const list = [`<span class="badge">${dish.category}</span>`];
  if (dish.popular) list.push('<span class="badge popular">★ Popular</span>');
  if (dish.veg) list.push('<span class="badge veg">Veg</span>');
  if (dish.spicy) list.push('<span class="badge spicy">Spicy</span>');
  return list.join("");
}

function visibleDishes() {
  const q = searchText.trim().toLowerCase();
  return MENU.filter((d) => {
    if (activeCategory !== "All" && d.category !== activeCategory) return false;
    if (activeFilters.veg && !d.veg) return false;
    if (activeFilters.spicy && !d.spicy) return false;
    if (activeFilters.popular && !d.popular) return false;
    if (q) {
      const haystack = `${d.name} ${d.desc} ${d.category}`.toLowerCase();
      if (!q.split(/\s+/).every((word) => haystack.includes(word))) return false;
    }
    return true;
  });
}

function filtersActive() {
  return Boolean(searchText.trim()) || activeFilters.veg || activeFilters.spicy || activeFilters.popular;
}

function renderMenu() {
  const items = visibleDishes();
  $("menuEmpty").hidden = items.length > 0;
  $("menuGrid").hidden = items.length === 0;
  $("resultCount").textContent = filtersActive() || activeCategory !== "All"
    ? `Showing ${items.length} of ${MENU.length} dishes`
    : `${MENU.length} dishes — tap ★ Popular picks for our best sellers`;
  $("menuGrid").innerHTML = items.map((d) => `
    <article class="dish">
      <div class="dish-top"><h3>${d.name}</h3><span class="price">${money(d.price)}</span></div>
      <div class="badges">${badges(d)}</div>
      <p>${d.desc}</p>
      <button type="button" class="add-btn" data-add="${d.id}">Add to order</button>
    </article>`).join("");
  document.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      changeQty(btn.dataset.add, 1);
      const label = btn.textContent;
      btn.textContent = "Added ✓";
      btn.classList.add("added");
      setTimeout(() => { btn.textContent = label; btn.classList.remove("added"); }, 900);
    });
  });
}

function changeQty(id, delta) {
  if (!dishById(id)) return;
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  if (cart[id] > 99) cart[id] = 99;
  saveCart();
  renderCart();
}

function orderType() {
  const picked = document.querySelector('input[name="orderType"]:checked');
  return picked ? picked.value : "table";
}

function cartTotals() {
  const subtotal = Object.entries(cart).reduce((sum, [id, qty]) => sum + dishById(id).price * qty, 0);
  const delivery = orderType() === "delivery" && subtotal > 0 && subtotal < FREE_DELIVERY_FROM
    ? DELIVERY_FEE : 0;
  const tax = subtotal * TAX_RATE;
  return { subtotal, delivery, tax, total: subtotal + delivery + tax,
    count: Object.values(cart).reduce((a, b) => a + b, 0) };
}

function renderCart() {
  const entries = Object.entries(cart);
  $("cartItems").innerHTML = entries.map(([id, qty]) => {
    const d = dishById(id);
    return `<div class="cart-row">
      <div><div class="name">${d.name}</div><div class="each">${money(d.price)} each</div></div>
      <div class="qty">
        <button type="button" data-dec="${id}" aria-label="Remove one ${d.name}">−</button>
        <strong>${qty}</strong>
        <button type="button" data-inc="${id}" aria-label="Add one ${d.name}">+</button>
      </div>
      <div class="line-total">${money(d.price * qty)}</div>
    </div>`;
  }).join("");
  document.querySelectorAll("[data-inc]").forEach((b) => b.addEventListener("click", () => changeQty(b.dataset.inc, 1)));
  document.querySelectorAll("[data-dec]").forEach((b) => b.addEventListener("click", () => changeQty(b.dataset.dec, -1)));

  const t = cartTotals();
  $("cartEmpty").style.display = entries.length ? "none" : "block";
  $("cartTotals").style.display = entries.length ? "grid" : "none";
  $("clearCartBtn").style.visibility = entries.length ? "visible" : "hidden";
  $("subTotal").textContent = money(t.subtotal);
  $("deliveryRow").hidden = orderType() !== "delivery";
  $("deliveryTotal").textContent = t.delivery ? money(t.delivery) : "Free";
  $("taxTotal").textContent = money(t.tax);
  $("grandTotal").textContent = money(t.total);
  $("placeOrderBtn").disabled = entries.length === 0;
  const bar = $("mobileCartBar");
  if (bar) {
    bar.hidden = entries.length === 0;
    $("mobileCartText").textContent = `View order · ${t.count} item${t.count === 1 ? "" : "s"}`;
    $("mobileCartTotal").textContent = money(t.total);
  }
  $("cartNote").textContent = entries.length
    ? `${t.count} item${t.count === 1 ? "" : "s"} in your order.` +
      (orderType() === "delivery" && t.delivery
        ? ` Add ${money(FREE_DELIVERY_FROM - t.subtotal)} more for free delivery.` : "")
    : "Add a dish, then fill in checkout to place your order.";
}

function syncFilterButtons() {
  [["vegFilter", "veg"], ["spicyFilter", "spicy"], ["popularFilter", "popular"]].forEach(([id, key]) => {
    $(id).classList.toggle("active", activeFilters[key]);
    $(id).setAttribute("aria-pressed", String(activeFilters[key]));
  });
}

function clearFilters() {
  searchText = "";
  $("searchInput").value = "";
  activeFilters.veg = activeFilters.spicy = activeFilters.popular = false;
  activeCategory = "All";
  syncFilterButtons();
  renderTabs();
  renderMenu();
}

function loadOrders() {
  try {
    const raw = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter((o) => o && typeof o.id === "string" && Array.isArray(o.items))
      .map((o) => ({
        ...o,
        status: ORDER_STATUSES.includes(o.status) ? o.status : "New",
        // Drop corrupt line items so the kitchen view never renders NaN.
        items: o.items.filter((i) => i && typeof i.name === "string" &&
          Number.isFinite(i.price) && i.price >= 0 &&
          Number.isInteger(i.qty) && i.qty > 0),
        total: Number.isFinite(o.total) ? o.total : 0,
      }))
      .filter((o) => o.items.length > 0);
  } catch { return []; }
}

function nextOrderId(orders) {
  const highest = orders.reduce((max, o) => {
    const n = parseInt(String(o.id).replace(/^EO-/, ""), 10);
    return Number.isInteger(n) ? Math.max(max, n) : max;
  }, 0);
  return "EO-" + String(highest + 1).padStart(3, "0");
}

function orderTime(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" :
    d.toLocaleString([], { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function visibleOrders(orders) {
  const sorted = [...orders].sort((a, b) => String(b.placedAt).localeCompare(String(a.placedAt)));
  return activeOrderFilter === "All" ? sorted
    : sorted.filter((o) => o.status === activeOrderFilter);
}

function renderOrders() {
  const orders = loadOrders();
  const counts = Object.fromEntries(ORDER_STATUSES.map((st) =>
    [st, orders.filter((o) => o.status === st).length]));
  const active = counts.New + counts.Preparing + counts.Ready;
  const revenue = orders.filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  $("ordersSummary").textContent = orders.length
    ? `${orders.length} order${orders.length === 1 ? "" : "s"} · ${active} active in the kitchen · ${money(revenue)} total (cancelled excluded)`
    : "No orders yet. Placed orders will appear here for the kitchen.";

  $("orderFilters").innerHTML = ["All", ...ORDER_STATUSES].map((st) => {
    const n = st === "All" ? orders.length : counts[st];
    return `<button type="button" class="chip${st === activeOrderFilter ? " active" : ""}"
      data-order-filter="${st}" aria-pressed="${st === activeOrderFilter}">${st} (${n})</button>`;
  }).join("");
  document.querySelectorAll("[data-order-filter]").forEach((btn) =>
    btn.addEventListener("click", () => { activeOrderFilter = btn.dataset.orderFilter; renderOrders(); }));

  const shown = visibleOrders(orders);
  $("ordersEmpty").hidden = shown.length > 0;
  $("ordersGrid").hidden = shown.length === 0;
  $("ordersGrid").innerHTML = shown.map((o) => {
    const where = o.type === "delivery"
      ? `Delivery · ${escapeHtml(o.address || "")}`
      : `Table ${escapeHtml(o.table || "—")}`;
    const done = o.status === "Completed" || o.status === "Cancelled";
    return `<article class="order-card${done ? " is-done" : ""}">
      <div class="order-top"><h3>${escapeHtml(o.id)}${o.demo ? ' <span class="badge demo">Demo</span>' : ""}</h3>
        <span class="status ${o.status.toLowerCase()}">${o.status}</span></div>
      <div class="order-meta">${escapeHtml(o.customer?.name || "Guest")} · ${escapeHtml(o.customer?.phone || "")}<br>
        ${where}${orderTime(o.placedAt) ? ` · ${orderTime(o.placedAt)}` : ""}</div>
      <div class="order-items">
        ${o.items.map((i) => `<div><span>${i.qty} × ${escapeHtml(i.name)}</span><strong>${money(i.price * i.qty)}</strong></div>`).join("")}
      </div>
      ${o.notes ? `<div class="order-meta">Note: ${escapeHtml(o.notes)}</div>` : ""}
      <div class="order-total"><span>Total</span><strong>${money(Number(o.total) || 0)}</strong></div>
      ${done ? "" : `<div class="order-actions">
        <button type="button" class="add-btn" data-advance="${escapeHtml(o.id)}">${NEXT_LABEL[o.status]}</button>
        <button type="button" class="cancel-btn" data-cancel-order="${escapeHtml(o.id)}">Cancel order</button>
      </div>`}
    </article>`;
  }).join("");
  document.querySelectorAll("[data-advance]").forEach((btn) =>
    btn.addEventListener("click", () => updateOrderStatus(btn.dataset.advance, NEXT_STATUS[loadOrders().find((o) => o.id === btn.dataset.advance)?.status])));
  document.querySelectorAll("[data-cancel-order]").forEach((btn) =>
    btn.addEventListener("click", () => updateOrderStatus(btn.dataset.cancelOrder, "Cancelled")));
}

function updateOrderStatus(id, status) {
  if (!ORDER_STATUSES.includes(status)) return false;
  const orders = loadOrders();
  const order = orders.find((o) => o.id === id);
  if (!order || order.status === "Completed" || order.status === "Cancelled") return false;
  // Kitchen flow only moves forward (or cancels) — no skipping or going back.
  if (status !== "Cancelled" && NEXT_STATUS[order.status] !== status) return false;
  order.status = status;
  order.statusUpdatedAt = new Date().toISOString();
  saveOrders(orders);
  renderOrders();
  return true;
}

function saveOrders(orders) {
  try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch { /* private mode */ }
}

function syncOrderTypeFields() {
  const delivery = orderType() === "delivery";
  $("tableField").hidden = delivery;
  $("addressField").hidden = !delivery;
  renderCart();
}

function validateCheckout() {
  const name = $("customerName").value.trim();
  const phone = $("customerPhone").value.trim();
  const type = orderType();
  const table = $("tableNumber").value.trim();
  const address = $("deliveryAddress").value.trim();
  const problems = [];
  if (!/[A-Za-z]/.test(name) || name.length < 2) problems.push(["customerName", "Please enter your name."]);
  const digits = phone.replace(/\D/g, "");
  if (!/^[+\d(][\d\s\-()]*$/.test(phone) || digits.length < 7 || digits.length > 15) {
    problems.push(["customerPhone", "Please enter a valid phone number (7–15 digits)."]);
  }
  // Tables are 1–99: "0"/"00" are not tables, and "07" means table 7.
  const tableNo = /^\d{1,2}$/.test(table) ? String(parseInt(table, 10)) : "";
  if (type === "table" && (tableNo === "" || tableNo === "0")) {
    problems.push(["tableNumber", "Please enter your table number (1–99)."]);
  }
  if (type === "delivery" && (address.length < 8 || !/[A-Za-z]/.test(address) || !/\d/.test(address))) {
    problems.push(["deliveryAddress", "Please enter your full delivery address, including the house number."]);
  }
  return { problems, name, phone, type, table: tableNo, address, notes: $("orderNotes").value.trim() };
}

function placeOrder(event) {
  event.preventDefault();
  if (!Object.keys(cart).length) return;
  const v = validateCheckout();
  ["customerName", "customerPhone", "tableNumber", "deliveryAddress"].forEach((id) => {
    const bad = v.problems.some(([field]) => field === id);
    $(id).classList.toggle("field-error", bad);
    $(id).setAttribute("aria-invalid", String(bad));
  });
  const errorBox = $("checkoutError");
  if (v.problems.length) {
    errorBox.textContent = v.problems[0][1];
    errorBox.hidden = false;
    $(v.problems[0][0]).focus();
    return;
  }
  errorBox.hidden = true;

  const orders = loadOrders();
  const t = cartTotals();
  const order = {
    id: nextOrderId(orders),
    items: Object.entries(cart).map(([id, qty]) => {
      const d = dishById(id);
      return { id, name: d.name, price: d.price, qty };
    }),
    subtotal: t.subtotal, delivery: t.delivery, tax: t.tax, total: t.total,
    customer: { name: v.name, phone: v.phone },
    type: v.type,
    table: v.type === "table" ? v.table : "",
    address: v.type === "delivery" ? v.address : "",
    notes: v.notes,
    status: "New",
    placedAt: new Date().toISOString(),
  };
  orders.push(order);
  saveOrders(orders);
  cart = {};
  saveCart();
  renderCart();
  renderOrders();
  renderOrderSummary(order);
}

function renderOrderSummary(order) {
  const where = order.type === "delivery"
    ? `Delivery to ${escapeHtml(order.address)} · about 40–50 minutes`
    : `Table ${escapeHtml(order.table)} · about 20–30 minutes`;
  $("orderSummary").innerHTML = `
    <h4>✓ Order placed — ${order.id}</h4>
    <p>Thanks, ${escapeHtml(order.customer.name)}. ${where}. We will call
      ${escapeHtml(order.customer.phone)} if anything comes up.</p>
    <div class="summary-items">
      ${order.items.map((i) => `<div><span>${i.qty} × ${escapeHtml(i.name)}</span><strong>${money(i.price * i.qty)}</strong></div>`).join("")}
      ${order.delivery ? `<div><span>Delivery</span><strong>${money(order.delivery)}</strong></div>` : ""}
      <div><span>Tax (5%)</span><strong>${money(order.tax)}</strong></div>
      <div class="grand"><span>Total</span><strong>${money(order.total)}</strong></div>
    </div>
    ${order.notes ? `<p class="summary-notes">Note: ${escapeHtml(order.notes)}</p>` : ""}
    <button type="button" class="add-btn" id="newOrderBtn">Start a new order</button>`;
  $("orderSummary").hidden = false;
  $("checkoutForm").hidden = true;
  $("newOrderBtn").addEventListener("click", () => {
    $("orderSummary").hidden = true;
    $("checkoutForm").hidden = false;
    $("checkoutForm").reset();
    syncOrderTypeFields();
  });
  $("orderSummary").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---- Day 6: demo data ----------------------------------------------------
// Sample orders so a first-time visitor can see the kitchen view working.
// Every demo order is tagged demo:true, so clearing removes only these —
// real orders the visitor placed are always kept.

function demoOrder(base, minutesAgo, fields) {
  const items = fields.items.map(([id, qty]) => {
    const d = dishById(id);
    return { id, name: d.name, price: d.price, qty };
  });
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const delivery = fields.type === "delivery" && subtotal < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0;
  const tax = subtotal * TAX_RATE;
  return {
    ...fields,
    items,
    subtotal, delivery, tax, total: subtotal + delivery + tax,
    demo: true,
    placedAt: new Date(base - minutesAgo * 60 * 1000).toISOString(),
  };
}

function buildDemoOrders(existing) {
  const now = Date.now();
  const samples = [
    [8, { customer: { name: "Ahmed Raza", phone: "0300 1234567" }, type: "table", table: "7", address: "",
      notes: "Less spicy, please.", status: "New",
      items: [["wings", 1], ["burger", 2], ["lemonade", 2]] }],
    [24, { customer: { name: "Fatima Noor", phone: "0321 7654321" }, type: "delivery", table: "",
      address: "12 Main Street, Gulberg", notes: "", status: "Preparing",
      items: [["pasta", 1], ["soup", 1], ["brownie", 1]] }],
    [41, { customer: { name: "Bilal Hussain", phone: "0333 9876543" }, type: "table", table: "3", address: "",
      notes: "Steak medium rare.", status: "Ready",
      items: [["steak", 1], ["coffee", 1]] }],
    [95, { customer: { name: "Ayesha Khan", phone: "0345 5550123" }, type: "delivery", table: "",
      address: "48 Garden Road, Model Town", notes: "Ring the bell twice.", status: "Completed",
      items: [["chicken", 2], ["hummus", 1], ["lemonade", 2], ["cheesecake", 1]] }],
    [150, { customer: { name: "Ahmed Raza", phone: "0300 1234567" }, type: "table", table: "12", address: "",
      notes: "", status: "Completed",
      items: [["zinger", 1], ["coffee", 1]] }],
    [210, { customer: { name: "Usman Tariq", phone: "0312 4448899" }, type: "delivery", table: "",
      address: "5 Canal View, Johar Town", notes: "", status: "Cancelled",
      items: [["salmon", 1], ["soup", 2]] }],
  ];
  // Number demo orders after the highest real order, so ids never collide
  // with an order the visitor placed themselves.
  let next = parseInt(nextOrderId(existing).replace(/^EO-/, ""), 10);
  return samples.map(([minutesAgo, fields]) =>
    demoOrder(now, minutesAgo, { id: "EO-" + String(next++).padStart(3, "0"), ...fields }));
}

function loadDemoData() {
  const real = loadOrders().filter((o) => !o.demo);
  const demo = buildDemoOrders(real);
  saveOrders([...real, ...demo]);
  renderOrders();
  $("demoStatus").textContent =
    `Loaded ${demo.length} demo orders — scroll down to the kitchen view and try moving one along. ` +
    "Loading again replaces the demo orders instead of duplicating them.";
  return demo.length;
}

function clearDemoData() {
  const orders = loadOrders();
  const real = orders.filter((o) => !o.demo);
  const removed = orders.length - real.length;
  saveOrders(real);
  renderOrders();
  $("demoStatus").textContent = removed
    ? `Cleared ${removed} demo order${removed === 1 ? "" : "s"}. Your own orders were kept.`
    : "There are no demo orders to clear.";
  return removed;
}

$("loadDemoBtn").addEventListener("click", loadDemoData);
$("clearDemoBtn").addEventListener("click", clearDemoData);
$("searchInput").addEventListener("input", (e) => { searchText = e.target.value; renderMenu(); });
[["vegFilter", "veg"], ["spicyFilter", "spicy"], ["popularFilter", "popular"]].forEach(([id, key]) => {
  $(id).addEventListener("click", () => {
    activeFilters[key] = !activeFilters[key];
    syncFilterButtons();
    renderMenu();
  });
});
$("clearFiltersBtn").addEventListener("click", clearFilters);
$("clearCartBtn").addEventListener("click", () => { cart = {}; saveCart(); renderCart(); });
document.querySelectorAll('input[name="orderType"]').forEach((radio) =>
  radio.addEventListener("change", syncOrderTypeFields));
$("checkoutForm").addEventListener("submit", placeOrder);
["customerName", "customerPhone", "tableNumber", "deliveryAddress"].forEach((id) =>
  $(id).addEventListener("input", () => {
    $(id).classList.remove("field-error");
    $(id).removeAttribute("aria-invalid");
    // Once every marked field is being fixed, drop the stale error banner.
    if (!document.querySelector(".field-error")) $("checkoutError").hidden = true;
  }));

renderTabs();
renderMenu();
renderCart();
renderOrders();
