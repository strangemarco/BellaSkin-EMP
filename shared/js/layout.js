/**
 * BellaSkin — Shell Compartido (Header/Navbar, Perfil, Auth, Temas Claro/Navidad, BellaBot, Footer, Reveals)
 */

let currentUser = loadSessionUser();
let pendingAuthRedirect = null;
let authModalInstance = null;
let editProfileModalInstance = null;
let revealObserver = null;

/* ==========================================================================
   TEMAS: CLARO (ORIGINAL) vs NAVIDAD
   ========================================================================== */
function renderSnowflakes(active) {
  const container = document.getElementById('snowContainer');
  if (!container) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!active || prefersReduced) {
    container.innerHTML = '';
    return;
  }

  const glyphs = ['❄', '❅', '✦', '•'];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 26; i += 1) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    flake.textContent = glyphs[i % glyphs.length];
    flake.style.left = `${(Math.random() * 100).toFixed(2)}%`;
    flake.style.fontSize = `${(10 + Math.random() * 11).toFixed(1)}px`;
    flake.style.opacity = (0.45 + Math.random() * 0.45).toFixed(2);
    flake.style.animationDuration = `${(8 + Math.random() * 9).toFixed(2)}s`;
    flake.style.animationDelay = `${(-Math.random() * 10).toFixed(2)}s`;
    flake.style.setProperty('--snow-drift', `${(-36 + Math.random() * 72).toFixed(0)}px`);
    frag.appendChild(flake);
  }
  container.innerHTML = '';
  container.appendChild(frag);
}

function applyTheme(themeName, { save = true } = {}) {
  const theme = themeName === 'christmas' ? 'christmas' : 'original';
  document.documentElement.setAttribute('data-theme', theme);
  if (save) {
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignorar
    }
  }
  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.themeChoice === theme);
  });

  const isXmas = theme === 'christmas';
  document.getElementById('xmasRibbon')?.classList.toggle('d-none', !isXmas);
  document.querySelectorAll('.xmas-only-chip').forEach((chip) => {
    chip.classList.toggle('d-none', !isXmas);
  });
  renderSnowflakes(isXmas);
}

function initThemeSwitcher() {
  let saved = 'original';
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.theme);
    if (stored === 'christmas' || stored === 'original') saved = stored;
  } catch {
    saved = 'original';
  }
  applyTheme(saved, { save: false });

  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.themeChoice || 'original';
      applyTheme(choice, { save: true });
      showToast(choice === 'christmas' ? 'Tema Navidad activado.' : 'Tema Claro original activado.');
    });
  });

  document.getElementById('applyXmasCouponBtn')?.addEventListener('click', () => {
    try {
      localStorage.setItem('bellaskin_pending_coupon_v1', 'NAVIDAD15');
    } catch {
      // Ignorar
    }
    if (document.body.dataset.page === 'carrito' && typeof window.applyCoupon === 'function') {
      window.applyCoupon('NAVIDAD15');
    } else {
      window.location.href = pageUrl('carrito');
    }
  });
}

/* ==========================================================================
   AUTENTICACIÓN Y PERFIL EN NAVBAR
   ========================================================================== */
function updateOrdersBadge() {
  const badge = document.getElementById('profileOrdersCount');
  if (!badge) return;
  const count = currentUser ? getUserOrders(currentUser.email).length : 0;
  badge.textContent = String(count);
}

function renderAuthUI() {
  const guestArea = document.getElementById('navGuestArea');
  const profileArea = document.getElementById('navProfileArea');
  const navOrdersItem = document.getElementById('navMyOrdersItem');
  const navAdminItem = document.getElementById('navAdminItem');
  const openAdminBtn = document.getElementById('openAdminPanelBtn');
  const adminBadge = document.getElementById('profileAdminBadge');

  if (!currentUser) {
    guestArea?.classList.remove('d-none');
    guestArea?.classList.add('d-flex');
    profileArea?.classList.add('d-none');
    profileArea?.classList.remove('d-flex');
    navOrdersItem?.classList.add('d-none');
    navAdminItem?.classList.add('d-none');
    openAdminBtn?.classList.add('d-none');
    adminBadge?.classList.add('d-none');
    return;
  }

  const isAdmin = currentUser.role === 'admin';
  guestArea?.classList.add('d-none');
  guestArea?.classList.remove('d-flex');
  profileArea?.classList.remove('d-none');
  profileArea?.classList.add('d-flex');
  navOrdersItem?.classList.remove('d-none');
  navAdminItem?.classList.toggle('d-none', !isAdmin);
  openAdminBtn?.classList.toggle('d-none', !isAdmin);
  adminBadge?.classList.toggle('d-none', !isAdmin);

  const initials = getInitials(currentUser.name);
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setTxt('navUserInitial', initials);
  setTxt('profileCardAvatar', initials);
  setTxt('navDeptText', currentUser.department || 'Santa Cruz');
  setTxt('profileCardDept', currentUser.department || 'Santa Cruz');
  setTxt('profileCardName', currentUser.name);
  setTxt('profileCardEmail', currentUser.email);
  updateOrdersBadge();
}

function openAuthModal({ forCheckout = false } = {}) {
  pendingAuthRedirect = forCheckout ? 'checkout' : null;
  document.getElementById('authRequiredAlert')?.classList.toggle('d-none', !forCheckout);
  document.getElementById('authLoginForm')?.classList.remove('was-validated');
  document.getElementById('authRegisterForm')?.classList.remove('was-validated');

  const modalEl = document.getElementById('authModal');
  if (!modalEl) return;
  if (!authModalInstance) authModalInstance = new bootstrap.Modal(modalEl);
  authModalInstance.show();
}

function completeLogin(user) {
  const normalizedEmail = String(user.email || '').trim().toLowerCase();
  const isAdmin = user.role === 'admin' || normalizedEmail === 'admin@bellaskin.com';
  currentUser = {
    name: user.name,
    email: normalizedEmail,
    department: user.department || 'Santa Cruz',
    role: isAdmin ? 'admin' : 'cliente'
  };
  saveSessionUser(currentUser);
  seedDemoOrdersIfEmpty(currentUser);
  renderAuthUI();
  authModalInstance?.hide();
  showToast(`¡Bienvenido/a, ${currentUser.name}!`);

  const cameFromCheckout = pendingAuthRedirect === 'checkout';
  pendingAuthRedirect = null;

  if (isAdmin && !cameFromCheckout) {
    window.location.href = pageUrl('admin');
    return;
  }

  if (typeof window.onBellaAuthChange === 'function') {
    window.onBellaAuthChange(currentUser, { fromCheckout: cameFromCheckout });
  }
}

function logoutUser() {
  currentUser = null;
  pendingAuthRedirect = null;
  saveSessionUser(null);
  renderAuthUI();
  showToast('Sesión cerrada.');
  if (typeof window.onBellaAuthChange === 'function') {
    window.onBellaAuthChange(null, { fromCheckout: false });
  }
}

function initAuthSystem() {
  if (currentUser) seedDemoOrdersIfEmpty(currentUser);
  renderAuthUI();

  document.getElementById('openAuthModalBtn')?.addEventListener('click', () => {
    openAuthModal({ forCheckout: false });
  });

  document.getElementById('authModal')?.addEventListener('hidden.bs.modal', () => {
    pendingAuthRedirect = null;
  });

  document.getElementById('authLoginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    const users = loadRegisteredUsers();
    const found = users.find((u) => u.email.toLowerCase() === email);

    if (found && found.password !== password) {
      showToast('Contraseña incorrecta para este correo.');
      return;
    }
    if (found) {
      completeLogin(found);
      form.reset();
      return;
    }

    const rawName = email.split('@')[0].replace(/[._-]+/g, ' ');
    const prettyName = rawName.replace(/\b\w/g, (c) => c.toUpperCase()) || 'Cliente BellaSkin';
    const quickUser = { name: prettyName, email, department: 'Santa Cruz', password };
    users.push(quickUser);
    saveRegisteredUsers(users);
    completeLogin(quickUser);
    form.reset();
  });

  document.getElementById('authRegisterForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const department = document.getElementById('regDepartment').value;
    const password = document.getElementById('regPassword').value;

    const users = loadRegisteredUsers().filter((u) => u.email.toLowerCase() !== email);
    const newUser = { name, email, department, password };
    users.push(newUser);
    saveRegisteredUsers(users);
    completeLogin(newUser);
    form.reset();
  });

  document.getElementById('demoLoginBtn')?.addEventListener('click', () => {
    completeLogin({
      name: 'Marco Justiniano',
      email: 'marco@bellaskin.com',
      department: 'Santa Cruz',
      role: 'cliente'
    });
  });

  document.getElementById('adminDemoLoginBtn')?.addEventListener('click', () => {
    completeLogin({
      name: 'Admin BellaSkin',
      email: 'admin@bellaskin.com',
      department: 'Santa Cruz',
      role: 'admin'
    });
  });

  document.getElementById('openEditProfileBtn')?.addEventListener('click', () => {
    if (!currentUser) return;
    document.getElementById('editProfName').value = currentUser.name;
    document.getElementById('editProfEmail').value = currentUser.email;
    document.getElementById('editProfDept').value = currentUser.department || 'Santa Cruz';
    const modalEl = document.getElementById('editProfileModal');
    if (!modalEl) return;
    if (!editProfileModalInstance) editProfileModalInstance = new bootstrap.Modal(modalEl);
    editProfileModalInstance.show();
  });

  document.getElementById('editProfileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity() || !currentUser) {
      form.classList.add('was-validated');
      return;
    }
    const oldEmail = currentUser.email.toLowerCase();
    currentUser = {
      name: document.getElementById('editProfName').value.trim(),
      email: document.getElementById('editProfEmail').value.trim().toLowerCase(),
      department: document.getElementById('editProfDept').value,
      role: currentUser.role || 'cliente'
    };
    saveSessionUser(currentUser);

    const users = loadRegisteredUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === oldEmail);
    if (idx >= 0) {
      users[idx] = { ...users[idx], ...currentUser };
      saveRegisteredUsers(users);
    }

    if (oldEmail !== currentUser.email) {
      const allOrders = loadAllOrders();
      let changed = false;
      allOrders.forEach((o) => {
        if ((o.userEmail || '').toLowerCase() === oldEmail) {
          o.userEmail = currentUser.email;
          changed = true;
        }
      });
      if (changed) saveAllOrders(allOrders);
    }

    renderAuthUI();
    editProfileModalInstance?.hide();
    showToast('Perfil actualizado.');
    if (typeof window.onBellaAuthChange === 'function') {
      window.onBellaAuthChange(currentUser, { fromCheckout: false });
    }
  });

  document.getElementById('logoutBtn')?.addEventListener('click', logoutUser);
}

/* ==========================================================================
   BELLABOT IA FLOTANTE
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
      Nuestras fórmulas combaten la <strong>resequedad de la piel</strong> con tres activos clave:
      <br>• <strong>Colágeno:</strong> elasticidad e hidratación.
      <br>• <strong>Aceite de coco:</strong> suaviza y sella la humedad.
      <br>• <strong>Vitamina D:</strong> repara la barrera cutánea.
      <br><span class="text-cocoa">Tip: haz siempre una prueba de parche antes de usar.</span>
    `;
  }
  if (q.includes('pago') || q.includes('qr') || q.includes('transferencia') || q.includes('cripto') || q.includes('envío') || q.includes('envio')) {
    return `
      Aceptamos <strong>Pago QR</strong>, <strong>Transferencia Bancaria</strong> y <strong>Criptomonedas (USDT, BTC, ETH)</strong> en <a href="${pageUrl('carrito')}" class="fw-bold text-terracotta">Carrito</a>.
      <br>Envío estándar <strong>gratis</strong> desde ${formatMoney(CONFIG.freeShippingThreshold)}.
    `;
  }
  if (q.includes('muestra') || q.includes('whatsapp') || q.includes('gratis')) {
    return `
      ¡Pide tu <strong>muestra gratis</strong> directo por WhatsApp!
      <div class="mt-2">
        <a href="https://wa.me/${CONFIG.whatsappNumber}?text=Hola%20BellaSkin%2C%20quiero%20pedir%20mi%20muestra%20gratis." target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-terracotta py-1 px-2">
          <i class="bi bi-whatsapp me-1"></i>Pedir muestra por WhatsApp
        </a>
      </div>
    `;
  }
  return `
    Puedo ayudarte con dudas sobre nuestra <strong>crema 2 en 1 (cara y pómulos)</strong>, ingredientes (colágeno, aceite de coco y vitamina D), recargas o métodos de pago (QR, transferencia y cripto).
  `;
}

function initChatbot() {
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
    const text = chatInput.value.trim();
    if (!text) return;
    appendChatMessage(escapeHtml(text), 'user');
    chatInput.value = '';
    setTimeout(() => appendChatMessage(generateBotReply(text), 'bot'), 240);
  });

  document.querySelectorAll('.chat-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.query || chip.textContent;
      appendChatMessage(escapeHtml(q), 'user');
      setTimeout(() => appendChatMessage(generateBotReply(q), 'bot'), 220);
    });
  });

  document.getElementById('chatbotMessages')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-bot-add]');
    if (!btn) return;
    addToCart(btn.dataset.botAdd);
  });
}

/* ==========================================================================
   REVEALS Y PARALLAX GLOBALES
   ========================================================================== */
function observeRevealElements(root = document) {
  const targets = root.querySelectorAll('.reveal-up, .reveal-scale');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
    );
  }

  targets.forEach((el) => {
    if (!el.classList.contains('is-visible')) {
      revealObserver.observe(el);
    }
  });
}

function initScrollProgressAndParallax() {
  const bar = document.getElementById('scrollProgressBar');
  const blobs = document.querySelectorAll('.organic-blob');
  const navbar = document.querySelector('.navbar-bellaskin');
  let ticking = false;

  const update = () => {
    ticking = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    if (bar) bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 24);
    blobs.forEach((blob, idx) => {
      const speed = (idx + 1) * 0.04;
      blob.style.transform = `translate3d(0, ${(-window.scrollY * speed).toFixed(1)}px, 0)`;
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  update();
}

/* ==========================================================================
   INYECCIÓN DEL LAYOUT COMPARTIDO DE LA TIENDA
   ========================================================================== */
function mountStoreShell() {
  const activePage = document.body.dataset.page || 'inicio';
  const faviconUrl = resolveAsset('assets/favicon.svg');

  const topChrome = `
    <div id="scrollProgressBar" class="scroll-progress-bar" aria-hidden="true"></div>
    <div class="organic-backdrop" aria-hidden="true">
      <div class="organic-blob organic-blob--top-right"></div>
      <div class="organic-blob organic-blob--mid-left"></div>
      <div class="organic-blob organic-blob--bottom-right"></div>
    </div>
    <div id="snowContainer" class="snow-container" aria-hidden="true"></div>

    <header class="sticky-top">
      <div id="xmasRibbon" class="xmas-ribbon d-none">
        <div class="container d-flex flex-wrap align-items-center justify-content-center gap-2 py-1 text-center small">
          <span><i class="bi bi-stars text-warning me-1"></i><strong>Edición Especial de Navidad BellaSkin:</strong> regala piel hidratada con el cupón <strong>NAVIDAD15</strong> (-15%)</span>
          <button type="button" id="applyXmasCouponBtn" class="btn btn-xs btn-xmas-cta">Aplicar NAVIDAD15</button>
        </div>
      </div>

      <nav class="navbar navbar-expand-lg navbar-bellaskin py-2" aria-label="Navegación principal">
        <div class="container-fluid px-3 px-lg-4 px-xl-5">
          <a class="navbar-brand d-flex align-items-center gap-2 text-decoration-none" href="${pageUrl('inicio')}">
            <img src="${faviconUrl}" alt="BellaSkin Logo" width="40" height="40" />
            <span class="brand-wordmark"><span class="bella">Bella</span><span class="skin">Skin</span></span>
          </a>

          <button
            class="navbar-toggler border-0 shadow-none"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
            aria-controls="mainNav"
            aria-expanded="false"
            aria-label="Abrir menú de navegación"
          >
            <span class="navbar-toggler-icon"></span>
          </button>

          <div class="collapse navbar-collapse" id="mainNav">
            <ul class="navbar-nav mx-lg-auto align-items-lg-center gap-lg-1 mt-3 mt-lg-0">
              <li class="nav-item">
                <a class="nav-link ${activePage === 'inicio' ? 'active' : ''}" href="${pageUrl('inicio')}">Inicio</a>
              </li>
              <li class="nav-item">
                <a class="nav-link ${activePage === 'productos' ? 'active' : ''}" href="${pageUrl('productos')}">Productos</a>
              </li>
              <li class="nav-item">
                <a class="nav-link ${activePage === 'nosotros' ? 'active' : ''}" href="${pageUrl('nosotros')}">Sobre Nosotros</a>
              </li>
              <li class="nav-item">
                <a class="nav-link ${activePage === 'contacto' ? 'active' : ''}" href="${pageUrl('contacto')}">Contacto</a>
              </li>
              <li id="navMyOrdersItem" class="nav-item d-none">
                <a class="nav-link ${activePage === 'mis-pedidos' ? 'active' : ''}" href="${pageUrl('mis-pedidos')}">Mis pedidos</a>
              </li>
              <li id="navAdminItem" class="nav-item d-none ms-lg-1">
                <a href="${pageUrl('admin')}" class="nav-link admin-nav-pill">
                  <i class="bi bi-speedometer2 me-1"></i>Panel Admin
                </a>
              </li>
              <li class="nav-item ms-lg-2 mt-2 mt-lg-0">
                <a class="nav-link cart-nav-pill ${activePage === 'carrito' ? 'active' : ''}" href="${pageUrl('carrito')}" aria-label="Ir al carrito">
                  <i class="bi bi-bag-heart-fill"></i>
                  <span>Carrito</span>
                  <span id="navCartCount" class="cart-badge-count">0</span>
                </a>
              </li>
            </ul>

            <div class="nav-account-corner d-flex align-items-center ms-lg-auto mt-3 mt-lg-0">
              <div id="navGuestArea" class="d-flex flex-wrap align-items-center gap-2">
                <div class="theme-switcher" role="group" aria-label="Selector de tema">
                  <button type="button" class="theme-pill-btn is-active" data-theme-choice="original">
                    <i class="bi bi-sun-fill"></i><span>Claro</span>
                  </button>
                  <button type="button" class="theme-pill-btn" data-theme-choice="christmas">
                    <i class="bi bi-snow2"></i><span>Navidad</span>
                  </button>
                </div>
                <button type="button" id="openAuthModalBtn" class="btn btn-sm btn-outline-terracotta px-3">
                  <i class="bi bi-person-circle me-1"></i>Iniciar Sesión
                </button>
              </div>

              <div id="navProfileArea" class="d-none align-items-center gap-2">
                <span id="navDeptPill" class="nav-dept-pill d-none d-lg-inline-flex" title="Departamento">
                  <i class="bi bi-geo-alt-fill"></i>
                  <span id="navDeptText">Santa Cruz</span>
                </span>

                <div class="dropdown">
                  <button
                    type="button"
                    id="navAvatarBtn"
                    class="profile-avatar-btn"
                    data-bs-toggle="dropdown"
                    data-bs-auto-close="outside"
                    aria-expanded="false"
                    aria-label="Abrir menú de perfil"
                  >
                    <span id="navUserInitial">U</span>
                  </button>

                  <div class="dropdown-menu dropdown-menu-end profile-dropdown-card p-0 border-0 shadow-lg">
                    <div class="profile-dropdown-header">
                      <div id="profileCardAvatar" class="profile-avatar-lg">U</div>
                      <div class="min-w-0">
                        <div class="d-flex align-items-center gap-1">
                          <div id="profileCardName" class="fw-bold text-dark text-truncate">Usuario BellaSkin</div>
                          <span id="profileAdminBadge" class="badge rounded-pill text-bg-danger d-none" style="font-size: 0.65rem;">Admin</span>
                        </div>
                        <div id="profileCardEmail" class="small text-cocoa text-truncate mb-1">correo@ejemplo.com</div>
                        <span class="profile-dept-badge">
                          <i class="bi bi-geo-alt-fill"></i>
                          <span id="profileCardDept">Santa Cruz</span>
                        </span>
                      </div>
                    </div>

                    <div class="p-2 border-top">
                      <button type="button" id="openEditProfileBtn" class="profile-menu-item">
                        <i class="bi bi-person"></i><span>Mi Perfil</span>
                      </button>
                      <a href="${pageUrl('mis-pedidos')}" class="profile-menu-item text-decoration-none">
                        <i class="bi bi-box-seam"></i>
                        <span>Mis pedidos</span>
                        <span id="profileOrdersCount" class="badge rounded-pill text-bg-warning text-dark ms-auto">0</span>
                      </a>
                      <a href="${pageUrl('admin')}" id="openAdminPanelBtn" class="profile-menu-item text-decoration-none d-none">
                        <i class="bi bi-shield-lock text-terracotta"></i>
                        <span>Panel Administrador</span>
                      </a>
                    </div>

                    <div class="px-3 py-2 border-top">
                      <div class="small fw-semibold text-cocoa mb-2">Tema</div>
                      <div class="profile-theme-grid" role="group" aria-label="Cambiar tema">
                        <button type="button" class="profile-theme-box is-active" data-theme-choice="original">
                          <i class="bi bi-sun-fill"></i><span>Claro</span>
                        </button>
                        <button type="button" class="profile-theme-box" data-theme-choice="christmas">
                          <i class="bi bi-snow2"></i><span>Navidad</span>
                        </button>
                      </div>
                    </div>

                    <div class="p-2 border-top">
                      <button type="button" id="logoutBtn" class="profile-logout-btn">
                        <i class="bi bi-box-arrow-right"></i><span>Cerrar Sesión</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  `;

  const bottomChrome = `
    <footer class="footer-bellaskin pt-5 pb-4 mt-auto">
      <div class="container">
        <div class="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <div class="col-lg-4">
            <div class="d-flex align-items-center gap-2 mb-3">
              <img src="${faviconUrl}" alt="BellaSkin Logo" width="36" height="36" />
              <span class="fs-4 fw-bold font-serif text-white">Bella<span class="text-warning">Skin</span></span>
            </div>
            <p class="small text-white-50 mb-3">
              Una crema. Dos cuidados. Cero envases de más. Fórmulas con colágeno, aceite de coco y vitamina D para
              proteger tu rostro y pómulos de la resequedad.
            </p>
            <p class="small text-warning mb-0">
              <i class="bi bi-info-circle me-1"></i>Haz una prueba de parche antes de usar.
            </p>
          </div>

          <div class="col-sm-6 col-lg-2">
            <h4 class="h6 text-white fw-bold mb-3">Navegación</h4>
            <ul class="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li><a href="${pageUrl('inicio')}">Inicio</a></li>
              <li><a href="${pageUrl('productos')}">Productos</a></li>
              <li><a href="${pageUrl('nosotros')}">Sobre Nosotros</a></li>
              <li><a href="${pageUrl('contacto')}">Contacto</a></li>
              <li><a href="${pageUrl('carrito')}">Carrito</a></li>
            </ul>
          </div>

          <div class="col-sm-6 col-lg-3">
            <h4 class="h6 text-white fw-bold mb-3">Contacto</h4>
            <ul class="list-unstyled small text-white-50 d-flex flex-column gap-2 mb-0">
              <li><i class="bi bi-geo-alt me-2 text-warning"></i>${CONFIG.address}</li>
              <li><i class="bi bi-telephone me-2 text-warning"></i>+${CONFIG.whatsappNumber}</li>
              <li><i class="bi bi-envelope me-2 text-warning"></i>${CONFIG.email}</li>
            </ul>
          </div>

          <div class="col-lg-3">
            <h4 class="h6 text-white fw-bold mb-3">Síguenos</h4>
            <div class="d-flex gap-2 mb-3">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="social-circle-link" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="social-circle-link" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" class="social-circle-link" aria-label="TikTok"><i class="bi bi-tiktok"></i></a>
              <a href="https://wa.me/${CONFIG.whatsappNumber}" target="_blank" rel="noopener noreferrer" class="social-circle-link" aria-label="WhatsApp"><i class="bi bi-whatsapp"></i></a>
            </div>
            <p class="small text-white-50 mb-0">Aceptamos QR, Transferencia Bancaria y Criptomonedas.</p>
          </div>
        </div>

        <div class="d-flex flex-column flex-sm-row justify-content-between align-items-center pt-3 small text-white-50">
          <span>&copy; 2026 BellaSkin. Todos los derechos reservados.</span>
          <span>Hecho con cuidado para tu piel y el planeta.</span>
        </div>
      </div>
    </footer>

    <!-- Modal: Factura Digital -->
    <div class="modal fade" id="invoiceModal" tabindex="-1" aria-labelledby="invoiceModalTitle" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content rounded-4 border-0">
          <div class="modal-header border-bottom bg-cream-soft">
            <div>
              <span class="small text-terracotta fw-bold text-uppercase">Comprobante de Compra</span>
              <h3 id="invoiceModalTitle" class="h4 fw-bold mb-0">Factura Final BellaSkin</h3>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>
          <div class="modal-body p-4" id="invoiceBodyContent"></div>
          <div class="modal-footer bg-cream-soft border-top">
            <button type="button" id="printInvoiceBtn" class="btn btn-outline-terracotta">
              <i class="bi bi-printer me-2"></i>Imprimir / Guardar PDF
            </button>
            <button type="button" class="btn btn-terracotta" data-bs-dismiss="modal">Listo</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Iniciar Sesión / Crear Cuenta -->
    <div class="modal fade" id="authModal" tabindex="-1" aria-labelledby="authModalTitle" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4 border-0 overflow-hidden">
          <div class="modal-header border-bottom bg-cream-soft">
            <div class="d-flex align-items-center gap-2">
              <img src="${faviconUrl}" alt="BellaSkin" width="30" height="30" />
              <div>
                <span class="small text-terracotta fw-bold text-uppercase d-block lh-1">Cuenta BellaSkin</span>
                <h3 id="authModalTitle" class="h5 fw-bold mb-0">Inicia sesión o regístrate</h3>
              </div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>

          <div class="modal-body p-4">
            <div id="authRequiredAlert" class="alert alert-warning small py-2 px-3 mb-3 d-none" role="alert">
              <i class="bi bi-shield-lock-fill me-1"></i>
              Para finalizar tu compra y emitir tu factura, primero inicia sesión o crea tu cuenta.
            </div>

            <ul class="nav nav-pills nav-fill gap-2 mb-3" id="authTabs" role="tablist">
              <li class="nav-item" role="presentation">
                <button class="nav-link active rounded-pill fw-semibold small" id="tabLoginBtn" data-bs-toggle="pill" data-bs-target="#tabLoginPane" type="button" role="tab">Iniciar Sesión</button>
              </li>
              <li class="nav-item" role="presentation">
                <button class="nav-link rounded-pill fw-semibold small" id="tabRegisterBtn" data-bs-toggle="pill" data-bs-target="#tabRegisterPane" type="button" role="tab">Crear Cuenta</button>
              </li>
            </ul>

            <div class="tab-content">
              <div class="tab-pane fade show active" id="tabLoginPane" role="tabpanel">
                <form id="authLoginForm" novalidate>
                  <div class="mb-3">
                    <label for="loginEmail" class="form-label small fw-semibold">Correo electrónico *</label>
                    <input type="email" class="form-control" id="loginEmail" placeholder="tu@correo.com" required />
                  </div>
                  <div class="mb-3">
                    <label for="loginPassword" class="form-label small fw-semibold">Contraseña *</label>
                    <input type="password" class="form-control" id="loginPassword" placeholder="••••••••" minlength="4" required />
                  </div>
                  <button type="submit" class="btn btn-terracotta w-100 mb-2">
                    <i class="bi bi-box-arrow-in-right me-2"></i>Entrar a mi cuenta
                  </button>
                </form>
                <button type="button" id="demoLoginBtn" class="btn btn-outline-terracotta w-100 btn-sm">
                  <i class="bi bi-lightning-charge me-1"></i>Acceso rápido cliente demo
                </button>
                <button type="button" id="adminDemoLoginBtn" class="btn btn-dark rounded-pill w-100 btn-sm mt-2">
                  <i class="bi bi-shield-lock-fill me-1"></i>Entrar como Administrador (Demo)
                </button>
              </div>

              <div class="tab-pane fade" id="tabRegisterPane" role="tabpanel">
                <form id="authRegisterForm" novalidate>
                  <div class="mb-3">
                    <label for="regName" class="form-label small fw-semibold">Nombre completo *</label>
                    <input type="text" class="form-control" id="regName" placeholder="Ej. Marco Justiniano" required />
                  </div>
                  <div class="mb-3">
                    <label for="regEmail" class="form-label small fw-semibold">Correo electrónico *</label>
                    <input type="email" class="form-control" id="regEmail" placeholder="marco@ejemplo.com" required />
                  </div>
                  <div class="mb-3">
                    <label for="regDepartment" class="form-label small fw-semibold">Departamento *</label>
                    <select id="regDepartment" class="form-select" required>
                      <option value="Santa Cruz" selected>Santa Cruz</option>
                      <option value="La Paz">La Paz</option>
                      <option value="Cochabamba">Cochabamba</option>
                      <option value="Chuquisaca">Chuquisaca</option>
                      <option value="Tarija">Tarija</option>
                      <option value="Oruro">Oruro</option>
                      <option value="Potosí">Potosí</option>
                      <option value="Beni">Beni</option>
                      <option value="Pando">Pando</option>
                    </select>
                  </div>
                  <div class="mb-3">
                    <label for="regPassword" class="form-label small fw-semibold">Contraseña *</label>
                    <input type="password" class="form-control" id="regPassword" placeholder="Mínimo 4 caracteres" minlength="4" required />
                  </div>
                  <button type="submit" class="btn btn-terracotta w-100">
                    <i class="bi bi-person-plus-fill me-2"></i>Crear cuenta y continuar
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal: Editar Mi Perfil -->
    <div class="modal fade" id="editProfileModal" tabindex="-1" aria-labelledby="editProfileModalTitle" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content rounded-4 border-0 overflow-hidden">
          <div class="modal-header border-bottom bg-cream-soft">
            <h3 id="editProfileModalTitle" class="h5 fw-bold mb-0">Mi Perfil</h3>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>
          <div class="modal-body p-4">
            <form id="editProfileForm" novalidate>
              <div class="mb-3">
                <label for="editProfName" class="form-label small fw-semibold">Nombre completo *</label>
                <input type="text" class="form-control" id="editProfName" required />
              </div>
              <div class="mb-3">
                <label for="editProfEmail" class="form-label small fw-semibold">Correo electrónico *</label>
                <input type="email" class="form-control" id="editProfEmail" required />
              </div>
              <div class="mb-3">
                <label for="editProfDept" class="form-label small fw-semibold">Departamento *</label>
                <select id="editProfDept" class="form-select" required>
                  <option value="Santa Cruz">Santa Cruz</option>
                  <option value="La Paz">La Paz</option>
                  <option value="Cochabamba">Cochabamba</option>
                  <option value="Chuquisaca">Chuquisaca</option>
                  <option value="Tarija">Tarija</option>
                  <option value="Oruro">Oruro</option>
                  <option value="Potosí">Potosí</option>
                  <option value="Beni">Beni</option>
                  <option value="Pando">Pando</option>
                </select>
              </div>
              <button type="submit" class="btn btn-terracotta w-100">Guardar cambios</button>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast y Chatbot BellaBot -->
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1080;">
      <div id="bellaToast" class="toast toast-bellaskin border-0" role="status" aria-live="polite" aria-atomic="true">
        <div class="d-flex align-items-center p-2">
          <div class="toast-body small fw-semibold" id="bellaToastText">Guardado.</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>
        </div>
      </div>
    </div>

    <div id="chatbotWidget" class="chatbot-container">
      <div id="chatbotWindow" class="chatbot-window d-none" role="dialog" aria-label="Asistente virtual BellaBot">
        <div class="chatbot-header">
          <div class="d-flex align-items-center gap-2">
            <img src="${faviconUrl}" alt="BellaBot" width="28" height="28" />
            <div>
              <div class="fw-bold small lh-1">BellaBot IA</div>
              <div class="text-white-50" style="font-size: 0.72rem;">Asesora de piel BellaSkin</div>
            </div>
          </div>
          <button type="button" id="closeChatbotBtn" class="btn btn-sm text-white p-1 border-0" aria-label="Cerrar chat">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
        <div id="chatbotMessages" class="chatbot-messages"></div>
        <div class="chat-quick-replies" aria-label="Preguntas rápidas">
          <button type="button" class="chat-chip" data-query="¿Cómo funciona el 2 en 1?">¿Cómo funciona el 2 en 1?</button>
          <button type="button" class="chat-chip" data-query="Ingredientes y resequedad">Ingredientes</button>
          <button type="button" class="chat-chip" data-query="Métodos de pago y envío">Pagos y envío</button>
          <button type="button" class="chat-chip" data-query="Quiero pedir muestra gratis">Muestra gratis</button>
        </div>
        <form id="chatbotForm" class="p-2 bg-white border-top d-flex gap-2">
          <input type="text" id="chatbotInput" class="form-control form-control-sm" placeholder="Pregúntame sobre tu piel..." autocomplete="off" />
          <button type="submit" class="btn btn-terracotta btn-sm px-3" aria-label="Enviar"><i class="bi bi-send-fill"></i></button>
        </form>
      </div>

      <button type="button" id="openChatbotBtn" class="chatbot-toggle-btn" aria-label="Abrir asistente BellaBot">
        <i class="bi bi-chat-dots-fill fs-5"></i>
        <span>¿Dudas? Chatea con BellaBot</span>
      </button>
    </div>

    <div id="printRoot" class="print-root" aria-hidden="true"></div>
  `;

  document.body.insertAdjacentHTML('afterbegin', topChrome);
  document.body.insertAdjacentHTML('beforeend', bottomChrome);

  document.getElementById('printInvoiceBtn')?.addEventListener('click', () => {
    const html = document.getElementById('invoiceBodyContent')?.innerHTML || '';
    if (html) printHtmlDocument(html);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const layoutMode = document.body?.dataset.layout || 'store';
  if (layoutMode === 'store') {
    mountStoreShell();
    updateNavCartBadge();
    initAuthSystem();
    initChatbot();
  }
  initThemeSwitcher();
  initScrollProgressAndParallax();
  observeRevealElements(document);
});
