const FORMSPREE_URL = "https://formspree.io/f/mwvajywz";
const ORDER_STATE_KEY = "southIndianOrderState";
const UPI_CONFIG = {
  upiId: "saraswathi42tt@okhdfcbank",
  merchantName: "Sureshkumar"
};

const MENU_DATA = [
  {
    branch: "Breakfast",
    items: [
      { name: "Idly", price: 8, image: "assets/images/idly.jpg" },
      { name: "Dosai", price: 20, image: "assets/images/dosai.jpg" },
      { name: "Poori", price: 15, image: "assets/images/poori.jpg" },
      { name: "Pongal", price: 30, image: "assets/images/pongal.jpg" }
    ]
  },
  {
    branch: "Lunch",
    items: [
      { name: "Biriyani", price: 100, image: "assets/images/biriyani.jpg" },
      { name: "Fried Rice", price: 80, image: "assets/images/fried-rice.jpg" },
      { name: "Meals", price: 120, image: "assets/images/meals.jpg" },
      { name: "Noodles", price: 80, image: "assets/images/noodles.jpg" }
    ]
  },
  {
    branch: "Dinner",
    items: [
      { name: "Chappathi with Channa", price: 30, image: "assets/images/chappathi-channa.jpg" },
      { name: "Idly", price: 8, image: "assets/images/idly.jpg" },
      { name: "Dosai", price: 20, image: "assets/images/dosai.jpg" },
      { name: "Chicken Fried Rice", price: 110, image: "assets/images/chicken-fried-rice.jpg" }
    ]
  }
];

const cart = {};
let customerData = null;
const dom = {};

function createFloatingGems() {
  const gemsHost = document.querySelector(".floating-gems");
  if (!gemsHost) return;
  for (let i = 0; i < 18; i += 1) {
    const gem = document.createElement("span");
    gem.className = "gem";
    gem.style.left = `${Math.random() * 100}%`;
    const size = 10 + Math.random() * 16;
    gem.style.width = `${size}px`;
    gem.style.height = `${size}px`;
    gem.style.animationDuration = `${7 + Math.random() * 11}s`;
    gem.style.animationDelay = `${Math.random() * 4}s`;
    gem.style.background = `rgba(${30 + Math.random() * 40}, ${130 + Math.random() * 80}, ${70 + Math.random() * 60}, 0.62)`;
    gemsHost.appendChild(gem);
  }
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function initDom() {
  dom.welcomeCustomer = document.getElementById("welcomeCustomer");
  dom.menuContainer = document.getElementById("menuContainer");
  dom.cartSection = document.getElementById("cartSection");
  dom.cartItems = document.getElementById("cartItems");
  dom.cartTotal = document.getElementById("cartTotal");
  dom.payOnlineBtn = document.getElementById("payOnlineBtn");
  dom.codBtn = document.getElementById("codBtn");
}

function loadCustomer() {
  const raw = sessionStorage.getItem(ORDER_STATE_KEY);
  if (!raw) return false;
  const state = JSON.parse(raw);
  customerData = state.customer || null;
  if (!customerData) return false;
  dom.welcomeCustomer.textContent = `Welcome ${customerData.username}, select from breakfast, lunch, and dinner branches.`;
  return true;
}

function renderMenu() {
  dom.menuContainer.innerHTML = MENU_DATA.map((branch) => `
    <article class="menu-branch">
      <h3>${branch.branch}</h3>
      <div class="food-grid">
        ${branch.items.map((item) => {
          const id = `${branch.branch}-${item.name}`;
          return `
          <div class="food-card" data-item-id="${escapeHtml(id)}" data-item-name="${escapeHtml(item.name)}" data-item-price="${item.price}" data-item-image="${escapeHtml(item.image)}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy">
            <div class="food-meta">
              <h4>${escapeHtml(item.name)}</h4>
              <p>Rs ${item.price}</p>
            </div>
          </div>
          `;
        }).join("")}
      </div>
    </article>
  `).join("");
}

function getCartTotal() {
  return Object.values(cart).reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderCart() {
  const entries = Object.entries(cart)
    .sort(([, a], [, b]) => (b.lastTouched || 0) - (a.lastTouched || 0));
  if (entries.length === 0) {
    dom.cartItems.innerHTML = "<li>No items selected yet.</li>";
    dom.cartTotal.textContent = "Rs 0";
    return;
  }

  dom.cartItems.innerHTML = entries.map(([itemId, item]) => `
    <li class="cart-item">
      <img class="cart-item-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy">
      <div>
        <strong>${escapeHtml(item.name)}</strong>
        <p>Qty: ${item.qty} x Rs ${item.price} = Rs ${item.qty * item.price}</p>
      </div>
      <button class="remove-item" data-remove-id="${escapeHtml(itemId)}" title="Remove item">x</button>
    </li>
  `).join("");
  dom.cartTotal.textContent = `Rs ${getCartTotal()}`;
}

function addItem(itemId, itemName, itemPrice, itemImage) {
  if (cart[itemId]) {
    cart[itemId].qty += 1;
    cart[itemId].lastTouched = Date.now();
  } else {
    cart[itemId] = {
      name: itemName,
      price: Number(itemPrice),
      qty: 1,
      image: itemImage,
      lastTouched: Date.now()
    };
  }
  renderCart();
  // Show latest selected item immediately at cart top.
  dom.cartSection.scrollTo({ top: 0, behavior: "smooth" });
  dom.cartItems.scrollTo({ top: 0, behavior: "smooth" });
}

function removeItem(itemId) {
  delete cart[itemId];
  renderCart();
}

function getOrderPayload(paymentMode) {
  const items = Object.entries(cart).map(([id, item]) => ({
    itemId: id,
    name: item.name,
    qty: item.qty,
    unitPrice: item.price,
    amount: item.qty * item.price
  }));
  return { customer: customerData, paymentMode, totalAmount: getCartTotal(), items };
}

function saveOrderState(payload) {
  const state = { ...payload, upi: UPI_CONFIG };
  sessionStorage.setItem(ORDER_STATE_KEY, JSON.stringify(state));
}

async function sendToFormspree(payload) {
  await fetch(FORMSPREE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload)
  });
}

function bindEvents() {
  dom.menuContainer.addEventListener("click", (event) => {
    const card = event.target.closest(".food-card");
    if (!card) return;
    addItem(card.dataset.itemId, card.dataset.itemName, card.dataset.itemPrice, card.dataset.itemImage);
  });

  dom.cartItems.addEventListener("click", (event) => {
    const removeBtn = event.target.closest(".remove-item");
    if (!removeBtn) return;
    removeItem(removeBtn.dataset.removeId);
  });

  dom.codBtn.addEventListener("click", async () => {
    if (!customerData || getCartTotal() <= 0) {
      alert("Please add food items before placing order.");
      return;
    }
    const payload = getOrderPayload("cash_on_delivery");
    saveOrderState(payload);
    try {
      await sendToFormspree(payload);
      window.location.href = "success.html?mode=cod";
    } catch (_error) {
      alert("Could not place COD order right now. Please try again.");
    }
  });

  dom.payOnlineBtn.addEventListener("click", () => {
    if (!customerData || getCartTotal() <= 0) {
      alert("Please add food items before payment.");
      return;
    }
    const payload = getOrderPayload("online");
    saveOrderState(payload);
    window.location.href = "payment.html";
  });
}

function init() {
  createFloatingGems();
  initDom();
  if (!loadCustomer()) {
    alert("Please enter user details first.");
    window.location.href = "index.html";
    return;
  }
  renderMenu();
  renderCart();
  bindEvents();
}

init();
