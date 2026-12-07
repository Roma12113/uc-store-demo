// UC STORE — учебная демонстрация. Реальной оплаты и начисления UC нет.
const packs = [
  { uc: 60, price: 85, tag: "СТАРТ" },
  { uc: 325, price: 450, tag: "ПОПУЛЯРНЫЙ" },
  { uc: 660, price: 865, tag: "ВЫГОДНЫЙ" },
  { uc: 1800, price: 2155, tag: "МАКСИМУМ" }
];

const grid = document.querySelector("#pack-grid");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const clearButton = document.querySelector("#clear-cart");
const form = document.querySelector("#demo-form");
const playerId = document.querySelector("#player-id");
const message = document.querySelector("#form-message");

let cart = {};

const money = value => new Intl.NumberFormat("ru-RU").format(value) + " ₽";

function getCount() {
  return Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
}

function getTotal() {
  return Object.values(cart).reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function renderPacks() {
  grid.innerHTML = packs.map((pack, index) => `
    <article class="pack-card">
      <span class="pack-tag">${pack.tag}</span>
      <h3>${pack.uc.toLocaleString("ru-RU")} UC</h3>
      <p class="pack-price">${money(pack.price)}</p>
      <button class="primary-button" type="button" data-add="${index}">Добавить</button>
    </article>
  `).join("");
}

function renderCart() {
  const entries = Object.entries(cart);
  cartCount.textContent = getCount();
  cartTotal.textContent = money(getTotal());

  if (entries.length === 0) {
    cartItems.innerHTML = '<p class="muted">Корзина пока пустая.</p>';
    return;
  }

  cartItems.innerHTML = entries.map(([id, item]) => `
    <div class="cart-row">
      <div><strong>${item.uc} UC</strong><small>${money(item.price)} за пакет</small></div>
      <div class="quantity-controls">
        <button type="button" data-minus="${id}" aria-label="Уменьшить количество">−</button>
        <strong>${item.quantity}</strong>
        <button type="button" data-plus="${id}" aria-label="Увеличить количество">+</button>
        <button type="button" data-remove="${id}" aria-label="Удалить пакет">×</button>
      </div>
    </div>
  `).join("");
}

grid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  const id = button.dataset.add;
  if (!cart[id]) cart[id] = { ...packs[Number(id)], quantity: 0 };
  cart[id].quantity += 1;
  renderCart();

  const cartSection = document.querySelector("#cart");

cartSection.classList.remove("cart-highlight");
void cartSection.offsetWidth;
cartSection.classList.add("cart-highlight");

setTimeout(() => {
  cartSection.classList.remove("cart-highlight");
}, 700);

const toast = document.createElement("div");
toast.className = "cart-toast";
toast.textContent = "✓ Пакет добавлен в корзину!";
document.body.appendChild(toast);

setTimeout(() => {
  toast.remove();
}, 2500);

  button.textContent = "Добавлено ✓";
  window.setTimeout(() => { button.textContent = "Добавить"; }, 700);
});

cartItems.addEventListener("click", event => {
  const plus = event.target.closest("[data-plus]");
  const minus = event.target.closest("[data-minus]");
  const remove = event.target.closest("[data-remove]");

  if (plus) cart[plus.dataset.plus].quantity += 1;
  else if (minus) {
    const id = minus.dataset.minus;
    cart[id].quantity -= 1;
    if (cart[id].quantity <= 0) delete cart[id];
  } else if (remove) delete cart[remove.dataset.remove];
  else return;

  renderCart();
});

clearButton.addEventListener("click", () => {
  cart = {};
  renderCart();
  message.textContent = "";
});

form.addEventListener("submit", event => {
  event.preventDefault();

  if (getCount() === 0) {
    message.textContent = "Сначала добавь пакет в корзину.";
    return;
  }

  const id = playerId.value.trim();
  if (!/^\d{5,20}$/.test(id)) {
    message.textContent = "Для демонстрации введи от 5 до 20 цифр.";
    playerId.focus();
    return;
  }

const orderNumber = "DEMO-" + Math.floor(100000 + Math.random() * 900000);

document.querySelector("#success-order-number").textContent = orderNumber;
document.querySelector("#success-modal").classList.add("active");

cart = {};
renderCart();
form.reset();
});

// Кнопка закрытия окна успешного заказа
const successModal = document.querySelector("#success-modal");
const successClose = document.querySelector("#success-close");

successClose.addEventListener("click", () => {
  successModal.classList.remove("active");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

successModal.addEventListener("click", event => {
  if (event.target === successModal) {
    successModal.classList.remove("active");
  }
});

renderPacks();
renderCart();
