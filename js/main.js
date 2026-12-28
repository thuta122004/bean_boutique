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
  const amount = Math.round(Number(value) || 0);
  return `${amount.toLocaleString("en-US")} MMK`;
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
      const price = Number(button.dataset.price);
      const existing = cart.find((item) => item.id === id);
      if (existing) {
        existing.quantity += 1;
        existing.price = price;
      } else {
        cart.push({
          id,
          name: button.dataset.name,
          price,
          quantity: 1,
        });
      }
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

  const cards = [
    ...document.querySelectorAll("#coffee-products .product-card"),
  ];
  const filterButtons = [...document.querySelectorAll(".coffee-filter")];
  const search = document.querySelector("#product-search");
  const noResults = document.querySelector(".no-results");

  if (cards.length) {
    let activeType = "all";

    function applyCoffeeFilters() {
      const term = search ? search.value.trim().toLowerCase() : "";
      let visible = 0;

      cards.forEach((card) => {
        const matchesType =
          activeType === "all" || card.dataset.type === activeType;
        const matchesSearch =
          !term ||
          (card.dataset.search + " " + card.textContent)
            .toLowerCase()
            .includes(term);
        const show = matchesType && matchesSearch;
        card.hidden = !show;
        if (show) visible++;
      });

      if (noResults) noResults.hidden = visible !== 0;
    }

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeType = button.dataset.filter;
        filterButtons.forEach((btn) =>
          btn.classList.toggle("active", btn === button),
        );
        applyCoffeeFilters();
      });
    });

    if (search) {
      search.addEventListener("input", applyCoffeeFilters);
    }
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
      feedback.textContent = `${button.dataset.plan} selected.`;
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
      alert("Thank you for purchasing from the Bean Boutique.");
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

const rssContainer = document.getElementById("rss-feed-list");
if (rssContainer) {
  const feedUrl = encodeURIComponent("https://feeds.feedburner.com/Sprudge");
  fetch(`https://api.rss2json.com/v1/api.json?rss_url=${feedUrl}`)
    .then((res) => res.json())
    .then((data) => {
      const items = (data.items || []).slice(0, 4);
      if (!items.length) {
        rssContainer.textContent = "No feed items available right now.";
        return;
      }
      rssContainer.innerHTML = items
        .map(
          (item) =>
            `<article class="rss-item"><a href="${item.link}" target="_blank" rel="noopener">${item.title}</a></article>`,
        )
        .join("");
    })
    .catch(() => {
      rssContainer.textContent = "Unable to load RSS feed.";
    });
}

function googleTranslateElementInit() {
  new google.translate.TranslateElement(
    {
      pageLanguage: "en",
      includedLanguages: "en,my,th,ja,ko,zh-CN,fr,es",
    },
    "google_translate_element",
  );
}

document.addEventListener("DOMContentLoaded", () => {
  const translateBox = document.getElementById("google_translate_element");
  if (!translateBox) return;

  const englishLabels = {
    en: "English",
    my: "Myanmar",
    th: "Thai",
    ja: "Japanese",
    ko: "Korean",
    "zh-CN": "Chinese",
    fr: "French",
    es: "Spanish",
  };

  let isUpdating = false;

  const applyLabels = () => {
    if (isUpdating) return false;
    const select = translateBox.querySelector("select.goog-te-combo");
    if (!select || select.options.length < 2) return false;

    isUpdating = true;
    try {
      const placeholderOption =
        select.querySelector('option[value=""]') || select.options[0];
      if (
        placeholderOption &&
        placeholderOption.textContent !== "Choose Language"
      ) {
        placeholderOption.textContent = "Choose Language";
      }

      Object.entries(englishLabels).forEach(([langCode, label]) => {
        const option = select.querySelector(`option[value="${langCode}"]`);
        if (option && option.textContent !== label) {
          option.textContent = label;
        }
      });

      select.style.opacity = "1";
      return true;
    } finally {
      isUpdating = false;
    }
  };

  let attempts = 0;
  const timer = setInterval(() => {
    attempts += 1;
    const select = translateBox.querySelector("select.goog-te-combo");
    if (select && !select.dataset.labelsReady) {
      select.style.opacity = "0";
    }

    if (applyLabels()) {
      const readySelect = translateBox.querySelector("select.goog-te-combo");
      if (readySelect) readySelect.dataset.labelsReady = "1";
      clearInterval(timer);
    } else if (attempts >= 200) {
      const fallbackSelect = translateBox.querySelector("select.goog-te-combo");
      if (fallbackSelect) fallbackSelect.style.opacity = "1";
      clearInterval(timer);
    }
  }, 50);

  translateBox.addEventListener("change", () => {
    const select = translateBox.querySelector("select.goog-te-combo");
    if (select) select.style.opacity = "0";
    setTimeout(applyLabels, 120);
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("welcome-modal");
  if (!modal) return;

  const STORAGE_KEY = "beanBoutiqueWelcomeSeen";
  const closeBtn = modal.querySelector(".welcome-modal-close");
  const dismissBtn = modal.querySelector(".welcome-modal-dismiss");
  const form = document.getElementById("welcome-modal-form");
  const successBox = document.getElementById("welcome-modal-success");

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    localStorage.setItem(STORAGE_KEY, "true");
  };

  if (!localStorage.getItem(STORAGE_KEY)) {
    setTimeout(() => {
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    }, 1500);
  }

  closeBtn?.addEventListener("click", closeModal);
  dismissBtn?.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEY, "true");
    form.hidden = true;
    dismissBtn.hidden = true;
    successBox.hidden = false;
  });
});
