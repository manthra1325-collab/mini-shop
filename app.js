/* ==========================================================================
   Paper & Desk — Mini E-Commerce App (Vanilla JavaScript)
   State shape: cart is a plain object keyed by product id -> quantity.
     Example: { p1: 2, p4: 1 }
   Safety: all user/product text is inserted via textContent (never innerHTML).
   Persistence: saved to localStorage; loaded safely inside try/catch.
   ========================================================================== */

const STORAGE_KEY = "manthra_mini_shop_cart_v1";
const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_FEE = 40;

// Made-up stationery and desk goods catalog (8 items)
const products = [
  {
    id: "p1",
    name: "Dot Grid Notebook",
    price: 250,
    category: "Stationery",
    image: "images/notebook.jpg",
    alt: "Closed warm cream dot-grid hardcover notebook with a terracotta ribbon bookmark.",
  },
  {
    id: "p2",
    name: "Brass Gel Pen",
    price: 180,
    category: "Pens",
    image: "images/brass-pen.jpg",
    alt: "Sleek brushed brass gel pen resting diagonally on a warm off-white desk.",
  },
  {
    id: "p3",
    name: "Linen Bookmark Set",
    price: 120,
    category: "Accessories",
    image: "images/bookmarks.jpg",
    alt: "Three textured linen bookmarks in forest green, terracotta, and sand with braided tassels.",
  },
  {
    id: "p4",
    name: "Ceramic Pen Cup",
    price: 320,
    category: "Desk",
    image: "images/pen-cup.jpg",
    alt: "Matte cream speckled ceramic desk pen cup holding two minimal wooden pencils.",
  },
  {
    id: "p5",
    name: "Kraft Sticky Notes",
    price: 150,
    category: "Stationery",
    image: "images/sticky-notes.jpg",
    alt: "Tidy stack of kraft paper and sage-tinted sticky note pads fanned slightly.",
  },
  {
    id: "p6",
    name: "Cork Coaster Pair",
    price: 200,
    category: "Desk",
    image: "images/coasters.jpg",
    alt: "Pair of thick round natural cork desk coasters resting slightly overlapped.",
  },
  {
    id: "p7",
    name: "Canvas Pencil Pouch",
    price: 350,
    category: "Accessories",
    image: "images/pencil-pouch.jpg",
    alt: "Zipped olive-forest canvas pencil pouch with a brushed brass zipper pull.",
  },
  {
    id: "p8",
    name: "Metal Binder Clips",
    price: 140,
    category: "Desk",
    image: "images/binder-clips.jpg",
    alt: "Small neat cluster of matte charcoal and brushed-brass metal binder clips.",
  },
];

// Fast lookup helper by product id
const productMap = new Map(products.map((item) => [item.id, item]));

// Cart object keyed by product id -> positive integer quantity
let cart = {};

// Storefront catalog view state
let activeCategory = "All";
let activeSort = "featured";
let toastTimer = null;

// Grab DOM elements once at startup
const categoryFilters = document.getElementById("category-filters");
const sortSelect = document.getElementById("sort-select");
const productGrid = document.getElementById("product-grid");
const productCount = document.getElementById("product-count");

const headerCartCount = document.getElementById("header-cart-count");
const headerCartTotal = document.getElementById("header-cart-total");
const cartCountLabel = document.getElementById("cart-count-label");
const clearCartBtn = document.getElementById("clear-cart-btn");
const emptyCart = document.getElementById("empty-cart");
const cartContent = document.getElementById("cart-content");
const cartBody = document.getElementById("cart-body");
const deliveryHint = document.getElementById("delivery-hint");
const deliveryProgressFill = document.getElementById("delivery-progress-fill");
const summarySubtotal = document.getElementById("summary-subtotal");
const summaryDelivery = document.getElementById("summary-delivery");
const summaryGrand = document.getElementById("summary-grand");
const checkoutBtn = document.getElementById("checkout-btn");

const checkoutDialog = document.getElementById("checkout-dialog");
const dialogItems = document.getElementById("dialog-items");
const dialogSubtotal = document.getElementById("dialog-subtotal");
const dialogDelivery = document.getElementById("dialog-delivery");
const dialogGrand = document.getElementById("dialog-grand");
const dialogCloseX = document.getElementById("dialog-close-x");
const dialogCloseBtn = document.getElementById("dialog-close-btn");

const toast = document.getElementById("toast");
const toastText = document.getElementById("toast-text");
const statusAnnouncement = document.getElementById("status-announcement");
const storageNotice = document.getElementById("storage-notice");

/* ---------- Helpers ---------- */

/**
 * Format a numeric value as Indian Rupees (INR).
 */
function formatINR(amount) {
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });
}

function announce(message) {
  statusAnnouncement.textContent = message;
}

function showToast(message) {
  if (toastTimer) {
    window.clearTimeout(toastTimer);
  }
  toastText.textContent = message;
  toast.hidden = false;
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
    toastTimer = null;
  }, 2800);
}

function showStorageNotice(message) {
  storageNotice.textContent = message;
  storageNotice.hidden = false;
}

/* ---------- Storage: saveCart() & loadCart() ---------- */

/**
 * Save the cart object to localStorage as JSON.
 */
function saveCart() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    showStorageNotice("Browser storage is unavailable. Cart changes apply only to this session.");
  }
}

/**
 * Load cart data from localStorage safely.
 * Ignores corrupted JSON, non-objects, arrays, unknown product IDs,
 * and non-positive or non-numeric quantities.
 */
function loadCart() {
  let raw = null;

  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    cart = {};
    showStorageNotice("Browser storage is unavailable. Starting with an empty cart.");
    return;
  }

  if (raw === null) {
    cart = {};
    return;
  }

  try {
    const parsed = JSON.parse(raw);

    // Cart must be a plain object (not null, not an array, not a primitive)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      cart = {};
      showStorageNotice("Saved cart data looked invalid, so your cart was reset.");
      return;
    }

    const cleaned = {};
    let skippedInvalid = false;

    for (const [id, qty] of Object.entries(parsed)) {
      const isValidProduct = productMap.has(id);
      const isValidQty =
        typeof qty === "number" && Number.isInteger(qty) && qty > 0 && qty <= 99;

      if (isValidProduct && isValidQty) {
        cleaned[id] = qty;
      } else {
        skippedInvalid = true;
      }
    }

    cart = cleaned;

    if (skippedInvalid) {
      showStorageNotice("Some invalid entries in saved cart data were ignored.");
    }
  } catch (err) {
    cart = {};
    showStorageNotice("Saved cart data was corrupted, so your cart was reset.");
  }
}

/* ---------- Cart Logic ---------- */

/**
 * Calculate total item count, subtotal, delivery fee, and grand total
 * using Array.prototype.reduce().
 * Delivery fee is ₹40 when 0 < subtotal < 500, otherwise free (₹0).
 */
function totals() {
  const entries = Object.entries(cart);

  const itemCount = entries.reduce((sum, [, qty]) => sum + qty, 0);
  const subtotal = entries.reduce((sum, [id, qty]) => {
    const product = productMap.get(id);
    return product ? sum + product.price * qty : sum;
  }, 0);

  const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
  const grandTotal = subtotal + delivery;

  return { itemCount, subtotal, delivery, grandTotal };
}

/**
 * Add one unit of a product to the cart, persist, and re-render.
 */
function addToCart(id) {
  const product = productMap.get(id);
  if (!product) {
    return;
  }

  const currentQty = cart[id] || 0;
  cart[id] = Math.min(currentQty + 1, 99);

  saveCart();
  render();
  const msg = "Added " + product.name + " to cart.";
  announce(msg + " Quantity is now " + cart[id] + ".");
  showToast(msg);
}

/**
 * Adjust an item's quantity by delta (+1 or -1).
 * Removes the item completely if its new quantity drops to 0 or below.
 */
function changeQuantity(id, delta) {
  const product = productMap.get(id);
  if (!product || !(id in cart)) {
    return;
  }

  const nextQty = cart[id] + delta;
  if (nextQty <= 0) {
    removeItem(id);
    return;
  }

  cart[id] = Math.min(nextQty, 99);
  saveCart();
  render();
  announce(product.name + " quantity updated to " + cart[id] + ".");
}

/**
 * Remove an item from the cart entirely, persist, and re-render.
 */
function removeItem(id) {
  const product = productMap.get(id);
  if (!(id in cart)) {
    return;
  }

  delete cart[id];
  saveCart();
  render();
  if (product) {
    announce("Removed " + product.name + " from cart.");
  }
}

/**
 * Empty the entire cart at once.
 */
function clearCart() {
  cart = {};
  saveCart();
  render();
  announce("Cleared all items from cart.");
}

/* ---------- Catalog Filtering & Sorting ---------- */

function getVisibleProducts() {
  const filtered =
    activeCategory === "All"
      ? [...products]
      : products.filter((item) => item.category === activeCategory);

  if (activeSort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (activeSort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (activeSort === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  return filtered;
}

function renderFilters() {
  const categories = ["All", ...new Set(products.map((item) => item.category))];
  categoryFilters.replaceChildren();

  for (const cat of categories) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = cat === activeCategory ? "filter-pill is-active" : "filter-pill";
    btn.dataset.category = cat;
    btn.setAttribute("aria-pressed", String(cat === activeCategory));
    btn.textContent = cat;
    categoryFilters.appendChild(btn);
  }
}

/**
 * Render product cards matching the active category and sort order.
 * Also displays a subtle "X in cart" pill when an item is in the cart.
 */
function renderProducts() {
  const list = getVisibleProducts();
  productCount.textContent =
    activeCategory === "All"
      ? list.length + " items"
      : list.length + (list.length === 1 ? " item" : " items") + " in " + activeCategory;

  productGrid.replaceChildren();
  const fragment = document.createDocumentFragment();

  for (const product of list) {
    const qtyInCart = cart[product.id] || 0;

    const card = document.createElement("article");
    card.className = "product-card";

    const imgWrap = document.createElement("div");
    imgWrap.className = "product-image-wrap";

    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.alt;
    img.width = 600;
    img.height = 450;
    img.loading = "lazy";
    imgWrap.appendChild(img);

    if (qtyInCart > 0) {
      const badge = document.createElement("span");
      badge.className = "in-cart-pill";
      badge.textContent = qtyInCart + " in cart";
      imgWrap.appendChild(badge);
    }

    const body = document.createElement("div");
    body.className = "product-body";

    const category = document.createElement("p");
    category.className = "category-tag";
    category.textContent = product.category;

    const title = document.createElement("h3");
    title.className = "product-name";
    title.textContent = product.name;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatINR(product.price);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn-primary";
    addBtn.dataset.action = "add";
    addBtn.dataset.id = product.id;
    addBtn.textContent = qtyInCart > 0 ? "Add another" : "Add to cart";
    addBtn.setAttribute("aria-label", "Add " + product.name + " to cart");

    body.appendChild(category);
    body.appendChild(title);
    body.appendChild(price);
    body.appendChild(addBtn);

    card.appendChild(imgWrap);
    card.appendChild(body);
    fragment.appendChild(card);
  }

  productGrid.appendChild(fragment);
}

/* ---------- Main render() ---------- */

/**
 * Rebuild product cart indicators, header badge, cart table,
 * delivery progress bar, totals summary, and empty state from `cart`.
 */
function render() {
  renderFilters();
  renderProducts();

  const { itemCount, subtotal, delivery, grandTotal } = totals();

  headerCartCount.textContent = String(itemCount);
  if (itemCount > 0) {
    headerCartTotal.textContent = formatINR(grandTotal);
    headerCartTotal.hidden = false;
  } else {
    headerCartTotal.textContent = "";
    headerCartTotal.hidden = true;
  }

  cartCountLabel.textContent = itemCount === 1 ? "1 item" : itemCount + " items";
  clearCartBtn.hidden = itemCount === 0;

  if (itemCount === 0) {
    emptyCart.hidden = false;
    cartContent.hidden = true;
    cartBody.replaceChildren();
    return;
  }

  emptyCart.hidden = true;
  cartContent.hidden = false;
  cartBody.replaceChildren();

  const fragment = document.createDocumentFragment();

  for (const [id, qty] of Object.entries(cart)) {
    const product = productMap.get(id);
    if (!product) {
      continue;
    }

    const row = document.createElement("tr");

    // Product column (thumbnail + name + category)
    const itemCell = document.createElement("td");
    itemCell.className = "item-cell";

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const thumb = document.createElement("img");
    thumb.className = "cart-thumb";
    thumb.src = product.image;
    thumb.alt = "";
    thumb.width = 72;
    thumb.height = 54;

    const textWrap = document.createElement("div");
    const nameSpan = document.createElement("span");
    nameSpan.className = "cart-item-name";
    nameSpan.textContent = product.name;

    const catSpan = document.createElement("span");
    catSpan.className = "cart-item-cat";
    catSpan.textContent = product.category;

    textWrap.appendChild(nameSpan);
    textWrap.appendChild(catSpan);
    info.appendChild(thumb);
    info.appendChild(textWrap);
    itemCell.appendChild(info);

    // Unit price column
    const priceCell = document.createElement("td");
    priceCell.className = "num-col";
    priceCell.dataset.label = "Unit price";
    priceCell.textContent = formatINR(product.price);

    // Quantity stepper column
    const qtyCell = document.createElement("td");
    qtyCell.className = "qty-col";
    qtyCell.dataset.label = "Quantity";

    const qtyControl = document.createElement("div");
    qtyControl.className = "qty-control";

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "qty-btn";
    decBtn.dataset.action = "decrease";
    decBtn.dataset.id = id;
    decBtn.textContent = "\u2212";
    decBtn.setAttribute("aria-label", "Decrease quantity of " + product.name);

    const qtyVal = document.createElement("span");
    qtyVal.className = "qty-value";
    qtyVal.textContent = String(qty);

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "qty-btn";
    incBtn.dataset.action = "increase";
    incBtn.dataset.id = id;
    incBtn.textContent = "+";
    incBtn.setAttribute("aria-label", "Increase quantity of " + product.name);

    qtyControl.appendChild(decBtn);
    qtyControl.appendChild(qtyVal);
    qtyControl.appendChild(incBtn);
    qtyCell.appendChild(qtyControl);

    // Line total column
    const lineCell = document.createElement("td");
    lineCell.className = "num-col line-total-text";
    lineCell.dataset.label = "Line total";
    lineCell.textContent = formatINR(product.price * qty);

    // Remove button column
    const actionCell = document.createElement("td");
    actionCell.className = "action-col";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn btn-danger";
    removeBtn.dataset.action = "remove";
    removeBtn.dataset.id = id;
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("aria-label", "Remove " + product.name + " from cart");

    actionCell.appendChild(removeBtn);

    row.appendChild(itemCell);
    row.appendChild(priceCell);
    row.appendChild(qtyCell);
    row.appendChild(lineCell);
    row.appendChild(actionCell);
    fragment.appendChild(row);
  }

  cartBody.appendChild(fragment);

  // Totals summary & free delivery progress bar
  summarySubtotal.textContent = formatINR(subtotal);
  summaryDelivery.textContent = delivery === 0 ? "Free" : formatINR(delivery);
  summaryDelivery.className = delivery === 0 ? "delivery-free" : "";
  summaryGrand.textContent = formatINR(grandTotal);

  const progressPct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  deliveryProgressFill.style.width = progressPct + "%";

  if (delivery === 0) {
    deliveryHint.textContent = "You unlocked free delivery!";
  } else {
    const remaining = FREE_DELIVERY_THRESHOLD - subtotal;
    deliveryHint.textContent = "Add " + formatINR(remaining) + " more to unlock free delivery.";
  }
}

/**
 * Populate and open the native <dialog> checkout preview.
 */
function openCheckoutDialog() {
  const { itemCount, subtotal, delivery, grandTotal } = totals();
  if (itemCount === 0) {
    return;
  }

  dialogItems.replaceChildren();
  const fragment = document.createDocumentFragment();

  for (const [id, qty] of Object.entries(cart)) {
    const product = productMap.get(id);
    if (!product) {
      continue;
    }

    const li = document.createElement("li");

    const left = document.createElement("div");
    left.className = "dialog-item-left";

    const thumb = document.createElement("img");
    thumb.className = "dialog-item-thumb";
    thumb.src = product.image;
    thumb.alt = "";
    thumb.width = 50;
    thumb.height = 38;

    const meta = document.createElement("div");
    const nameEl = document.createElement("span");
    nameEl.textContent = product.name;
    const qtyEl = document.createElement("span");
    qtyEl.className = "dialog-item-qty";
    qtyEl.textContent = "Qty: " + qty + " \u00b7 " + formatINR(product.price) + " each";
    meta.appendChild(nameEl);
    meta.appendChild(qtyEl);

    left.appendChild(thumb);
    left.appendChild(meta);

    const right = document.createElement("span");
    right.className = "dialog-item-price";
    right.textContent = formatINR(product.price * qty);

    li.appendChild(left);
    li.appendChild(right);
    fragment.appendChild(li);
  }

  dialogItems.appendChild(fragment);
  dialogSubtotal.textContent = formatINR(subtotal);
  dialogDelivery.textContent = delivery === 0 ? "Free" : formatINR(delivery);
  dialogDelivery.className = delivery === 0 ? "delivery-free" : "";
  dialogGrand.textContent = formatINR(grandTotal);

  if (typeof checkoutDialog.showModal === "function") {
    checkoutDialog.showModal();
  } else {
    checkoutDialog.setAttribute("open", "");
  }
}

function closeCheckoutDialog() {
  if (typeof checkoutDialog.close === "function") {
    checkoutDialog.close();
  } else {
    checkoutDialog.removeAttribute("open");
  }
}

/* ---------- Event Listeners ---------- */

// Category filter pills
categoryFilters.addEventListener("click", (event) => {
  const pill = event.target.closest("button[data-category]");
  if (!pill) {
    return;
  }
  activeCategory = pill.dataset.category;
  render();
});

// Sort dropdown
sortSelect.addEventListener("change", () => {
  activeSort = sortSelect.value;
  render();
});

// Delegated listener for Add to cart buttons
productGrid.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action='add']");
  if (!btn) {
    return;
  }
  addToCart(btn.dataset.id);
});

// Delegated listener for increase, decrease, and remove buttons inside the cart table
cartBody.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) {
    return;
  }

  const { action, id } = btn.dataset;
  if (action === "increase") {
    changeQuantity(id, 1);
  } else if (action === "decrease") {
    changeQuantity(id, -1);
  } else if (action === "remove") {
    removeItem(id);
  }
});

// Clear cart button
clearCartBtn.addEventListener("click", clearCart);

// Checkout preview modal triggers
checkoutBtn.addEventListener("click", openCheckoutDialog);
dialogCloseX.addEventListener("click", closeCheckoutDialog);
dialogCloseBtn.addEventListener("click", closeCheckoutDialog);

// Close dialog when clicking on the dark backdrop outside .dialog-inner
checkoutDialog.addEventListener("click", (event) => {
  if (event.target === checkoutDialog) {
    closeCheckoutDialog();
  }
});

/* ---------- Startup ---------- */
loadCart();
render();
