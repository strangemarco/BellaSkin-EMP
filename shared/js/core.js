/**
 * BellaSkin — Núcleo Compartido (Configuración, Almacenes localStorage, Rutas, Utilidades, Impresión)
 */

const CONFIG = {
  brandName: 'BellaSkin',
  currencySymbol: '$',
  freeShippingThreshold: 35.0,
  flatShippingCost: 4.5,
  shippingOptions: {
    standard: { label: 'Envío estándar (24-48 h)', cost: 4.5 },
    express: { label: 'Envío Express (Hoy 2-4 h)', cost: 6.5 },
    pickup: { label: 'Retiro en tienda BellaSkin', cost: 0 }
  },
  coupons: {
    BELLA10: { type: 'percent', value: 10, label: '10% de descuento' },
    ENVIOGRATIS: { type: 'free_shipping', value: 0, label: 'Envío estándar gratis' },
    NAVIDAD15: { type: 'percent', value: 15, label: '15% Especial Navidad' }
  },
  whatsappNumber: '59170000000',
  email: 'hola@bellaskin.com',
  address: 'Av. Principal #123, Zona Central, Santa Cruz',
  bank: {
    name: 'Banco Nacional BellaSkin',
    holder: 'BellaSkin Cosmética Natural S.R.L.',
    account: '1000-4589-2210-98'
  },
  crypto: {
    ratesPerUsd: { USDT: 1.0, BTC: 0.0000105, ETH: 0.00031 },
    wallets: {
      USDT: 'TBellaSkinDemoWalletTRC20x98A7F',
      BTC: 'bc1qbellaskindemowallet000btc89k',
      ETH: '0xBe11aSk1nDemoWalletERC2094A2'
    }
  }
};

const STORAGE_KEYS = {
  cart: 'bellaskin_cart_v1',
  theme: 'bellaskin_theme_v1',
  users: 'bellaskin_users_v1',
  session: 'bellaskin_session_v1',
  orders: 'bellaskin_orders_v1',
  inventory: 'bellaskin_inventory_v1',
  staff: 'bellaskin_staff_v1'
};

const DEFAULT_PRODUCTS = [
  {
    id: 'crema-2en1-estrella',
    name: 'Crema Dual Anti-Resequedad 2 en 1',
    category: 'estrella',
    badge: 'Producto Estrella',
    price: 24.0,
    stock: 25,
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
    stock: 40,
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
    stock: 18,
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
    stock: 14,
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
    stock: 22,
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
    stock: 10,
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

const DEFAULT_STAFF = [
  {
    id: 'stf-1',
    name: 'Valeria Méndez',
    role: 'Delivery / Repartidor',
    department: 'Santa Cruz',
    phone: '+591 710 24501',
    email: 'valeria.reparto@bellaskin.com',
    status: 'activo'
  },
  {
    id: 'stf-4',
    name: 'Carlos Saucedo',
    role: 'Repartidor Express',
    department: 'Santa Cruz',
    phone: '+591 715 99320',
    email: 'carlos.delivery@bellaskin.com',
    status: 'activo'
  },
  {
    id: 'stf-2',
    name: 'Camila Rojas',
    role: 'Asesora de Ventas',
    department: 'Santa Cruz',
    phone: '+591 720 88412',
    email: 'camila.ventas@bellaskin.com',
    status: 'activo'
  },
  {
    id: 'stf-3',
    name: 'Sofía Paredes',
    role: 'Formuladora / Laboratorio',
    department: 'Cochabamba',
    phone: '+591 730 55109',
    email: 'sofia.lab@bellaskin.com',
    status: 'activo'
  }
];

const ORDER_STATUS_META = {
  confirmado: { step: 1, label: 'Confirmado', icon: 'bi-bag-check-fill', next: 'preparando' },
  preparando: { step: 2, label: 'Preparando', icon: 'bi-box-seam-fill', next: 'en_camino' },
  en_camino: { step: 3, label: 'En camino', icon: 'bi-truck', next: 'entregado' },
  entregado: { step: 4, label: 'Entregado', icon: 'bi-house-heart-fill', next: null }
};

const BOLIVIA_DEPT_COORDS = {
  'santa cruz': { lat: -17.783327, lng: -63.18214 },
  'la paz': { lat: -16.489689, lng: -68.119293 },
  cochabamba: { lat: -17.413977, lng: -66.165322 },
  chuquisaca: { lat: -19.019585, lng: -65.261963 },
  tarija: { lat: -21.53549, lng: -64.72956 },
  oruro: { lat: -17.9647, lng: -67.106 },
  potosi: { lat: -19.572281, lng: -65.755006 },
  'potosí': { lat: -19.572281, lng: -65.755006 },
  beni: { lat: -14.833333, lng: -64.9 },
  pando: { lat: -11.02671, lng: -68.76918 }
};

/* ==========================================================================
   RUTAS Y ACTIVOS MULTI-CARPETA
   ========================================================================== */
function getBasePath() {
  return document.body?.dataset.basePath || '.';
}

function resolveAsset(path) {
  const clean = String(path || '').replace(/^(\.\/|\.\.\/\.\.\/)/, '');
  if (/^https?:\/\//i.test(clean) || clean.startsWith('data:')) return clean;
  const base = getBasePath();
  return base === '.' ? clean : `${base}/${clean}`;
}

function pageUrl(pageKey) {
  const base = getBasePath();
  const routes = {
    inicio: 'index.html',
    productos: 'pages/productos/index.html',
    nosotros: 'pages/nosotros/index.html',
    contacto: 'pages/contacto/index.html',
    carrito: 'pages/carrito/index.html',
    'mis-pedidos': 'pages/mis-pedidos/index.html',
    admin: 'pages/admin/index.html'
  };
  const rel = routes[pageKey] || 'index.html';
  return base === '.' ? rel : `${base}/${rel}`;
}

/* ==========================================================================
   UTILIDADES GENERALES
   ========================================================================== */
let toastInstance = null;
let invoiceModalInstance = null;

function formatMoney(value) {
  return `${CONFIG.currencySymbol}${Number(value || 0).toFixed(2)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(name) {
  const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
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

function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast('Copiado al portapapeles.'))
      .catch(() => fallbackCopyText(text));
  } else {
    fallbackCopyText(text);
  }
}

function fallbackCopyText(text) {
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
   ALMACENES LOCALSTORAGE (INVENTARIO, CARRITO, USUARIOS, PEDIDOS, PERSONAL)
   ========================================================================== */
function loadInventory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.inventory);
    if (!raw) return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
    }
    return parsed.map((p) => ({
      ...p,
      stock: Number.isFinite(Number(p.stock)) ? Math.max(0, Number(p.stock)) : 15,
      tags: Array.isArray(p.tags) ? p.tags : [],
      benefits: Array.isArray(p.benefits) ? p.benefits : []
    }));
  } catch {
    return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  }
}

function saveInventory(list) {
  try {
    localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(list));
  } catch {
    // Ignorar en modo privado estricto
  }
}

function resetDefaultInventory() {
  const fresh = DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  saveInventory(fresh);
  return fresh;
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.cart);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && typeof entry.id === 'string')
      .map((entry) => ({
        id: entry.id,
        qty: Math.max(1, Number(entry.qty) || 1),
        selected: entry.selected !== false
      }));
  } catch {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  } catch {
    // Ignorar
  }
}

function getCartTotalUnits(cartList = loadCart()) {
  return cartList.reduce((sum, item) => sum + Math.max(1, Number(item.qty) || 1), 0);
}

function updateNavCartBadge() {
  const badge = document.getElementById('navCartCount');
  if (badge) {
    badge.textContent = String(getCartTotalUnits());
  }
}

function addToCart(productId) {
  const products = loadInventory();
  const product = products.find((p) => p.id === productId);
  if (!product) return false;

  const cart = loadCart();
  const stock = Number(product.stock ?? 0);
  const existing = cart.find((item) => item.id === productId);
  if (stock <= 0 || (existing && existing.qty >= stock)) {
    showToast(`No hay más stock disponible de "${product.name}".`);
    return false;
  }

  if (existing) {
    existing.qty += 1;
    existing.selected = true;
  } else {
    cart.push({ id: product.id, qty: 1, selected: true });
  }
  saveCart(cart);
  updateNavCartBadge();

  const badge = document.getElementById('navCartCount');
  if (badge) {
    badge.classList.remove('cart-pop');
    void badge.offsetWidth;
    badge.classList.add('cart-pop');
  }

  showToast(`"${product.name}" añadido al carrito.`);
  if (typeof window.onBellaCartChange === 'function') {
    window.onBellaCartChange();
  }
  return true;
}

function loadRegisteredUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.users);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRegisteredUsers(users) {
  try {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  } catch {
    // Ignorar
  }
}

function loadSessionUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.session);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

function saveSessionUser(user) {
  try {
    if (user) localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.session);
  } catch {
    // Ignorar
  }
}

function loadAllOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.orders);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAllOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  } catch {
    // Ignorar
  }
}

function getUserOrders(email) {
  const target = String(email || '').trim().toLowerCase();
  if (!target) return [];
  return loadAllOrders().filter((o) => (o.userEmail || '').toLowerCase() === target);
}

function seedDemoOrdersIfEmpty(user) {
  if (!user || user.email.toLowerCase() !== 'marco@bellaskin.com') return;
  if (getUserOrders(user.email).length > 0) return;

  const p1 = DEFAULT_PRODUCTS[0];
  const p2 = DEFAULT_PRODUCTS[3];
  const p3 = DEFAULT_PRODUCTS[1];

  const demoOrders = [
    {
      id: 'BS-2026-4812',
      userEmail: 'marco@bellaskin.com',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      dateLabel: 'Ayer, 15:20',
      status: 'en_camino',
      assignedStaff: 'Valeria Méndez',
      assignedStaffPhone: '+591 710 24501',
      customerName: user.name,
      destination: `${user.department || 'Santa Cruz'}, Av. Principal #123`,
      shippingLabel: 'Envío estándar (24-48 h)',
      paymentLabel: 'Pago por QR',
      paymentRef: 'QR-88120',
      subtotal: p1.price + p2.price,
      discount: 0,
      shipping: 0,
      total: p1.price + p2.price,
      items: [
        { id: p1.id, name: p1.name, image: p1.image, qty: 1, price: p1.price, lineTotal: p1.price },
        { id: p2.id, name: p2.name, image: p2.image, qty: 1, price: p2.price, lineTotal: p2.price }
      ]
    },
    {
      id: 'BS-2026-3905',
      userEmail: 'marco@bellaskin.com',
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
      dateLabel: 'Hace 6 días',
      status: 'entregado',
      assignedStaff: 'Carlos Saucedo',
      assignedStaffPhone: '+591 715 99320',
      customerName: user.name,
      destination: `${user.department || 'Santa Cruz'}, Av. Principal #123`,
      shippingLabel: 'Retiro en tienda BellaSkin',
      paymentLabel: 'Transferencia Bancaria (Banco Nacional BellaSkin)',
      paymentRef: 'TRF-22401',
      subtotal: p3.price * 2,
      discount: 0,
      shipping: 0,
      total: p3.price * 2,
      items: [
        { id: p3.id, name: p3.name, image: p3.image, qty: 2, price: p3.price, lineTotal: p3.price * 2 }
      ]
    }
  ];

  saveAllOrders([...demoOrders, ...loadAllOrders()]);
}

function loadStaff() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.staff);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.staff, JSON.stringify(DEFAULT_STAFF));
      return DEFAULT_STAFF.map((s) => ({ ...s }));
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_STAFF.map((s) => ({ ...s }));
  } catch {
    return DEFAULT_STAFF.map((s) => ({ ...s }));
  }
}

function saveStaff(list) {
  try {
    localStorage.setItem(STORAGE_KEYS.staff, JSON.stringify(list));
  } catch {
    // Ignorar
  }
}

function isDeliveryStaff(member) {
  const role = String(member?.role || '').toLowerCase();
  return role.includes('delivery') || role.includes('repartidor');
}

/* ==========================================================================
   FACTURA E IMPRESIÓN PDF LIMPIA (#printRoot)
   ========================================================================== */
function buildOrderFallbackInvoice(order) {
  return `
    <div class="d-flex justify-content-between pb-3 mb-3 border-bottom">
      <div>
        <div class="fw-bold fs-5 font-serif">Bella<span class="text-terracotta">Skin</span></div>
        <div class="small text-cocoa">${CONFIG.email}</div>
      </div>
      <div class="text-end">
        <div class="fw-bold text-terracotta">Pedido / Factura: ${escapeHtml(order.id)}</div>
        <div class="small text-cocoa">${escapeHtml(order.dateLabel)}</div>
      </div>
    </div>
    <div class="small mb-3">
      <div><strong>Cliente:</strong> ${escapeHtml(order.customerName)}</div>
      <div><strong>Entrega:</strong> ${escapeHtml(order.destination)} (${escapeHtml(order.shippingLabel || '')})</div>
      <div><strong>Pago:</strong> ${escapeHtml(order.paymentLabel || '')} ${order.paymentRef ? `· ${escapeHtml(order.paymentRef)}` : ''}</div>
    </div>
    <table class="table table-sm mb-3">
      <thead><tr><th>Producto</th><th class="text-center">Cant.</th><th class="text-end">Importe</th></tr></thead>
      <tbody>
        ${(order.items || [])
          .map(
            (i) =>
              `<tr><td>${escapeHtml(i.name)}</td><td class="text-center">${i.qty}</td><td class="text-end">${formatMoney(i.lineTotal)}</td></tr>`
          )
          .join('')}
      </tbody>
    </table>
    <div class="fw-bold text-end fs-5 text-terracotta">Total: ${formatMoney(order.total)}</div>
  `;
}

function showInvoiceModal(html) {
  const body = document.getElementById('invoiceBodyContent');
  if (body) body.innerHTML = html;
  const el = document.getElementById('invoiceModal');
  if (!el) return;
  if (!invoiceModalInstance) invoiceModalInstance = new bootstrap.Modal(el);
  invoiceModalInstance.show();
}

async function printHtmlDocument(html) {
  const printRoot = document.getElementById('printRoot');
  if (!printRoot) {
    window.print();
    return;
  }
  printRoot.innerHTML = html;
  const imgs = Array.from(printRoot.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          setTimeout(done, 2000);
        })
    )
  );

  document.body.classList.add('printing-document');
  window.addEventListener(
    'afterprint',
    () => {
      document.body.classList.remove('printing-document');
      printRoot.innerHTML = '';
    },
    { once: true }
  );

  requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
}
