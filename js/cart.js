const STORAGE_CART_KEY = "shoppingCard";
const STORAGE_COUNT_KEY = "productCount";
const FALLBACK_IMG = "./assets/img/fondo.jpg";

const PRODUCT_IMG_BY_TITLE = {
  "aro de tracción reforzado": "./assets/img/productos/aro-traccion.jpg",
  "disco volador": "./assets/img/productos/disco-volador.jpg",
  "dispensador de snacks": "./assets/img/productos/dispensador-snacks.jpg",
  "hueso dental armor": "./assets/img/productos/hueso-armor.jpg",
  "mordillo texturado anti-estrés": "./assets/img/productos/mordillo-dental.jpg",
  "mordillo dental": "./assets/img/productos/mordillo-dental.jpg",
  "pelota maciza titan": "./assets/img/productos/pelota-titan.jpg",
  "pesa rellenable mini pro": "./assets/img/productos/pesa-rellenable.jpg",
  "soga trenzada doble nudo": "./assets/img/productos/soga-nudo.jpg",
};

const cartDrawer = document.getElementById("cart-drawer");
const cartBackdrop = document.getElementById("cart-backdrop");
const cartToggleBtn = document.getElementById("cart-toggle");
const closeCartBtn = document.getElementById("close-cart");
const itemProductsContainer = document.getElementById("item-products");
const checkoutBtn = document.getElementById("checkout-button");
const clearCartBtn = document.getElementById("clear-cart-button");
const checkoutNotice = document.getElementById("checkout-modal-notice");
const keepBrowsingBtn = document.getElementById("keep-browsing-btn");

function normalizeImgPath(src) {
  const clean = String(src || "").trim().replace(/\\/g, "/");
  if (!clean) return "";
  if (
    clean.startsWith("http://") ||
    clean.startsWith("https://") ||
    clean.startsWith("data:") ||
    clean.startsWith("./")
  ) {
    return clean;
  }
  if (clean.startsWith("/")) {
    return `.${clean}`;
  }
  return `./${clean}`;
}

function findProductImageInDom(title) {
  const normalizedTitle = String(title || "").trim().toLowerCase();
  const cards = document.querySelectorAll("#product-container .product-card, .product-card");

  for (const card of cards) {
    const cardTitle = card.querySelector(".product-title")?.textContent.trim().toLowerCase();
    const imgEl = card.querySelector("img");
    const rawSrc = imgEl ? (imgEl.getAttribute("src") || imgEl.currentSrc || "") : "";
    const normalized = normalizeImgPath(rawSrc);
    if (cardTitle === normalizedTitle && normalized && !normalized.includes("fondo.jpg")) {
      return normalized;
    }
  }

  return "";
}

function resolveProductImage(item) {
  const savedSrc = normalizeImgPath(item.img);
  if (savedSrc && !savedSrc.includes("fondo.jpg")) {
    return savedSrc;
  }

  const domSrc = findProductImageInDom(item.title);
  if (domSrc) {
    return domSrc;
  }

  const key = String(item.title || "").trim().toLowerCase();
  if (PRODUCT_IMG_BY_TITLE[key]) {
    return PRODUCT_IMG_BY_TITLE[key];
  }

  return FALLBACK_IMG;
}

function readCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_CART_KEY));
    return Array.isArray(raw)
      ? raw.map((item) => ({
          title: String(item.title || "Producto"),
          price: Number(item.price) || 0,
          count: Math.max(1, parseInt(item.count, 10) || 1),
          img: String(item.img || "").trim(),
        }))
      : [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  const totalCount = items.reduce((acc, item) => acc + item.count, 0);
  localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(items));
  localStorage.setItem(STORAGE_COUNT_KEY, JSON.stringify(totalCount));

  if (typeof syncCartStorage === "function") {
    syncCartStorage();
  } else {
    const countEl = document.getElementById("count");
    if (countEl) {
      countEl.textContent = totalCount > 0 ? String(totalCount) : "";
    }
  }
}

function renderCartDrawer() {
  const items = readCart();
  const hasItems = items.length > 0;

  if (checkoutBtn) checkoutBtn.hidden = !hasItems;
  if (clearCartBtn) clearCartBtn.hidden = !hasItems;

  if (!itemProductsContainer) return;

  if (!hasItems) {
    itemProductsContainer.innerHTML = `
      <p class="cart-empty-msg">Tu carrito está vacío. Agregá un juguete resistente para Mini.</p>
    `;
    return;
  }

  const totalAmount = items.reduce((acc, item) => acc + item.price * item.count, 0);

  const rowsHtml = items
    .map((item, index) => {
      const subtotal = (item.price * item.count).toFixed(2);
      const safeTitle = escapeHtml(item.title);
      const resolvedSrc = resolveProductImage(item);
      const safeImg = escapeHtml(resolvedSrc);

      return `
        <tr>
          <td class="col-product">
            <div class="cart-product-cell">
              <img
                src="${safeImg}"
                alt="${safeTitle}"
                class="cart-thumb"
                onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
              >
              <span class="cart-product-name">${safeTitle}</span>
            </div>
          </td>
          <td class="col-price">$${subtotal}</td>
          <td class="col-actions">
            <div class="qty-controls">
              <button type="button" class="btn-qty btn-dec" data-index="${index}" aria-label="Quitar una unidad de ${safeTitle}">-</button>
              <span class="qty-value">${item.count}</span>
              <button type="button" class="btn-qty btn-inc" data-index="${index}" aria-label="Agregar una unidad de ${safeTitle}">+</button>
              <button type="button" class="btn-remove" data-index="${index}" aria-label="Eliminar ${safeTitle}">✕</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  itemProductsContainer.innerHTML = `
    <table class="cart-table">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Precio</th>
          <th>Cantidad</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
    <div class="cart-total-box">
      <strong>Total: $${totalAmount.toFixed(2)}</strong>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function openCartDrawer() {
  renderCartDrawer();
  if (cartBackdrop) {
    cartBackdrop.hidden = false;
    cartBackdrop.classList.add("open");
  }
  if (cartDrawer) {
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
  }
}

function closeCartDrawer() {
  if (cartDrawer) {
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
  }
  if (cartBackdrop) {
    cartBackdrop.classList.remove("open");
    cartBackdrop.hidden = true;
  }
}

function showCheckoutNotice() {
  if (!checkoutNotice) return;
  checkoutNotice.hidden = false;
  checkoutNotice.classList.add("open");
}

function hideCheckoutNotice() {
  if (!checkoutNotice) return;
  checkoutNotice.classList.remove("open");
  checkoutNotice.hidden = true;
}

// Función invocada por tu products.js al hacer clic en .product-button
function handleAddToCart() {
  hideCheckoutNotice();
  renderCartDrawer();
  openCartDrawer();
}

window.handleAddToCart = handleAddToCart;

function bindCartEvents() {
  if (cartToggleBtn) {
    cartToggleBtn.addEventListener("click", (e) => {
      e.preventDefault();
      openCartDrawer();
    });
  }

  if (closeCartBtn) {
    closeCartBtn.addEventListener("click", closeCartDrawer);
  }

  if (cartBackdrop) {
    cartBackdrop.addEventListener("click", closeCartDrawer);
  }

  if (itemProductsContainer) {
    itemProductsContainer.addEventListener("click", (e) => {
      const decBtn = e.target.closest(".btn-dec");
      if (decBtn) {
        const index = Number(decBtn.dataset.index);
        const items = readCart();
        if (!items[index]) return;

        if (items[index].count > 1) {
          items[index].count -= 1;
        } else {
          items.splice(index, 1);
        }
        writeCart(items);
        renderCartDrawer();
        return;
      }

      const incBtn = e.target.closest(".btn-inc");
      if (incBtn) {
        const index = Number(incBtn.dataset.index);
        const items = readCart();
        if (!items[index]) return;

        items[index].count += 1;
        writeCart(items);
        renderCartDrawer();
        return;
      }

      const removeBtn = e.target.closest(".btn-remove");
      if (removeBtn) {
        const index = Number(removeBtn.dataset.index);
        const items = readCart();
        if (!items[index]) return;

        items.splice(index, 1);
        writeCart(items);
        renderCartDrawer();
      }
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", () => {
      hideCheckoutNotice();
      writeCart([]);
      renderCartDrawer();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const items = readCart();
      if (items.length === 0) return;

      writeCart([]);
      renderCartDrawer();
      showCheckoutNotice();
    });
  }

  if (keepBrowsingBtn) {
    keepBrowsingBtn.addEventListener("click", () => {
      hideCheckoutNotice();
      closeCartDrawer();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCartDrawer();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderCartDrawer();
  bindCartEvents();
});