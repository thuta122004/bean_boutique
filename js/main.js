/* Bean Boutique front-end prototype. Basket data is stored locally in the browser. */
const CART_KEY = "beanBoutiqueCart";

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}
function updateCartCount() {
  const count = readCart().reduce((sum, item) => sum + item.quantity, 0);
  document
    .querySelectorAll(".cart-count")
    .forEach((el) => (el.textContent = count));
}
function money(value) {
  return `$${Number(value).toFixed(2)}`;
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation",
      );
    });
  }

  document.querySelectorAll(".add-to-cart").forEach((button) => {
    button.addEventListener("click", () => {
      const cart = readCart();
      const id = button.dataset.id;
      const existing = cart.find((item) => item.id === id);
      if (existing) existing.quantity += 1;
      else
        cart.push({
          id,
          name: button.dataset.name,
          price: Number(button.dataset.price),
          quantity: 1,
        });
      saveCart(cart);
      const original = button.textContent;
      button.textContent = "Added ✓";
      button.disabled = true;
      setTimeout(() => {
        button.textContent = original;
        button.disabled = false;
      }, 900);
    });
  });

  const search = document.querySelector("#product-search");
  if (search) {
    const cards = [
      ...document.querySelectorAll("#coffee-products .product-card"),
    ];
    const noResults = document.querySelector(".no-results");
    search.addEventListener("input", () => {
      const term = search.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const match = (card.dataset.search + " " + card.textContent)
          .toLowerCase()
          .includes(term);
        card.hidden = !match;
        if (match) visible++;
      });
      noResults.hidden = visible !== 0;
    });
  }

  const cartContainer = document.querySelector("#cart-items");
  if (cartContainer) renderCart();

  const eventForm = document.querySelector("#event-form");
  if (eventForm)
    eventForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!eventForm.reportValidity()) return;
      const data = new FormData(eventForm);
      const subject = encodeURIComponent("Bean Boutique event registration");
      const body = encodeURIComponent(
        `Event: ${data.get("event")}\nName: ${data.get("firstName")} ${data.get("lastName")}\nEmail: ${data.get("email")}`,
      );
      window.location.href = `mailto:hello@beanboutique.example?subject=${subject}&body=${body}`;
    });

  const newsletter = document.querySelector("#newsletter-form");
  if (newsletter)
    newsletter.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!newsletter.reportValidity()) return;
      const email = document.querySelector("#newsletter-email").value;
      window.location.href = `mailto:hello@beanboutique.example?subject=${encodeURIComponent("Bean Boutique newsletter signup")}&body=${encodeURIComponent("Please add me to the mailing list: " + email)}`;
    });

  document.querySelectorAll(".plan-select").forEach((button) =>
    button.addEventListener("click", () => {
      const feedback = document.querySelector("#plan-feedback");
      feedback.textContent = `${button.dataset.plan} selected. This prototype does not process subscription payments.`;
    }),
  );

  const cookieNotice = document.querySelector(".cookie-notice");
  if (cookieNotice) {
    if (localStorage.getItem("beanBoutiqueNoticeAccepted") === "yes")
      cookieNotice.hidden = true;
    const accept = cookieNotice.querySelector(".cookie-accept");
    if (accept)
      accept.addEventListener("click", () => {
        localStorage.setItem("beanBoutiqueNoticeAccepted", "yes");
        cookieNotice.hidden = true;
      });
  }

  const checkout = document.querySelector("#checkout-button");
  if (checkout)
    checkout.addEventListener("click", () => {
      alert(
        "Thank you for trying the Bean Boutique prototype. Online checkout and payments are not enabled.",
      );
    });
});

function renderCart() {
  const container = document.querySelector("#cart-items");
  const cart = readCart();
  container.innerHTML = "";
  if (!cart.length) {
    container.innerHTML =
      '<p class="empty-cart">Your basket is empty. Explore our coffee and equipment to add something you love.</p>';
  } else {
    cart.forEach((item) => {
      const row = document.createElement("article");
      row.className = "cart-row";
      const details = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = item.name;
      const price = document.createElement("p");
      price.textContent = `${money(item.price)} each`;
      details.append(title, price);

      const quantity = document.createElement("div");
      quantity.className = "quantity-control";
      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      minus.setAttribute("aria-label", `Decrease ${item.name} quantity`);
      const number = document.createElement("span");
      number.textContent = item.quantity;
      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      plus.setAttribute("aria-label", `Increase ${item.name} quantity`);
      minus.addEventListener("click", () => changeQuantity(item.id, -1));
      plus.addEventListener("click", () => changeQuantity(item.id, 1));
      quantity.append(minus, number, plus);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-item";
      remove.textContent = "Remove";
      remove.addEventListener("click", () => {
        saveCart(readCart().filter((product) => product.id !== item.id));
        renderCart();
      });
      row.append(details, quantity, remove);
      container.append(row);
    });
  }
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  document.querySelector("#cart-subtotal").textContent = money(subtotal);
  document.querySelector("#cart-total").textContent = money(subtotal);
}
function changeQuantity(id, amount) {
  const cart = readCart();
  const item = cart.find((product) => product.id === id);
  if (!item) return;
  item.quantity += amount;
  saveCart(cart.filter((product) => product.quantity > 0));
  renderCart();
}
