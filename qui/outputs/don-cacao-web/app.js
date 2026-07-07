const WHATSAPP_NUMBER = "51980776693";

const products = [
  {
    id: "polvo",
    name: "Polvo de cacao",
    category: "cacao",
    badge: "Cacao puro",
    image: "assets/polvo-cacao.jpg",
    description: "Cacao puro en polvo, ideal para cocina profesional, familiar y bebidas con sabor intenso.",
    variants: [
      { label: "100 g", price: 10 },
      { label: "250 g", price: 18 }
    ]
  },
  {
    id: "chocotejas",
    name: "Chocotejas con relleno",
    category: "dulces",
    badge: "5 rellenos",
    image: "assets/chocotejas.jpg",
    description: "Chocolate artesanal con rellenos de fresa, maracuya, coco, cafe o pecana.",
    variants: [
      { label: "Unidad", price: 2 }
    ]
  },
  {
    id: "crema",
    name: "Crema untable de cacao",
    category: "cacao",
    badge: "Sin conservantes",
    image: "assets/crema-untable.jpg",
    description: "Textura suave y cremosa para untar en pan, tostadas o usar en recetas dulces.",
    variants: [
      { label: "Frasco 120 ml", price: 10 }
    ]
  },
  {
    id: "tabletas",
    name: "Tabletas de chocolate",
    category: "dulces",
    badge: "70% y 50%",
    image: "assets/tabletas.jpg",
    description: "Tabletas artesanales de chocolate oscuro 70% y chocolate 50% con agregados.",
    variants: [
      { label: "Dark 70% - 40 g", price: 8 },
      { label: "50% con mani, granola o almendra - 20 g", price: 5 }
    ]
  },
  {
    id: "licor",
    name: "Crema de cacao con pisco",
    category: "bebidas",
    badge: "Licor artesanal",
    image: "assets/licor-cacao.jpg",
    description: "Fusion de cacao peruano y pisco quebranta para regalar, celebrar o compartir.",
    variants: [
      { label: "Botella 187 ml", price: 20 },
      { label: "Botella 500 ml", price: 35 }
    ]
  },
  {
    id: "taza",
    name: "Chocolate para taza",
    category: "cacao",
    badge: "100% cacao",
    image: "assets/chocolate-taza.jpg",
    description: "Tableta de cacao puro sin azucar ni aditivos, para preparar chocolate caliente tradicional.",
    variants: [
      { label: "Tableta 100 g", price: 9 }
    ]
  },
  {
    id: "trufas",
    name: "Trufas de chocolate",
    category: "dulces",
    badge: "Confiteria",
    image: "",
    description: "Bocados artesanales de chocolate oscuro o chocolate de leche, disponibles por unidad o docena.",
    variants: [
      { label: "Unidad", price: 2 },
      { label: "Docena", price: 24 }
    ]
  }
];

let cart = [];

const productGrid = document.querySelector("#product-grid");
const cartDrawer = document.querySelector(".cart-drawer");
const cartItems = document.querySelector("[data-cart-items]");
const cartCount = document.querySelector("[data-cart-count]");
const cartTotal = document.querySelector("[data-cart-total]");
const whatsappOrder = document.querySelector("[data-whatsapp-order]");
const deliveryNote = document.querySelector("#delivery-note");
const nav = document.querySelector("#main-nav");
const menuToggle = document.querySelector(".menu-toggle");

function money(value) {
  return `S/${value}`;
}

function renderProducts(filter = "todos") {
  productGrid.innerHTML = products.map((product) => {
    const hidden = filter !== "todos" && product.category !== filter ? "hidden" : "";
    const image = product.image
      ? `<img src="${product.image}" alt="${product.name} Don Cacao">`
      : `<div class="product-placeholder">Trufas</div>`;
    const variants = product.variants.map((variant, index) => `
      <label class="variant-option">
        <span><input type="radio" name="variant-${product.id}" value="${index}" ${index === 0 ? "checked" : ""}> ${variant.label}</span>
        <strong>${money(variant.price)}</strong>
      </label>
    `).join("");

    return `
      <article class="product-card" data-category="${product.category}" data-product="${product.id}" ${hidden}>
        <div class="product-image">
          ${image}
          <span class="product-badge">${product.badge}</span>
        </div>
        <div class="product-info">
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="variant-row">
            <label>Presentacion</label>
            <div class="variant-list">${variants}</div>
          </div>
          <div class="qty-row">
            <label>Cantidad</label>
            <div class="qty-control">
              <button type="button" data-qty-minus aria-label="Restar cantidad">-</button>
              <input type="number" value="1" min="1" max="99" aria-label="Cantidad de ${product.name}">
              <button type="button" data-qty-plus aria-label="Sumar cantidad">+</button>
            </div>
          </div>
          <button class="add-btn" type="button" data-add-product>Agregar al pedido</button>
        </div>
      </article>
    `;
  }).join("");
}

function cartKey(productId, variantLabel) {
  return `${productId}-${variantLabel}`;
}

function addToCart(card) {
  const product = products.find((item) => item.id === card.dataset.product);
  const variantIndex = Number(card.querySelector("input[type='radio']:checked").value);
  const qtyInput = card.querySelector("input[type='number']");
  const quantity = Math.max(1, Number(qtyInput.value || 1));
  const variant = product.variants[variantIndex];
  const key = cartKey(product.id, variant.label);
  const existing = cart.find((item) => item.key === key);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      key,
      productId: product.id,
      name: product.name,
      variant: variant.label,
      price: variant.price,
      quantity
    });
  }

  qtyInput.value = 1;
  updateCart();
  openCart();
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = count;
  cartTotal.textContent = money(total);

  if (!cart.length) {
    cartItems.innerHTML = `<p class="empty-cart">Aun no agregas productos.</p>`;
  } else {
    cartItems.innerHTML = cart.map((item) => `
      <article class="cart-line">
        <div>
          <h3>${item.name}</h3>
          <p>${item.variant} x ${item.quantity}</p>
          <strong>${money(item.price * item.quantity)}</strong>
        </div>
        <button class="remove-line" type="button" data-remove="${item.key}" aria-label="Quitar ${item.name}">Quitar</button>
      </article>
    `).join("");
  }

  const message = buildWhatsappMessage(total);
  whatsappOrder.href = cart.length ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}` : "#";
  whatsappOrder.classList.toggle("disabled", cart.length === 0);
}

function buildWhatsappMessage(total) {
  const lines = cart.map((item) => `- ${item.name} (${item.variant}) x ${item.quantity}: ${money(item.price * item.quantity)}`);
  const note = deliveryNote.value.trim();
  return [
    "Hola Don Cacao, quiero hacer este pedido:",
    ...lines,
    `Total estimado: ${money(total)}`,
    note ? `Datos para entrega: ${note}` : "Quisiera coordinar disponibilidad, entrega y pago."
  ].join("\n");
}

function openCart() {
  document.body.classList.add("cart-open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.body.classList.remove("cart-open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-product]");
  const card = event.target.closest(".product-card");
  if (addButton && card) addToCart(card);

  if (event.target.matches("[data-qty-minus], [data-qty-plus]")) {
    const input = event.target.parentElement.querySelector("input");
    const current = Math.max(1, Number(input.value || 1));
    input.value = event.target.matches("[data-qty-plus]") ? current + 1 : Math.max(1, current - 1);
  }

  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) {
    document.querySelectorAll("[data-filter]").forEach((button) => button.classList.remove("active"));
    filterButton.classList.add("active");
    renderProducts(filterButton.dataset.filter);
  }

  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    cart = cart.filter((item) => item.key !== removeButton.dataset.remove);
    updateCart();
  }

  if (event.target.closest("[data-open-cart]")) openCart();
  if (event.target.closest("[data-close-cart]")) closeCart();

  const clearButton = event.target.closest("[data-clear-cart]");
  if (clearButton) {
    cart = [];
    updateCart();
  }

  const tourButton = event.target.closest("[data-tour]");
  if (tourButton) {
    const text = `Hola Don Cacao, quiero reservar o consultar sobre: ${tourButton.dataset.tour}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }
});

deliveryNote.addEventListener("input", updateCart);

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
});

renderProducts();
updateCart();
