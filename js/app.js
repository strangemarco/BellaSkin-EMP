/**
 * BellaSkin — Lógica principal de tienda, carrito, facturación, pagos y BellaBot IA.
 * Diseñado para funcionar tanto en servidor web como abriendo index.html directamente (file://).
 */

/* ==========================================================================
   1. CONFIGURACIÓN CENTRAL (Edita estos valores fácilmente)
   ========================================================================== */
const CONFIG = {
  brandName: 'BellaSkin',
  currencySymbol: '$', // Cámbialo a 'Bs. ' si deseas precios en Bolivianos
  freeShippingThreshold: 35.0,
  flatShippingCost: 4.5,
  whatsappNumber: '59170000000',
  email: 'hola@bellaskin.com',
  bank: {
    name: 'Banco Nacional BellaSkin',
    holder: 'BellaSkin Cosmética Natural S.R.L.',
    account: '1000-4589-2210-98'
  },
  crypto: {
    // Tasas referenciales para cálculo en vivo (puedes actualizarlas o conectar una API)
    ratesPerUsd: {
      USDT: 1.0,
      BTC: 0.0000105,
      ETH: 0.00031
    },
    wallets: {
      USDT: 'TBellaSkinDemoWalletTRC20x98A7F',
      BTC: 'bc1qbellaskindemowallet000btc89k',
      ETH: '0xBe11aSk1nDemoWalletERC2094A2'
    }
  }
};

/* ==========================================================================
   2. CATÁLOGO DE PRODUCTOS (6 productos BellaSkin)
   ========================================================================== */
const PRODUCTS = [
  {
    id: 'crema-2en1-estrella',
    name: 'Crema Dual Anti-Resequedad 2 en 1',
    category: 'estrella',
    badge: 'Producto Estrella',
    price: 24.0,
    image: 'assets/images/prod-duo-estrella.png',
    tags: ['Colágeno', 'Aceite de Coco', 'Vitamina D', 'Recargable'],
    shortDesc:
      'Nuestro envase dual insignia con dos fórmulas complementarias: hidratación ligera para todo el rostro y nutrición intensa para pómulos.',
    benefits: [
      'Cámara 1 (Cara): emulsión fluida de rápida absorción contra la tirantez diaria.',
      'Cámara 2 (Pómulos): bálsamo emoliente que sella la humedad y aporta luminosidad.',
      'Tarro exterior reutilizable + cápsula intercambiable eco-amigable (50 g totales).'
    ]
  },
  {
    id: 'recarga-dual-pod',
    name: 'Cápsula Recargable 2 en 1 (Refill)',
    category: 'recargas',
    badge: 'Cero Envases de Más',
    price: 16.5,
    image: 'assets/images/prod-recarga-pod.png',
    tags: ['Eco-Pod', 'Colágeno', 'Vitamina D'],
    shortDesc:
      'Repuesto interior con las dos fórmulas originales BellaSkin. Conserva tu envase principal y ahorra hasta un 30% en cada compra.',
    benefits: [
      'Reduce el uso de plástico en más de un 75% frente a un tarro convencional.',
      'Encaje hermético en segundos dentro de tu envase BellaSkin 2 en 1.',
      'Fórmula fresca con aceite de coco virgen, colágeno y vitamina D.'
    ]
  },
  {
    id: 'balsamo-pomulos-coco',
    name: 'Bálsamo Intensivo Pómulos Radiantes',
    category: 'complementos',
    badge: 'Zona Pómulos',
    price: 15.0,
    image: 'assets/images/prod-balsamo-pomulos.png',
    tags: ['Aceite de Coco', 'Escudo Anti-Resequedad'],
    shortDesc:
      'Tratamiento concentrado para pómulos expuestos al viento, sol o aire acondicionado. Nutre y devuelve el brillo saludable.',
    benefits: [
      'Textura sedosa no pegajosa ideal para pieles muy secas o descamadas.',
      'Refuerza la barrera lipídica natural en mejillas altas.',
      'Formato compacto de 25 g ideal para llevar en el bolso.'
    ]
  },
  {
    id: 'serum-vitamina-d',
    name: 'Sérum Potenciador Vitamina D + Colágeno',
    category: 'complementos',
    badge: 'Alta Absorción',
    price: 19.5,
    image: 'assets/images/prod-serum-vitd.png',
    tags: ['Vitamina D', 'Colágeno', 'Pre-Crema'],
    shortDesc:
      'Gotas iluminadoras de uso diario antes de tu crema BellaSkin 2 en 1 para multiplicar la retención de agua hasta por 24 horas.',
    benefits: [
      'Aporta suavidad inmediata a pieles apagadas por deshidratación.',
      'Textura oleo-acuosa liviana sin sensación grasosa.',
      'Frasco gotero de vidrio ámbar reciclable (30 ml).'
    ]
  },
  {
    id: 'limpiador-cremoso-coco',
    name: 'Leche Limpiadora Suave de Coco',
    category: 'complementos',
    badge: 'Paso 1 Rutina',
    price: 14.0,
    image: 'assets/images/prod-limpiador-coco.png',
    tags: ['Aceite de Coco', 'Sin Sulfatos', 'Piel Seca'],
    shortDesc:
      'Limpia impurezas y protector solar sin resecar ni alterar el pH natural del rostro antes de aplicar tus dos fórmulas.',
    benefits: [
      'Base cremosa con aceite de coco prensado en frío que calma la tirantez.',
      'Libre de alcoholes secantes y sulfatos agresivos.',
      'Envase dosificador de 150 ml.'
    ]
  },
  {
    id: 'kit-ritual-completo',
    name: 'Kit Ritual Completo BellaSkin + Refill',
    category: 'estrella',
    badge: 'Ahorro Pack',
    price: 49.0,
    image: 'assets/images/prod-kit-ritual.png',
    tags: ['2 en 1 + Sérum + Refill', 'Envío Gratis'],
    shortDesc:
      'Incluye la Crema Dual 2 en 1, una Cápsula Recargable adicional y el Sérum Vitamina D + Colágeno. Todo lo que tu piel seca necesita.',
    benefits: [
      'Hasta 4 meses de cuidado continuo para rostro y pómulos.',
      'Califica automáticamente para envío gratuito.',
      'Empaque de regalo listo para obsequiar.'
    ]
  }
];

/* ==========================================================================
   3. ESTADO GLOBAL Y UTILIDADES
   ========================================================================== */
const CART_STORAGE_KEY = 'bellaskin_cart_v1';
let cart = loadCart();
let activeCategory = 'all';
let productModalInstance = null;
let invoiceModalInstance = null;
let toastInstance = null;

function formatMoney(value) {
  return `${CONFIG.currencySymbol}${Number(value).toFixed(2)}`;
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignorar si localStorage no está disponible en modo privado estricto
  }
}

function showToast(message) {
  const toastEl = document.getElementById('bellaToast');
  const textEl = document.getElementById('bellaToastText');
  if (!toastEl || !textEl) return;
  textEl.textContent = message;
  if (!toastInstance) {
    toastInstance = new bootstrap.Toast(toastEl, { delay: 2600 });
  }
  toastInstance.show();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ==========================================================================
   4. RENDERIZADO DE PRODUCTOS Y MODAL DE DETALLE
   ========================================================================== */
function renderProducts(category = 'all') {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const filtered =
    category === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);

  grid.innerHTML = filtered
    .map(
      (product) => `
      <div class="col-md-6 col-lg-4">
        <article class="product-card">
          <div class="product-img-wrap">
            <img src="${product.image}" alt="${escapeHtml(product.name)}" loading="lazy" />
            <span class="product-badge-top">${escapeHtml(product.badge)}</span>
          </div>
          <div class="p-4 d-flex flex-column flex-grow-1">
            <div class="d-flex flex-wrap gap-1 mb-2">
              ${product.tags
                .map((tag) => `<span class="product-tag">${escapeHtml(tag)}</span>`)
                .join('')}
            </div>
            <h3 class="h5 fw-bold mb-2">${escapeHtml(product.name)}</h3>
            <p class="small text-cocoa mb-3 flex-grow-1">${escapeHtml(product.shortDesc)}</p>
            <div class="d-flex justify-content-between align-items-center pt-3 border-top gap-2">
              <span class="product-price mb-0">${formatMoney(product.price)}</span>
              <div class="d-flex gap-2">
                <button
                  type="button"
                  class="btn btn-sm btn-outline-terracotta px-3"
                  data-action="quick-view"
                  data-id="${product.id}"
                  aria-label="Ver detalles de ${escapeHtml(product.name)}"
                >
                  Detalles
                </button>
                <button
                  type="button"
                  class="btn btn-sm btn-terracotta px-3"
                  data-action="add-to-cart"
                  data-id="${product.id}"
                >
                  <i class="bi bi-bag-plus me-1"></i>Añadir al carrito
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    `
    )
    .join('');
}

function openProductModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  document.getElementById('modalProdImg').src = product.image;
  document.getElementById('modalProdImg').alt = product.name;
  document.getElementById('modalProdBadge').textContent = product.badge;
  document.getElementById('modalProdTitle').textContent = product.name;
  document.getElementById('modalProdDesc').textContent = product.shortDesc;
  document.getElementById('modalProdPrice').textContent = formatMoney(product.price);

  const benefitsHtml = `
    <div class="fw-bold mb-1 text-dark">Beneficios destacados:</div>
    <ul class="ps-3 mb-0">
      ${product.benefits.map((b) => `<li class="mb-1">${escapeHtml(b)}</li>`).join('')}
    </ul>
  `;
  document.getElementById('modalProdBenefits').innerHTML = benefitsHtml;

  const modalAddBtn = document.getElementById('modalAddToCartBtn');
  modalAddBtn.dataset.id = product.id;

  const modalEl = document.getElementById('productModal');
  if (!productModalInstance) {
    productModalInstance = new bootstrap.Modal(modalEl);
  }
  productModalInstance.show();
}

/* ==========================================================================
   5. CARRITO DE COMPRAS Y CÁLCULO DE TOTALES
   ========================================================================== */
function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, qty: 1 });
  }
  saveCart();
  renderCart();
  showToast(`"${product.name}" añadido al carrito.`);
}

function updateCartQty(productId, delta) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== productId);
  }
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((entry) => entry.id !== productId);
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

function calculateTotals() {
  let subtotal = 0;
  let itemCount = 0;
  const detailedItems = [];

  for (const entry of cart) {
    const product = PRODUCTS.find((p) => p.id === entry.id);
    if (!product) continue;
    const lineTotal = product.price * entry.qty;
    subtotal += lineTotal;
    itemCount += entry.qty;
    detailedItems.push({
      ...product,
      qty: entry.qty,
      lineTotal
    });
  }

  const shipping =
    subtotal === 0 || subtotal >= CONFIG.freeShippingThreshold ? 0 : CONFIG.flatShippingCost;
  const total = subtotal + shipping;

  return { detailedItems, itemCount, subtotal, shipping, total };
}

function renderCart() {
  const container = document.getElementById('cartItemsContainer');
  const navBadge = document.getElementById('navCartCount');
  const clearBtn = document.getElementById('clearCartBtn');
  const subtotalEl = document.getElementById('cartSubtotal');
  const shippingEl = document.getElementById('cartShipping');
  const totalEl = document.getElementById('cartTotal');
  const freeGoalEl = document.getElementById('freeShippingGoal');
  const qrAmountEl = document.getElementById('qrLiveAmount');

  const { detailedItems, itemCount, subtotal, shipping, total } = calculateTotals();

  if (navBadge) navBadge.textContent = String(itemCount);
  if (freeGoalEl) freeGoalEl.textContent = formatMoney(CONFIG.freeShippingThreshold);
  if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
  if (shippingEl) {
    shippingEl.textContent =
      subtotal === 0 ? formatMoney(0) : shipping === 0 ? '¡Gratis!' : formatMoney(shipping);
  }
  if (totalEl) totalEl.textContent = formatMoney(total);
  if (qrAmountEl) qrAmountEl.textContent = formatMoney(total);

  updateCryptoDisplay(total);

  if (!container) return;

  if (detailedItems.length === 0) {
    if (clearBtn) clearBtn.classList.add('d-none');
    container.innerHTML = `
      <div class="text-center py-4 px-3 bg-cream-soft rounded-4 border">
        <i class="bi bi-bag-heart fs-1 text-terracotta d-block mb-2"></i>
        <p class="fw-semibold mb-1">Tu carrito está vacío</p>
        <p class="small text-cocoa mb-3">
          Agrega nuestra Crema Dual 2 en 1 o sus recargas para comenzar tu pedido.
        </p>
        <a href="#productos" class="btn btn-sm btn-terracotta">Explorar productos</a>
      </div>
    `;
    return;
  }

  if (clearBtn) clearBtn.classList.remove('d-none');

  container.innerHTML = detailedItems
    .map(
      (item) => `
      <div class="cart-item-row d-flex align-items-center gap-3">
        <img src="${item.image}" alt="${escapeHtml(item.name)}" class="cart-item-thumb" />
        <div class="flex-grow-1 min-w-0">
          <div class="fw-bold small text-truncate">${escapeHtml(item.name)}</div>
          <div class="small text-cocoa">${formatMoney(item.price)} c/u</div>
          <div class="d-flex align-items-center justify-content-between mt-2">
            <div class="qty-stepper">
              <button type="button" data-cart-action="dec" data-id="${item.id}" aria-label="Disminuir cantidad">−</button>
              <span>${item.qty}</span>
              <button type="button" data-cart-action="inc" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
            </div>
            <span class="fw-bold text-terracotta">${formatMoney(item.lineTotal)}</span>
          </div>
        </div>
        <button
          type="button"
          class="btn btn-sm text-danger border-0 p-1"
          data-cart-action="remove"
          data-id="${item.id}"
          aria-label="Eliminar ${escapeHtml(item.name)}"
        >
          <i class="bi bi-x-circle fs-5"></i>
        </button>
      </div>
    `
    )
    .join('');
}

/* ==========================================================================
   6. FORMAS DE PAGO (QR, TRANSFERENCIA BANCARIA, CRIPTOMONEDAS)
   ========================================================================== */
function updatePaymentPanels() {
  const selected = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'qr';
  const panelQR = document.getElementById('panelPayQR');
  const panelBank = document.getElementById('panelPayBank');
  const panelCrypto = document.getElementById('panelPayCrypto');

  panelQR?.classList.toggle('d-none', selected !== 'qr');
  panelBank?.classList.toggle('d-none', selected !== 'bank');
  panelCrypto?.classList.toggle('d-none', selected !== 'crypto');
}

function updateCryptoDisplay(totalUsd) {
  const select = document.getElementById('cryptoCoinSelect');
  const eqBadge = document.getElementById('cryptoEquivalent');
  const walletEl = document.getElementById('cryptoWalletDisplay');
  if (!select || !eqBadge || !walletEl) return;

  const coin = select.value || 'USDT';
  const rate = CONFIG.crypto.ratesPerUsd[coin] ?? 1;
  const amount = totalUsd * rate;
  const decimals = coin === 'USDT' ? 2 : 6;

  eqBadge.textContent = `${amount.toFixed(decimals)} ${coin}`;
  walletEl.textContent = CONFIG.crypto.wallets[coin] || '';
}

function copyTargetText(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;
  const text = el.textContent.trim();

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast('Copiado al portapapeles.'))
      .catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand('copy');
    showToast('Copiado al portapapeles.');
  } catch {
    showToast('Selecciona y copia el dato manualmente.');
  }
  document.body.removeChild(area);
}

/* ==========================================================================
   7. FACTURACIÓN FINAL Y CONFIRMACIÓN DE COMPRA
   ========================================================================== */
function handleCheckoutSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const { detailedItems, subtotal, shipping, total } = calculateTotals();

  if (detailedItems.length === 0) {
    showToast('Agrega al menos un producto al carrito antes de comprar.');
    document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' });
    return;
  }

  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    showToast('Completa los campos obligatorios de facturación.');
    return;
  }

  const paymentMethod =
    document.querySelector('input[name="paymentMethod"]:checked')?.value || 'qr';

  let paymentLabel = 'Pago por QR';
  let paymentRef = document.getElementById('qrRef')?.value.trim() || 'Confirmación automática QR';

  if (paymentMethod === 'bank') {
    paymentLabel = `Transferencia Bancaria (${CONFIG.bank.name})`;
    paymentRef =
      document.getElementById('bankRef')?.value.trim() || `Cuenta ${CONFIG.bank.account}`;
  } else if (paymentMethod === 'crypto') {
    const coin = document.getElementById('cryptoCoinSelect')?.value || 'USDT';
    const eqText = document.getElementById('cryptoEquivalent')?.textContent || '';
    paymentLabel = `Criptomonedas — ${coin} (${eqText})`;
    paymentRef = document.getElementById('cryptoHash')?.value.trim() || 'Pendiente de hash TxID';
  }

  const invoiceCode = `BS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const dateStr = new Date().toLocaleString('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  const billName = document.getElementById('billName').value.trim();
  const billTaxId = document.getElementById('billTaxId').value.trim();
  const billEmail = document.getElementById('billEmail').value.trim();
  const billPhone = document.getElementById('billPhone').value.trim();
  const billAddress = document.getElementById('billAddress').value.trim();

  const invoiceHtml = `
    <div class="d-flex flex-column flex-sm-row justify-content-between gap-3 pb-3 mb-3 border-bottom">
      <div>
        <div class="fw-bold fs-5 font-serif">Bella<span class="text-terracotta">Skin</span></div>
        <div class="small text-cocoa">Cuidado facial 2 en 1 recargable</div>
        <div class="small text-cocoa">${CONFIG.email}</div>
      </div>
      <div class="text-sm-end">
        <div class="fw-bold text-terracotta">Factura Nro: ${invoiceCode}</div>
        <div class="small text-cocoa">Fecha: ${escapeHtml(dateStr)}</div>
        <span class="badge rounded-pill text-bg-success mt-1">Pedido Confirmado</span>
      </div>
    </div>

    <div class="row g-3 mb-4 small">
      <div class="col-sm-6">
        <div class="p-3 bg-cream-soft rounded-3 border h-100">
          <div class="fw-bold mb-1">Datos de Facturación</div>
          <div><strong>Cliente:</strong> ${escapeHtml(billName)}</div>
          <div><strong>NIT / CI:</strong> ${escapeHtml(billTaxId)}</div>
          <div><strong>Correo:</strong> ${escapeHtml(billEmail)}</div>
          <div><strong>Teléfono:</strong> ${escapeHtml(billPhone)}</div>
        </div>
      </div>
      <div class="col-sm-6">
        <div class="p-3 bg-cream-soft rounded-3 border h-100">
          <div class="fw-bold mb-1">Entrega y Forma de Pago</div>
          <div><strong>Dirección:</strong> ${escapeHtml(billAddress)}</div>
          <div><strong>Método:</strong> ${escapeHtml(paymentLabel)}</div>
          <div><strong>Referencia:</strong> ${escapeHtml(paymentRef)}</div>
        </div>
      </div>
    </div>

    <div class="table-responsive mb-3">
      <table class="table table-sm align-middle mb-0">
        <thead class="table-light">
          <tr>
            <th>Producto</th>
            <th class="text-center">Cant.</th>
            <th class="text-end">Unitario</th>
            <th class="text-end">Importe</th>
          </tr>
        </thead>
        <tbody>
          ${detailedItems
            .map(
              (item) => `
            <tr>
              <td>${escapeHtml(item.name)}</td>
              <td class="text-center">${item.qty}</td>
              <td class="text-end">${formatMoney(item.price)}</td>
              <td class="text-end fw-semibold">${formatMoney(item.lineTotal)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <div class="bg-cream-soft rounded-3 p-3 border small">
      <div class="d-flex justify-content-between mb-1">
        <span>Subtotal</span>
        <span>${formatMoney(subtotal)}</span>
      </div>
      <div class="d-flex justify-content-between mb-2">
        <span>Envío</span>
        <span>${shipping === 0 ? 'Gratis' : formatMoney(shipping)}</span>
      </div>
      <div class="d-flex justify-content-between fw-bold fs-5 border-top pt-2">
        <span>Total Facturado</span>
        <span class="text-terracotta">${formatMoney(total)}</span>
      </div>
    </div>
    <p class="small text-cocoa mt-3 mb-0">
      <i class="bi bi-shield-check text-terracotta me-1"></i>
      Recuerda realizar una prueba de parche en el antebrazo antes del primer uso.
    </p>
  `;

  document.getElementById('invoiceBodyContent').innerHTML = invoiceHtml;

  const modalEl = document.getElementById('invoiceModal');
  if (!invoiceModalInstance) {
    invoiceModalInstance = new bootstrap.Modal(modalEl);
  }
  invoiceModalInstance.show();

  clearCart();
  form.reset();
  form.classList.remove('was-validated');
  updatePaymentPanels();
}

/* ==========================================================================
   8. FORMULARIO DE CONTACTO
   ========================================================================== */
function handleContactSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const alertBox = document.getElementById('contactSuccessAlert');

  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    showToast('Por favor completa nombre, correo y mensaje.');
    return;
  }

  form.classList.remove('was-validated');
  form.reset();
  if (alertBox) {
    alertBox.classList.remove('d-none');
    setTimeout(() => alertBox.classList.add('d-none'), 6500);
  }
  showToast('Mensaje enviado con éxito.');
}

/* ==========================================================================
   9. CHATBOT VIRTUAL: BELLABOT IA
   ==========================================================================
   Nota para integración futura con IA generativa (ej. Gemini API):
   Puedes reemplazar `generateBotReply(userText)` por una llamada `fetch()`
   a tu endpoint backend / serverless que consulte la API de Gemini enviando
   el catálogo y la descripción de BellaSkin como contexto del sistema.
   ========================================================================== */
function appendChatMessage(htmlContent, sender = 'bot') {
  const container = document.getElementById('chatbotMessages');
  if (!container) return;

  const msg = document.createElement('div');
  msg.className = `chat-msg chat-msg--${sender}`;
  msg.innerHTML = htmlContent;
  container.appendChild(msg);
  container.scrollTop = container.scrollHeight;
}

function generateBotReply(rawQuery) {
  const q = rawQuery.toLowerCase();

  if (q.includes('2 en 1') || q.includes('fórmula') || q.includes('formula') || q.includes('pómulo') || q.includes('pomulo') || q.includes('cara')) {
    return `
      ¡Excelente pregunta! Nuestra <strong>Crema Dual 2 en 1</strong> trae <strong>dos fórmulas en un mismo envase recargable</strong>:
      <br>• <strong>Rostro (Cara):</strong> textura ligera que hidrata sin sensación pesada.
      <br>• <strong>Pómulos:</strong> bálsamo más nutritivo para esa zona que tiende a resecarse más.
      <div class="mt-2">
        <button type="button" class="btn btn-sm btn-terracotta py-1 px-2" data-bot-add="crema-2en1-estrella">
          + Añadir Crema 2 en 1 (${formatMoney(24)})
        </button>
      </div>
    `;
  }

  if (q.includes('ingrediente') || q.includes('colágeno') || q.includes('colageno') || q.includes('coco') || q.includes('vitamina') || q.includes('resequedad') || q.includes('seca')) {
    return `
      Nuestras fórmulas están diseñadas específicamente para <strong>evitar la resequedad de la piel</strong> combinando tres activos clave:
      <br>• <strong>Colágeno:</strong> aporta elasticidad y retiene hidratación.
      <br>• <strong>Aceite de coco:</strong> suaviza y sella la humedad al instante.
      <br>• <strong>Vitamina D:</strong> ayuda a reparar y proteger la barrera cutánea.
      <br><span class="text-cocoa">Tip: haz siempre una prueba de parche antes de usar.</span>
    `;
  }

  if (q.includes('pago') || q.includes('qr') || q.includes('transferencia') || q.includes('cripto') || q.includes('envío') || q.includes('envio')) {
    return `
      Aceptamos <strong>Pago QR</strong>, <strong>Transferencia Bancaria</strong> y <strong>Criptomonedas (USDT, BTC, ETH)</strong> desde la sección <a href="#carrito" class="fw-bold text-terracotta">Carrito y Facturación</a>.
      <br>Además, el envío es <strong>gratis</strong> en pedidos desde ${formatMoney(CONFIG.freeShippingThreshold)}.
    `;
  }

  if (q.includes('muestra') || q.includes('whatsapp') || q.includes('gratis')) {
    return `
      ¡Puedes pedir tu <strong>muestra gratis</strong> escribiéndonos directo por WhatsApp!
      <div class="mt-2">
        <a href="https://wa.me/${CONFIG.whatsappNumber}?text=Hola%20BellaSkin%2C%20quiero%20pedir%20mi%20muestra%20gratis." target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-terracotta py-1 px-2">
          <i class="bi bi-whatsapp me-1"></i>Pedir muestra por WhatsApp
        </a>
      </div>
    `;
  }

  if (q.includes('recarga') || q.includes('refill') || q.includes('envase')) {
    return `
      Nuestro sistema es <strong>recargable ("Cero envases de más")</strong>: compras tu tarro dual una vez y luego solo reemplazas la <strong>Cápsula Recargable (${formatMoney(16.5)})</strong>.
    `;
  }

  if (q.includes('precio') || q.includes('cuesta') || q.includes('producto') || q.includes('catálogo') || q.includes('catalogo')) {
    return `
      Nuestra <strong>Crema Dual 2 en 1</strong> cuesta <strong>${formatMoney(24)}</strong>, la <strong>Cápsula Recargable</strong> <strong>${formatMoney(16.5)}</strong> y el <strong>Kit Ritual Completo</strong> <strong>${formatMoney(49)}</strong>. Puedes ver todos en la sección <a href="#productos" class="fw-bold text-terracotta">Productos</a>.
    `;
  }

  if (q.includes('hola') || q.includes('buenos') || q.includes('buenas')) {
    return '¡Hola! Soy BellaBot, tu asesora de piel BellaSkin. ¿Quieres saber cómo funciona nuestra crema 2 en 1 para cara y pómulos o consultar precios y envíos?';
  }

  return `
    Puedo ayudarte con dudas sobre nuestra <strong>crema 2 en 1 (cara y pómulos)</strong>, ingredientes (colágeno, aceite de coco y vitamina D), recargas, muestras gratis por WhatsApp o métodos de pago (QR, transferencia y cripto). ¡Elige una opción rápida o escríbeme!
  `;
}

function submitChatQuery(text) {
  const clean = text.trim();
  if (!clean) return;
  appendChatMessage(escapeHtml(clean), 'user');

  setTimeout(() => {
    appendChatMessage(generateBotReply(clean), 'bot');
  }, 260);
}

/* ==========================================================================
   10. INICIALIZACIÓN Y EVENTOS DEL DOM
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Inicializar textos de configuración bancaria
  const bankNameEl = document.getElementById('bankNameDisplay');
  const bankHolderEl = document.getElementById('bankHolderDisplay');
  const bankAccEl = document.getElementById('bankAccountDisplay');
  if (bankNameEl) bankNameEl.textContent = CONFIG.bank.name;
  if (bankHolderEl) bankHolderEl.textContent = CONFIG.bank.holder;
  if (bankAccEl) bankAccEl.textContent = CONFIG.bank.account;

  renderProducts(activeCategory);
  renderCart();
  updatePaymentPanels();

  // Sombra al hacer scroll en navbar
  const navbar = document.querySelector('.navbar-bellaskin');
  window.addEventListener('scroll', () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    }
  });

  // Filtros de productos
  document.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category || 'all';
      renderProducts(activeCategory);
    });
  });

  // Delegación de eventos en tarjetas de productos
  document.getElementById('productsGrid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'add-to-cart') addToCart(id);
    if (action === 'quick-view') openProductModal(id);
  });

  // Botón añadir dentro del modal de detalle
  document.getElementById('modalAddToCartBtn')?.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.id;
    if (id) {
      addToCart(id);
      productModalInstance?.hide();
    }
  });

  // Delegación de eventos en ítems del carrito
  document.getElementById('cartItemsContainer')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cart-action]');
    if (!btn) return;
    const { cartAction, id } = btn.dataset;
    if (cartAction === 'inc') updateCartQty(id, 1);
    if (cartAction === 'dec') updateCartQty(id, -1);
    if (cartAction === 'remove') removeFromCart(id);
  });

  document.getElementById('clearCartBtn')?.addEventListener('click', () => {
    clearCart();
    showToast('Carrito vaciado.');
  });

  // Métodos de pago y selector cripto
  document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener('change', updatePaymentPanels);
  });

  document.getElementById('cryptoCoinSelect')?.addEventListener('change', () => {
    const { total } = calculateTotals();
    updateCryptoDisplay(total);
  });

  // Botones de copiar cuenta/wallet
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => copyTargetText(btn.dataset.copyTarget));
  });

  // Checkout y Contacto
  document.getElementById('checkoutForm')?.addEventListener('submit', handleCheckoutSubmit);
  document.getElementById('contactForm')?.addEventListener('submit', handleContactSubmit);

  // Cerrar navbar colapsable en móvil al hacer clic en un enlace
  const navCollapse = document.getElementById('mainNav');
  document.querySelectorAll('#mainNav .nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (navCollapse && navCollapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  });

  // Chatbot BellaBot
  const chatWindow = document.getElementById('chatbotWindow');
  const openChatBtn = document.getElementById('openChatbotBtn');
  const closeChatBtn = document.getElementById('closeChatbotBtn');
  const chatForm = document.getElementById('chatbotForm');
  const chatInput = document.getElementById('chatbotInput');

  appendChatMessage(
    '¡Hola! Soy <strong>BellaBot</strong>. Pregúntame cómo nuestra crema <strong>2 en 1</strong> combate la resequedad en rostro y pómulos, sobre sus ingredientes o cómo comprar.'
  );

  openChatBtn?.addEventListener('click', () => {
    chatWindow?.classList.remove('d-none');
    openChatBtn.classList.add('d-none');
    chatInput?.focus();
  });

  closeChatBtn?.addEventListener('click', () => {
    chatWindow?.classList.add('d-none');
    openChatBtn?.classList.remove('d-none');
  });

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chatInput) return;
    submitChatQuery(chatInput.value);
    chatInput.value = '';
  });

  document.querySelectorAll('.chat-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      submitChatQuery(chip.dataset.query || chip.textContent);
    });
  });

  // Añadir producto desde recomendación del bot
  document.getElementById('chatbotMessages')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-bot-add]');
    if (!btn) return;
    addToCart(btn.dataset.botAdd);
  });
});
