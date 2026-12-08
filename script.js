/**
 * My Mart — Single-Page Online Grocery Store
 * Modular Vanilla ES6+ application handling catalog filtering,
 * localStorage-persisted shopping cart, real-time totals, drawer/modal UX, and toasts.
 */

(() => {
  "use strict";

  /* ========================================================================
     1. CONFIGURATION & CONSTANTS
     ======================================================================== */
  const STORAGE_KEY = "my_mart_cart_v1";
  const FREE_DELIVERY_THRESHOLD = 499;
  const STANDARD_DELIVERY_FEE = 40;

  const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  // Lightweight inline SVG fallback if an external image fails to load offline
  const FALLBACK_IMAGE =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
        <rect width="600" height="450" fill="#ecfdf5"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
          font-family="sans-serif" font-size="22" font-weight="700" fill="#059669">
          My Mart Fresh Grocery
        </text>
      </svg>`
    );

  /* ========================================================================
     2. PRODUCT CATALOG DATA (16 Realistic Items Across 5 Categories)
     ======================================================================== */
  const PRODUCTS = [
    // Fresh Produce
    {
      id: "prod-avocado",
      name: "Fresh Avocados",
      category: "Fresh Produce",
      unit: "2 pcs (approx. 350 g)",
      price: 249,
      image:
        "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-strawberries",
      name: "Fresh Strawberries",
      category: "Fresh Produce",
      unit: "200 g box",
      price: 129,
      image:
        "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-tomatoes",
      name: "Cherry Tomatoes",
      category: "Fresh Produce",
      unit: "250 g pack",
      price: 75,
      image:
        "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-spinach",
      name: "Fresh Baby Spinach",
      category: "Fresh Produce",
      unit: "200 g pack",
      price: 59,
      image:
        "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80",
    },

    // Dairy & Eggs
    {
      id: "prod-milk",
      name: "Fresh Whole Milk",
      category: "Dairy & Eggs",
      unit: "1 litre bottle",
      price: 95,
      image:
        "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-eggs",
      name: "Farm Fresh Brown Eggs",
      category: "Dairy & Eggs",
      unit: "12 eggs pack",
      price: 145,
      image:
        "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-yogurt",
      name: "Plain Greek Yogurt",
      category: "Dairy & Eggs",
      unit: "400 g tub",
      price: 165,
      image:
        "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80",
    },

    // Bakery
    {
      id: "prod-sourdough",
      name: "Sourdough Bread",
      category: "Bakery",
      unit: "500 g loaf",
      price: 210,
      image:
        "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-croissants",
      name: "Butter Croissants",
      category: "Bakery",
      unit: "4 pcs (240 g)",
      price: 240,
      image:
        "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-baguette",
      name: "French Baguette",
      category: "Bakery",
      unit: "250 g loaf",
      price: 115,
      image:
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
    },

    // Pantry Staples
    {
      id: "prod-olive-oil",
      name: "Extra Virgin Olive Oil",
      category: "Pantry Staples",
      unit: "500 ml bottle",
      price: 649,
      image:
        "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-honey",
      name: "Pure Wildflower Honey",
      category: "Pantry Staples",
      unit: "350 g jar",
      price: 299,
      image:
        "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-pasta",
      name: "Penne Pasta",
      category: "Pantry Staples",
      unit: "500 g pack",
      price: 149,
      image:
        "https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&w=600&q=80",
    },

    // Beverages
    {
      id: "prod-orange-juice",
      name: "Fresh Orange Juice",
      category: "Beverages",
      unit: "1 litre bottle",
      price: 199,
      image:
        "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-coffee",
      name: "Roasted Coffee Beans",
      category: "Beverages",
      unit: "250 g pack",
      price: 449,
      image:
        "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "prod-green-tea",
      name: "Matcha Green Tea",
      category: "Beverages",
      unit: "350 ml bottle",
      price: 139,
      image:
        "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80",
    },
  ];

  // Lookup map for O(1) product retrieval by ID
  const PRODUCT_MAP = new Map(PRODUCTS.map((product) => [product.id, product]));

  /* ========================================================================
     3. APPLICATION STATE
     ======================================================================== */
  const state = {
    activeCategory: "All",
    searchQuery: "",
    cart: [], // Array<{ productId: string, quantity: number }>
  };

  let lastFocusedElement = null;

  /* ========================================================================
     4. DOM ELEMENT REFERENCES
     ======================================================================== */
  const dom = {
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    categoryFilters: document.getElementById("categoryFilters"),
    shopNowBtn: document.getElementById("shopNowBtn"),
    heroBannerImage: document.getElementById("heroBannerImage"),

    catalogSection: document.getElementById("catalog"),
    catalogHeading: document.getElementById("catalogHeading"),
    catalogCount: document.getElementById("catalogCount"),
    resetFiltersHeaderBtn: document.getElementById("resetFiltersHeaderBtn"),
    productGrid: document.getElementById("productGrid"),
    emptyCatalogState: document.getElementById("emptyCatalogState"),
    emptyStateMessage: document.getElementById("emptyStateMessage"),
    resetEmptyFiltersBtn: document.getElementById("resetEmptyFiltersBtn"),

    cartToggleBtn: document.getElementById("cartToggleBtn"),
    cartCountBadge: document.getElementById("cartCountBadge"),
    cartOverlay: document.getElementById("cartOverlay"),
    cartDrawer: document.getElementById("cartDrawer"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    cartDrawerSubtitle: document.getElementById("cartDrawerSubtitle"),
    freeDeliveryBanner: document.getElementById("freeDeliveryBanner"),
    freeDeliveryText: document.getElementById("freeDeliveryText"),
    freeDeliveryBar: document.getElementById("freeDeliveryBar"),
    cartItemsContainer: document.getElementById("cartItemsContainer"),
    emptyCartState: document.getElementById("emptyCartState"),
    emptyCartShopBtn: document.getElementById("emptyCartShopBtn"),
    cartFooter: document.getElementById("cartFooter"),
    cartSubtotal: document.getElementById("cartSubtotal"),
    cartDeliveryFee: document.getElementById("cartDeliveryFee"),
    cartTotal: document.getElementById("cartTotal"),
    checkoutBtn: document.getElementById("checkoutBtn"),

    checkoutModal: document.getElementById("checkoutModal"),
    orderNumberText: document.getElementById("orderNumberText"),
    orderItemsCountText: document.getElementById("orderItemsCountText"),
    orderTotalPaidText: document.getElementById("orderTotalPaidText"),
    closeModalBtn: document.getElementById("closeModalBtn"),

    toastContainer: document.getElementById("toastContainer"),
  };

  /* ========================================================================
     5. LOCAL STORAGE PERSISTENCE
     ======================================================================== */
  function loadCartFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      // Validate stored entries against known products and positive integer quantities
      return parsed.filter(
        (item) =>
          item &&
          typeof item.productId === "string" &&
          PRODUCT_MAP.has(item.productId) &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0
      );
    } catch {
      return [];
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage quota or private-mode restrictions gracefully
    }
  }

  /* ========================================================================
     6. FORMATTING & TOTAL CALCULATIONS
     ======================================================================== */
  function formatCurrency(amount) {
    return INR_FORMATTER.format(amount);
  }

  function getTotalItemCount() {
    return state.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function calculateCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => {
      const product = PRODUCT_MAP.get(item.productId);
      return product ? sum + product.price * item.quantity : sum;
    }, 0);

    const qualifiesForFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
    const deliveryFee =
      subtotal === 0 || qualifiesForFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
    const total = subtotal + deliveryFee;

    return {
      subtotal,
      deliveryFee,
      total,
      qualifiesForFreeDelivery,
    };
  }

  /* ========================================================================
     7. PRODUCT FILTERING & CATALOG RENDERING
     ======================================================================== */
  function getFilteredProducts() {
    const query = state.searchQuery.trim().toLowerCase();

    return PRODUCTS.filter((product) => {
      const matchesCategory =
        state.activeCategory === "All" || product.category === state.activeCategory;
      const matchesSearch =
        query === "" || product.name.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }

  function createProductCardElement(product) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    // Media wrapper
    const media = document.createElement("div");
    media.className = "product-media";

    const img = document.createElement("img");
    img.className = "product-image";
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";
    img.addEventListener("error", () => {
      img.src = FALLBACK_IMAGE;
    });

    const categoryTag = document.createElement("span");
    categoryTag.className = "product-category-tag";
    categoryTag.textContent = product.category;

    media.append(img, categoryTag);

    // Card body
    const body = document.createElement("div");
    body.className = "product-body";

    const title = document.createElement("h3");
    title.className = "product-title";
    title.textContent = product.name;

    const unit = document.createElement("p");
    unit.className = "product-unit";
    unit.textContent = product.unit;

    const footer = document.createElement("div");
    footer.className = "product-footer";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatCurrency(product.price);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-to-cart-btn";
    addBtn.dataset.addId = product.id;
    addBtn.setAttribute("aria-label", `Add ${product.name} to cart`);
    addBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
      <span>Add to Cart</span>
    `;

    footer.append(price, addBtn);
    body.append(title, unit, footer);
    card.append(media, body);

    return card;
  }

  function renderCatalog() {
    const filtered = getFilteredProducts();
    const hasActiveFilters =
      state.activeCategory !== "All" || state.searchQuery.trim() !== "";

    // Update section heading & count
    dom.catalogHeading.textContent =
      state.activeCategory === "All" ? "All Groceries" : state.activeCategory;
    dom.catalogCount.textContent = `Showing ${filtered.length} of ${PRODUCTS.length} fresh items`;
    dom.resetFiltersHeaderBtn.hidden = !hasActiveFilters;

    dom.productGrid.innerHTML = "";

    if (filtered.length === 0) {
      dom.productGrid.hidden = true;
      dom.emptyCatalogState.hidden = false;

      const trimmedQuery = state.searchQuery.trim();
      dom.emptyStateMessage.textContent = trimmedQuery
        ? `No groceries matched "${trimmedQuery}" in ${state.activeCategory}.`
        : `No groceries found in ${state.activeCategory}.`;
      return;
    }

    dom.productGrid.hidden = false;
    dom.emptyCatalogState.hidden = true;

    const fragment = document.createDocumentFragment();
    filtered.forEach((product) => {
      fragment.appendChild(createProductCardElement(product));
    });
    dom.productGrid.appendChild(fragment);
  }

  function setActiveCategory(category) {
    state.activeCategory = category;

    const pills = dom.categoryFilters.querySelectorAll(".category-pill");
    pills.forEach((pill) => {
      const isSelected = pill.dataset.category === category;
      pill.classList.toggle("is-active", isSelected);
      pill.setAttribute("aria-selected", String(isSelected));
    });

    renderCatalog();
  }

  function resetAllFilters() {
    state.searchQuery = "";
    dom.searchInput.value = "";
    dom.clearSearchBtn.hidden = true;
    setActiveCategory("All");
  }

  /* ========================================================================
     8. SHOPPING CART ACTIONS & RENDERING
     ======================================================================== */
  function bumpCartBadge() {
    dom.cartCountBadge.classList.remove("is-bumping");
    // Trigger reflow to restart CSS transition cleanly
    void dom.cartCountBadge.offsetWidth;
    dom.cartCountBadge.classList.add("is-bumping");
    setTimeout(() => {
      dom.cartCountBadge.classList.remove("is-bumping");
    }, 220);
  }

  function addToCart(productId) {
    const product = PRODUCT_MAP.get(productId);
    if (!product) return;

    const existing = state.cart.find((item) => item.productId === productId);
    if (existing) {
      existing.quantity += 1;
    } else {
      state.cart.push({ productId, quantity: 1 });
    }

    saveCartToStorage();
    renderCart();
    bumpCartBadge();
    showToast(`Added ${product.name} to cart`);
  }

  function updateItemQuantity(productId, delta) {
    const index = state.cart.findIndex((item) => item.productId === productId);
    if (index === -1) return;

    const nextQty = state.cart[index].quantity + delta;
    if (nextQty <= 0) {
      state.cart.splice(index, 1);
    } else {
      state.cart[index].quantity = nextQty;
    }

    saveCartToStorage();
    renderCart();
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter((item) => item.productId !== productId);
    saveCartToStorage();
    renderCart();
  }

  function clearCart() {
    state.cart = [];
    saveCartToStorage();
    renderCart();
  }

  function createCartItemElement(cartItem, product) {
    const row = document.createElement("div");
    row.className = "cart-item";

    const img = document.createElement("img");
    img.className = "cart-item-img";
    img.src = product.image;
    img.alt = product.name;
    img.addEventListener("error", () => {
      img.src = FALLBACK_IMAGE;
    });

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const top = document.createElement("div");
    top.className = "cart-item-top";

    const titleWrap = document.createElement("div");
    const nameEl = document.createElement("h4");
    nameEl.className = "cart-item-name";
    nameEl.textContent = product.name;

    const unitEl = document.createElement("p");
    unitEl.className = "cart-item-unit";
    unitEl.textContent = `${formatCurrency(product.price)} each • ${product.unit}`;

    titleWrap.append(nameEl, unitEl);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-item-btn";
    removeBtn.dataset.action = "remove";
    removeBtn.dataset.productId = product.id;
    removeBtn.setAttribute("aria-label", `Remove ${product.name} from cart`);
    removeBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 6h18" />
        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      </svg>
    `;

    top.append(titleWrap, removeBtn);

    const bottom = document.createElement("div");
    bottom.className = "cart-item-bottom";

    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "qty-btn";
    decBtn.dataset.action = "decrease";
    decBtn.dataset.productId = product.id;
    decBtn.setAttribute("aria-label", `Decrease quantity of ${product.name}`);
    decBtn.textContent = "−";

    const qtyValue = document.createElement("span");
    qtyValue.className = "qty-value";
    qtyValue.textContent = String(cartItem.quantity);

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "qty-btn";
    incBtn.dataset.action = "increase";
    incBtn.dataset.productId = product.id;
    incBtn.setAttribute("aria-label", `Increase quantity of ${product.name}`);
    incBtn.textContent = "+";

    stepper.append(decBtn, qtyValue, incBtn);

    const lineTotal = document.createElement("span");
    lineTotal.className = "cart-item-line-total";
    lineTotal.textContent = formatCurrency(product.price * cartItem.quantity);

    bottom.append(stepper, lineTotal);
    info.append(top, bottom);
    row.append(img, info);

    return row;
  }

  function renderCart() {
    const totalCount = getTotalItemCount();
    const { subtotal, deliveryFee, total, qualifiesForFreeDelivery } =
      calculateCartTotals();

    // Update header badge & drawer subtitle
    dom.cartCountBadge.textContent = String(totalCount);
    dom.cartDrawerSubtitle.textContent =
      totalCount === 1 ? "1 item" : `${totalCount} items`;

    dom.cartItemsContainer.innerHTML = "";

    if (state.cart.length === 0) {
      dom.emptyCartState.hidden = false;
      dom.cartFooter.hidden = true;
      dom.freeDeliveryBanner.hidden = true;
      return;
    }

    dom.emptyCartState.hidden = true;
    dom.cartFooter.hidden = false;
    dom.freeDeliveryBanner.hidden = false;

    // Free delivery progress bar
    const progressPercent = Math.min(
      100,
      (subtotal / FREE_DELIVERY_THRESHOLD) * 100
    );
    dom.freeDeliveryBar.style.width = `${progressPercent}%`;

    if (qualifiesForFreeDelivery) {
      dom.freeDeliveryText.textContent = "You've unlocked FREE express delivery!";
    } else {
      const remaining = FREE_DELIVERY_THRESHOLD - subtotal;
      dom.freeDeliveryText.textContent = `Add ${formatCurrency(
        remaining
      )} more for FREE delivery`;
    }

    // Render cart item rows
    const fragment = document.createDocumentFragment();
    state.cart.forEach((cartItem) => {
      const product = PRODUCT_MAP.get(cartItem.productId);
      if (product) {
        fragment.appendChild(createCartItemElement(cartItem, product));
      }
    });
    dom.cartItemsContainer.appendChild(fragment);

    // Update totals
    dom.cartSubtotal.textContent = formatCurrency(subtotal);
    if (deliveryFee === 0) {
      dom.cartDeliveryFee.textContent = "FREE";
      dom.cartDeliveryFee.classList.add("text-emerald");
    } else {
      dom.cartDeliveryFee.textContent = formatCurrency(deliveryFee);
      dom.cartDeliveryFee.classList.remove("text-emerald");
    }
    dom.cartTotal.textContent = formatCurrency(total);
  }

  /* ========================================================================
     9. SLIDE-OUT DRAWER, MODAL & TOAST CONTROLS
     ======================================================================== */
  function openCartDrawer() {
    lastFocusedElement = document.activeElement;
    dom.cartOverlay.hidden = false;

    // Allow display change to settle before applying transition class
    requestAnimationFrame(() => {
      dom.cartOverlay.classList.add("is-visible");
      dom.cartDrawer.classList.add("is-open");
    });

    dom.cartDrawer.setAttribute("aria-hidden", "false");
    dom.cartToggleBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    dom.closeCartBtn.focus();
  }

  function closeCartDrawer() {
    dom.cartOverlay.classList.remove("is-visible");
    dom.cartDrawer.classList.remove("is-open");
    dom.cartDrawer.setAttribute("aria-hidden", "true");
    dom.cartToggleBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");

    setTimeout(() => {
      if (!dom.cartDrawer.classList.contains("is-open")) {
        dom.cartOverlay.hidden = true;
      }
    }, 280);

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function handleCheckout() {
    if (state.cart.length === 0) return;

    const itemCount = getTotalItemCount();
    const { total } = calculateCartTotals();
    const orderNumber = `#MM-${Math.floor(10000 + Math.random() * 90000)}`;

    dom.orderNumberText.textContent = orderNumber;
    dom.orderItemsCountText.textContent =
      itemCount === 1 ? "1 item" : `${itemCount} items`;
    dom.orderTotalPaidText.textContent = formatCurrency(total);

    clearCart();
    closeCartDrawer();

    dom.checkoutModal.hidden = false;
    document.body.classList.add("no-scroll");
    dom.closeModalBtn.focus();
  }

  function closeCheckoutModal() {
    dom.checkoutModal.hidden = true;
    document.body.classList.remove("no-scroll");
    dom.cartToggleBtn.focus();
  }

  function showToast(message) {
    // Limit visible toasts so rapid clicks stay clean
    while (dom.toastContainer.children.length >= 3) {
      dom.toastContainer.removeChild(dom.toastContainer.firstElementChild);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");

    const icon = document.createElement("span");
    icon.className = "toast-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    `;

    const text = document.createElement("span");
    text.textContent = message;

    toast.append(icon, text);
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("is-leaving");
      setTimeout(() => {
        toast.remove();
      }, 200);
    }, 2600);
  }

  /* ========================================================================
     10. EVENT BINDINGS & INITIALIZATION
     ======================================================================== */
  function bindEvents() {
    // Fallback for hero image if offline
    if (dom.heroBannerImage) {
      dom.heroBannerImage.addEventListener("error", () => {
        dom.heroBannerImage.src = FALLBACK_IMAGE;
      });
    }

    // Smooth scroll from Hero CTA to Catalog
    dom.shopNowBtn.addEventListener("click", (event) => {
      event.preventDefault();
      dom.catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Real-time search input filtering
    dom.searchInput.addEventListener("input", (event) => {
      state.searchQuery = event.target.value;
      dom.clearSearchBtn.hidden = state.searchQuery.length === 0;
      renderCatalog();
    });

    dom.clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      dom.searchInput.value = "";
      dom.clearSearchBtn.hidden = true;
      renderCatalog();
      dom.searchInput.focus();
    });

    // Category filter tabs (event delegation)
    dom.categoryFilters.addEventListener("click", (event) => {
      const pill = event.target.closest(".category-pill");
      if (!pill) return;
      setActiveCategory(pill.dataset.category);
    });

    // Reset filter buttons
    dom.resetFiltersHeaderBtn.addEventListener("click", resetAllFilters);
    dom.resetEmptyFiltersBtn.addEventListener("click", resetAllFilters);

    // Add to Cart via event delegation on product grid
    dom.productGrid.addEventListener("click", (event) => {
      const addBtn = event.target.closest("[data-add-id]");
      if (!addBtn) return;
      addToCart(addBtn.dataset.addId);
    });

    // Cart Drawer open/close
    dom.cartToggleBtn.addEventListener("click", openCartDrawer);
    dom.closeCartBtn.addEventListener("click", closeCartDrawer);
    dom.cartOverlay.addEventListener("click", closeCartDrawer);

    dom.emptyCartShopBtn.addEventListener("click", () => {
      closeCartDrawer();
      dom.catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Cart quantity / remove controls via event delegation
    dom.cartItemsContainer.addEventListener("click", (event) => {
      const actionBtn = event.target.closest("[data-action]");
      if (!actionBtn) return;

      const { action, productId } = actionBtn.dataset;
      if (action === "increase") {
        updateItemQuantity(productId, 1);
      } else if (action === "decrease") {
        updateItemQuantity(productId, -1);
      } else if (action === "remove") {
        removeFromCart(productId);
      }
    });

    // Checkout & order confirmation modal
    dom.checkoutBtn.addEventListener("click", handleCheckout);
    dom.closeModalBtn.addEventListener("click", closeCheckoutModal);
    dom.checkoutModal.addEventListener("click", (event) => {
      if (event.target === dom.checkoutModal) {
        closeCheckoutModal();
      }
    });

    // Close drawer or modal on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;

      if (!dom.checkoutModal.hidden) {
        closeCheckoutModal();
      } else if (dom.cartDrawer.classList.contains("is-open")) {
        closeCartDrawer();
      }
    });
  }

  function init() {
    state.cart = loadCartFromStorage();
    bindEvents();
    renderCatalog();
    renderCart();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
