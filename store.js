const sneakerPath = "M10,80 C10,90 20,95 35,95 L150,95 C170,95 185,85 190,70 C192,60 185,55 175,55 L160,55 C150,55 145,50 140,40 C135,25 120,15 100,15 C85,15 75,20 65,28 C55,36 45,40 35,42 C20,45 10,55 10,70 Z";

const products = [
  { id: 1, name: "Cortado Runner",     category: "sneakers", price: 64.99,  stroke: "#c98a4b", image: "images/cortado-runners.jpg"},
  { id: 2, name: "Block Court Low",     category: "sneakers", price: 72.50,  stroke: "#f1ede4", image: "images/block-court.jpg" },
  { id: 3, name: "Trailhead High-Top",  category: "sneakers", price: 89.00,  stroke: "#b3432d", image: "images/trailhead.jpg" },
  { id: 4, name: "Boardroom Oxford",    category: "corporate", price: 110.00, stroke: "#c98a4b", image: "images/boardroom.jpg" },
  { id: 5, name: "Derby Classic",       category: "corporate", price: 98.00,  stroke: "#f1ede4", image: "images/derby.jpg" },
  { id: 6, name: "Monk Strap Exec",     category: "corporate", price: 124.00, stroke: "#c98a4b", image: "images/monc.jpg" },
  { id: 7, name: "Weekend Loafer",      category: "casual", price: 58.00,  stroke: "#f1ede4", image: "images/weekend.jpg" },
  { id: 8, name: "Canvas Slip-On",      category: "casual", price: 45.00,  stroke: "#b3432d", image: "images/canvas.jpg" }
];

let currentFilter = "all";
let cart = []; // { id, qty }

const productGrid = document.getElementById('productGrid');
const filterTabs = document.getElementById('filterTabs');
const cartToggle = document.getElementById('cartToggle');
const cartDrawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');
const closeCart = document.getElementById('closeCart');
const cartItemsEl = document.getElementById('cartItems');
const emptyCartMsg = document.getElementById('emptyCartMsg');
const cartSubtotalEl = document.getElementById('cartSubtotal');
const cartCountEl = document.getElementById('cartCount');
const checkoutBtn = document.getElementById('checkoutBtn');

const checkoutOverlay = document.getElementById('checkoutOverlay');
const closeCheckout = document.getElementById('closeCheckout');
const checkoutForm = document.getElementById('checkoutForm');
const modalTotalEl = document.getElementById('modalTotal');
const formStep = document.getElementById('formStep');
const confirmStep = document.getElementById('confirmStep');
const orderNumberEl = document.getElementById('orderNumber');
const continueShoppingBtn = document.getElementById('continueShoppingBtn');

function renderProducts() {
  productGrid.innerHTML = '';
  const filtered = currentFilter === 'all'
    ? products
    : products.filter(p => p.category === currentFilter);

  filtered.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-art">
        <img src="${p.image}" alt="${p.name}">
      </div>
      <p class="product-eyebrow">${p.category}</p>
      <h4 class="product-name">${p.name}</h4>
      <div class="product-footer">
        <span class="product-price">$${p.price.toFixed(2)}</span>
        <button class="add-btn" data-id="${p.id}">Add to cart</button>
      </div>
    `;
    productGrid.appendChild(card);
  });

  productGrid.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => addToCart(parseInt(btn.dataset.id)));
  });
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  renderCart();
  openCart();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  renderCart();
}

function getSubtotal() {
  return cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + product.price * item.qty;
  }, 0);
}

function renderCart() {
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  cartCountEl.textContent = totalQty;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-cart" id="emptyCartMsg">Your cart is empty — go lace up.</p>';
    checkoutBtn.disabled = true;
  } else {
    cartItemsEl.innerHTML = '';
    cart.forEach(item => {
      const product = products.find(p => p.id === item.id);
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="cart-item-info">
          <h4>${product.name}</h4>
          <span>$${product.price.toFixed(2)} each</span>
        </div>
        <div class="qty-controls">
          <button class="qty-minus" data-id="${product.id}">−</button>
          <span>${item.qty}</span>
          <button class="qty-plus" data-id="${product.id}">+</button>
        </div>
      `;
      cartItemsEl.appendChild(row);
    });

    cartItemsEl.querySelectorAll('.qty-minus').forEach(btn =>
      btn.addEventListener('click', () => changeQty(parseInt(btn.dataset.id), -1))
    );
    cartItemsEl.querySelectorAll('.qty-plus').forEach(btn =>
      btn.addEventListener('click', () => changeQty(parseInt(btn.dataset.id), 1))
    );

    checkoutBtn.disabled = false;
  }

  const subtotal = getSubtotal();
  cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  modalTotalEl.textContent = `$${subtotal.toFixed(2)}`;
}

function openCart() {
  cartDrawer.classList.add('show');
  overlay.classList.add('show');
}

function closeCartDrawer() {
  cartDrawer.classList.remove('show');
  overlay.classList.remove('show');
}

cartToggle.addEventListener('click', openCart);
closeCart.addEventListener('click', closeCartDrawer);
overlay.addEventListener('click', closeCartDrawer);

filterTabs.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    filterTabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    renderProducts();
  });
});

document.querySelectorAll('.main-nav a').forEach(link => {
  link.addEventListener('click', () => {
    const filter = link.dataset.filter;
    filterTabs.querySelectorAll('.tab').forEach(t => {
      t.classList.toggle('active', t.dataset.filter === filter);
    });
    currentFilter = filter;
    renderProducts();
  });
});

checkoutBtn.addEventListener('click', () => {
  closeCartDrawer();
  formStep.style.display = 'block';
  confirmStep.style.display = 'none';
  checkoutOverlay.classList.add('show');
});

closeCheckout.addEventListener('click', () => {
  checkoutOverlay.classList.remove('show');
});

checkoutOverlay.addEventListener('click', (e) => {
  if (e.target === checkoutOverlay) {
    checkoutOverlay.classList.remove('show');
  }
});

checkoutForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const orderNum = 'SS-' + Math.floor(100000 + Math.random() * 900000);
  orderNumberEl.textContent = orderNum;

  formStep.style.display = 'none';
  confirmStep.style.display = 'block';

  cart = [];
  renderCart();
  checkoutForm.reset();
});

continueShoppingBtn.addEventListener('click', () => {
  checkoutOverlay.classList.remove('show');
});

renderProducts();
renderCart();
