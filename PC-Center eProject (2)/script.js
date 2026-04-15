document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "pc-centre-cart";

  const parsePrice = (priceText = "") => {
    const numericValue = priceText.replace(/[^\d]/g, "");
    return Number.parseInt(numericValue || "0", 10);
  };

  const formatPrice = (price) => `Rs. ${price.toLocaleString("en-PK")}`;

  const slugify = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const loadCart = () => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  };

  const saveCart = (cart) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  };

  const cart = loadCart();

  const ensureCartUi = () => {
    let overlay = document.getElementById("cartOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "cartOverlay";
      overlay.className = "cart-overlay";
      document.body.appendChild(overlay);
    }

    let summary = document.getElementById("cartSummary");
    if (!summary) {
      summary = document.createElement("aside");
      summary.id = "cartSummary";
      summary.className = "cart-summary";
      summary.innerHTML = `
        <div class="cart-summary-header">
          <div>
            <p class="cart-summary-label">Shopping Cart</p>
            <h2>Your selected items</h2>
          </div>
          <button type="button" class="cart-close-btn" id="cartCloseBtn">×</button>
        </div>
        <p class="cart-summary-text">Items added from the product section will appear here.</p>
        <div class="cart-items" id="cartItems">
          <p class="empty-cart-message">Your cart is empty.</p>
        </div>
        <div class="cart-summary-footer">
          <div class="cart-total-row">
            <span>Total Items</span>
            <strong id="cartItemsCount">0</strong>
          </div>
          <div class="cart-total-row">
            <span>Total Price</span>
            <strong id="cartTotal">Rs. 0</strong>
          </div>
          <button type="button" class="checkout-btn">Proceed to Checkout</button>
        </div>
      `;
      document.body.appendChild(summary);
    }

    return {
      overlay,
      summary,
      itemsContainer: document.getElementById("cartItems"),
      countElement: document.getElementById("cartCount"),
      itemsCountElement: document.getElementById("cartItemsCount"),
      totalElement: document.getElementById("cartTotal"),
      closeButton: document.getElementById("cartCloseBtn"),
    };
  };

  const cartAnchor = document.querySelector(".cart a");
  if (cartAnchor && !document.getElementById("cartCount")) {
    cartAnchor.insertAdjacentHTML(
      "beforeend",
      '<span class="cart-count" id="cartCount">0</span>'
    );
  }
  if (cartAnchor) {
    cartAnchor.setAttribute("href", "#");
  }

  const {
    overlay,
    summary,
    itemsContainer,
    countElement,
    itemsCountElement,
    totalElement,
    closeButton,
  } = ensureCartUi();

  const openCart = () => {
    summary.classList.add("show");
    overlay.classList.add("show");
    document.body.style.overflow = "hidden";
  };

  const closeCart = () => {
    summary.classList.remove("show");
    overlay.classList.remove("show");
    document.body.style.overflow = "";
  };

  const updateSummary = () => {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    if (countElement) countElement.textContent = totalItems;
    if (itemsCountElement) itemsCountElement.textContent = totalItems;
    if (totalElement) totalElement.textContent = formatPrice(totalPrice);
  };

  const renderCart = () => {
    if (!itemsContainer) {
      return;
    }

    if (!cart.length) {
      itemsContainer.innerHTML =
        '<p class="empty-cart-message">Your cart is empty.</p>';
      updateSummary();
      saveCart(cart);
      return;
    }

    itemsContainer.innerHTML = cart
      .map(
        (item) => `
          <article class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div>
              <h3>${item.name}</h3>
              <p>${formatPrice(item.price)}</p>
              <div class="cart-item-controls">
                <div class="quantity-controls">
                  <button type="button" class="quantity-btn" data-action="decrease" data-id="${item.id}">-</button>
                  <span>${item.quantity}</span>
                  <button type="button" class="quantity-btn" data-action="increase" data-id="${item.id}">+</button>
                </div>
                <button type="button" class="remove-item-btn" data-action="remove" data-id="${item.id}">Remove</button>
              </div>
            </div>
          </article>
        `
      )
      .join("");

    updateSummary();
    saveCart(cart);
  };

  const addToCart = (product, quantity = 1) => {
    const normalizedQuantity = Math.max(1, Number.parseInt(quantity, 10) || 1);
    const existingProduct = cart.find((item) => item.id === product.id);

    if (existingProduct) {
      existingProduct.quantity += normalizedQuantity;
    } else {
      cart.push({ ...product, quantity: normalizedQuantity });
    }

    renderCart();
    openCart();
  };

  const getListingProductData = (card) => {
    const image = card.querySelector("img")?.getAttribute("src") || "";
    const name =
      card.querySelector("p a")?.textContent.trim() ||
      card.querySelector("p")?.textContent.trim() ||
      "Product";
    const priceText = card.querySelector("h1")?.textContent.trim() || "Rs. 0";

    return {
      id: slugify(name),
      image,
      name,
      price: parsePrice(priceText),
    };
  };

  const getDetailProductData = () => {
    const name =
      document.querySelector(".intel-laptop")?.textContent.trim() ||
      document.title ||
      "Product";
    const priceText =
      document.querySelector(".price")?.textContent.trim() || "Rs. 0";
    const image =
      document.querySelector(".carousel-item.active img")?.getAttribute("src") ||
      document.querySelector(".main-img")?.getAttribute("src") ||
      "";

    return {
      id: slugify(name),
      image,
      name,
      price: parsePrice(priceText),
    };
  };

  document.querySelectorAll(".productSactionCards").forEach((card) => {
    const addButton = card.querySelector(".add-to-cart-btn");
    if (!addButton) {
      return;
    }

    addButton.addEventListener("click", () => {
      addToCart(getListingProductData(card), 1);
      addButton.textContent = "Added";
      setTimeout(() => {
        addButton.textContent = "Add To Cart";
      }, 900);
    });
  });

  const quantityInput = document.getElementById("quantity-input");
  const detailAddButton = document.querySelector(".btn1");
  const detailBuyButton = document.querySelector(".btn2");

  if (detailAddButton) {
    detailAddButton.addEventListener("click", () => {
      addToCart(getDetailProductData(), quantityInput?.value || 1);
      detailAddButton.textContent = "Added To Cart";
      setTimeout(() => {
        detailAddButton.textContent = "ADD TO CART";
      }, 1000);
    });
  }

  if (detailBuyButton) {
    detailBuyButton.addEventListener("click", () => {
      addToCart(getDetailProductData(), quantityInput?.value || 1);
      detailBuyButton.textContent = "Added";
      setTimeout(() => {
        detailBuyButton.textContent = "BUY IT NOW";
      }, 1000);
    });
  }

  itemsContainer?.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
      return;
    }

    const itemId = button.dataset.id;
    const action = button.dataset.action;
    const item = cart.find((product) => product.id === itemId);

    if (!item) {
      return;
    }

    if (action === "increase") item.quantity += 1;
    if (action === "decrease") item.quantity -= 1;

    if (action === "remove" || item.quantity <= 0) {
      const itemIndex = cart.findIndex((product) => product.id === itemId);
      cart.splice(itemIndex, 1);
    }

    renderCart();
  });

  cartAnchor?.addEventListener("click", (event) => {
    event.preventDefault();
    if (summary.classList.contains("show")) {
      closeCart();
      return;
    }
    openCart();
  });

  closeButton?.addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCart();
    }
  });

  renderCart();
});
