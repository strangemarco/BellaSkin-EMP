/**
 * BellaSkin — Panel de Administrador Independiente (pages/admin)
 * Reutiliza constantes y CRUD compartido de shared/js/core.js y temas de layout.js.
 */

let PRODUCTS = [];
let adminUser = null;
let activeSection = 'orders';

function updateShellAuthView() {
  const gate = document.getElementById('adminAuthGate');
  const shell = document.getElementById('adminAppShell');
  const isAdmin = Boolean(adminUser && adminUser.role === 'admin');

  gate?.classList.toggle('d-none', isAdmin);
  shell?.classList.toggle('d-none', !isAdmin);

  if (!isAdmin) return;

  const initials = getInitials(adminUser.name);
  const dept = adminUser.department || 'Santa Cruz';
  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setTxt('adminAvatarInitials', initials);
  setTxt('adminCardAvatar', initials);
  setTxt('adminDeptText', dept);
  setTxt('adminCardDept', dept);
  setTxt('adminCardName', adminUser.name);
  setTxt('adminCardEmail', adminUser.email);

  refreshAll();
}

function switchAdminSection(section) {
  activeSection = section;
  const titles = {
    orders: 'Gestión de Pedidos',
    inventory: 'Inventario y Productos',
    staff: 'Gestión de Personal'
  };
  const titleEl = document.getElementById('adminSectionTitle');
  if (titleEl) titleEl.textContent = titles[section] || 'Panel Admin';

  document.getElementById('sectionOrders')?.classList.toggle('d-none', section !== 'orders');
  document.getElementById('sectionInventory')?.classList.toggle('d-none', section !== 'inventory');
  document.getElementById('sectionStaff')?.classList.toggle('d-none', section !== 'staff');

  document.querySelectorAll('[data-admin-section]').forEach((btn) => {
    const active = btn.dataset.adminSection === section;
    btn.classList.toggle('is-active', active);
    btn.classList.toggle('active', active);
  });
}

function renderKpis() {
  const orders = loadAllOrders();
  const staff = loadStaff();

  const totalRevenue = orders.reduce((acc, o) => acc + Number(o.total || 0), 0);
  const activeOrders = orders.filter((o) => o.status !== 'entregado').length;
  const totalStock = PRODUCTS.reduce((acc, p) => acc + Math.max(0, Number(p.stock || 0)), 0);
  const lowStockCount = PRODUCTS.filter((p) => Number(p.stock || 0) <= 5).length;
  const activeStaff = staff.filter((s) => s.status === 'activo').length;

  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setTxt('kpiRevenue', formatMoney(totalRevenue));
  setTxt('kpiOrders', `${orders.length} (${activeOrders} activos)`);
  setTxt('kpiInventory', lowStockCount > 0 ? `${totalStock} (${lowStockCount} bajos)` : String(totalStock));
  setTxt('kpiStaff', `${activeStaff} / ${staff.length}`);

  setTxt('sidebarOrdersCount', String(activeOrders));
  setTxt('sidebarProductsCount', String(PRODUCTS.length));
  setTxt('sidebarStaffCount', String(activeStaff));
}

function renderDeliveryRoster() {
  const rosterEl = document.getElementById('adminDeliveryRoster');
  const filterSel = document.getElementById('adminOrderDeliveryFilter');
  const orders = loadAllOrders();
  const activeStaff = loadStaff().filter((s) => s.status === 'activo');
  const drivers = activeStaff.filter(isDeliveryStaff);

  const countActiveFor = (driverName) =>
    orders.filter((o) => o.assignedStaff === driverName && o.status !== 'entregado').length;

  if (filterSel) {
    const prev = filterSel.value || 'all';
    const options = [
      '<option value="all">Todos los deliverys</option>',
      '<option value="unassigned">Sin delivery asignado</option>',
      ...drivers.map(
        (d) => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)} (${escapeHtml(d.department)})</option>`
      )
    ];
    filterSel.innerHTML = options.join('');
    if (Array.from(filterSel.options).some((opt) => opt.value === prev)) {
      filterSel.value = prev;
    }
  }

  if (!rosterEl) return;
  if (drivers.length === 0) {
    rosterEl.innerHTML = `
      <span class="small text-cocoa">
        No hay deliverys activos. Haz clic en <strong>Registrar Delivery</strong> para agregar uno.
      </span>
    `;
    return;
  }

  const currentFilter = filterSel?.value || 'all';
  rosterEl.innerHTML = drivers
    .map((driver) => {
      const activeCount = countActiveFor(driver.name);
      const isSelected = currentFilter === driver.name;
      return `
        <button
          type="button"
          class="delivery-driver-chip ${isSelected ? 'is-active' : ''}"
          data-filter-driver="${escapeHtml(driver.name)}"
        >
          <span class="delivery-driver-avatar">${getInitials(driver.name)}</span>
          <div>
            <div class="fw-bold small text-dark lh-1">${escapeHtml(driver.name)}</div>
            <div class="text-cocoa" style="font-size: 0.72rem;">${escapeHtml(driver.department)} · ${escapeHtml(driver.phone)}</div>
          </div>
          <span class="badge rounded-pill ${activeCount > 0 ? 'text-bg-warning text-dark' : 'text-bg-success'} ms-1">
            ${activeCount > 0 ? `${activeCount} en ruta` : 'Disponible'}
          </span>
        </button>
      `;
    })
    .join('');
}

function renderOrders() {
  const listEl = document.getElementById('adminOrdersList');
  if (!listEl) return;

  const query = (document.getElementById('adminOrderSearch')?.value || '').trim().toLowerCase();
  const statusFilter = document.getElementById('adminOrderStatusFilter')?.value || 'all';
  const deliveryFilter = document.getElementById('adminOrderDeliveryFilter')?.value || 'all';
  const orders = loadAllOrders();
  const activeStaff = loadStaff().filter((s) => s.status === 'activo');
  const drivers = activeStaff.filter(isDeliveryStaff);
  const otherStaff = activeStaff.filter((s) => !isDeliveryStaff(s));

  const countActiveFor = (name) =>
    orders.filter((o) => o.assignedStaff === name && o.status !== 'entregado').length;

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchDelivery =
      deliveryFilter === 'all'
        ? true
        : deliveryFilter === 'unassigned'
          ? !o.assignedStaff
          : o.assignedStaff === deliveryFilter;
    const haystack = `${o.id} ${o.customerName} ${o.userEmail} ${o.destination} ${o.assignedStaff || ''}`.toLowerCase();
    return matchStatus && matchDelivery && (!query || haystack.includes(query));
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="bella-card p-4 text-center small text-cocoa">
        No hay pedidos que coincidan con el filtro actual.
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered
    .map((order) => {
      const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.confirmado;
      const itemsText = (order.items || []).map((i) => `${i.qty}× ${i.name}`).join(' · ');

      const driverOpts = drivers
        .map((d) => {
          const load = countActiveFor(d.name);
          return `<option value="${escapeHtml(d.name)}" ${
            order.assignedStaff === d.name ? 'selected' : ''
          }>${escapeHtml(d.name)} · ${escapeHtml(d.department)} (${load} en ruta)</option>`;
        })
        .join('');

      const otherOpts = otherStaff
        .map(
          (s) =>
            `<option value="${escapeHtml(s.name)}" ${
              order.assignedStaff === s.name ? 'selected' : ''
            }>${escapeHtml(s.name)} (${escapeHtml(s.role)})</option>`
        )
        .join('');

      const deliverySelectHtml = `
        <option value="">Sin delivery asignado</option>
        ${driverOpts ? `<optgroup label="Deliverys / Repartidores">${driverOpts}</optgroup>` : ''}
        ${otherOpts ? `<optgroup label="Otro personal">${otherOpts}</optgroup>` : ''}
      `;

      const assignedMember = activeStaff.find((s) => s.name === order.assignedStaff);
      const driverPhoneRaw = order.assignedStaffPhone || assignedMember?.phone || '';
      const driverDigits = driverPhoneRaw.replace(/\D/g, '');
      const routeMsg = encodeURIComponent(
        `Hola ${order.assignedStaff || 'Delivery'}, tienes asignado el pedido BellaSkin ${order.id}.\n` +
          `Cliente: ${order.customerName}\n` +
          `Entrega: ${order.destination}\n` +
          `Productos: ${itemsText}\n` +
          `Total: ${formatMoney(order.total)}` +
          (order.mapsUrl ? `\nMapa: ${order.mapsUrl}` : '')
      );
      const waDriverUrl = driverDigits
        ? `https://wa.me/${driverDigits}?text=${routeMsg}`
        : `https://wa.me/?text=${routeMsg}`;

      return `
        <article class="admin-row-card">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 pb-2 mb-2 border-bottom">
            <div>
              <span class="fw-bold text-dark me-2">${escapeHtml(order.id)}</span>
              <span class="order-status-badge order-status-badge--${order.status}">
                <i class="bi ${meta.icon}"></i>${meta.label}
              </span>
              <div class="small text-cocoa mt-1">
                <strong>Cliente:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.userEmail || '')}) · ${escapeHtml(order.dateLabel)}
              </div>
            </div>
            <div class="text-end">
              <div class="fw-bold text-terracotta fs-5">${formatMoney(order.total)}</div>
              <div class="small text-cocoa">${escapeHtml(order.paymentLabel || '')}</div>
            </div>
          </div>

          <div class="small text-dark mb-2">
            <strong>Productos:</strong> ${escapeHtml(itemsText)}
          </div>

          <div class="small text-cocoa mb-3">
            <i class="bi bi-geo-alt-fill text-terracotta me-1"></i>${escapeHtml(order.destination || '')}
            ${
              order.mapsUrl
                ? `<a href="${escapeHtml(order.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="text-terracotta fw-semibold ms-1">(Abrir mapa)</a>`
                : ''
            }
          </div>

          ${
            order.assignedStaff
              ? `<div class="delivery-assigned-banner d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 small">
                  <div>
                    <i class="bi bi-bicycle text-terracotta me-1"></i>
                    <strong>Delivery asignado:</strong> ${escapeHtml(order.assignedStaff)}
                    ${driverPhoneRaw ? `<span class="text-cocoa ms-1">(${escapeHtml(driverPhoneRaw)})</span>` : ''}
                  </div>
                  <div class="d-flex flex-wrap gap-2">
                    ${
                      order.status !== 'en_camino' && order.status !== 'entregado'
                        ? `<button type="button" class="btn btn-sm btn-terracotta py-0 px-2" data-admin-order-action="dispatch" data-id="${escapeHtml(order.id)}">
                            <i class="bi bi-send me-1"></i>Despachar (En camino)
                          </button>`
                        : ''
                    }
                    <a href="${waDriverUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-terracotta py-0 px-2">
                      <i class="bi bi-whatsapp me-1"></i>Enviar ruta al delivery
                    </a>
                  </div>
                </div>`
              : `<div class="small text-cocoa mb-3 fst-italic">
                  <i class="bi bi-exclamation-circle text-warning me-1"></i>Pendiente de asignar un delivery para despacho.
                </div>`
          }

          <div class="row g-2 align-items-center">
            <div class="col-sm-4">
              <label class="form-label mb-1 text-cocoa" style="font-size: 0.72rem;">Estado del pedido</label>
              <select class="form-select form-select-sm" data-admin-order-status="${escapeHtml(order.id)}">
                <option value="confirmado" ${order.status === 'confirmado' ? 'selected' : ''}>Confirmado</option>
                <option value="preparando" ${order.status === 'preparando' ? 'selected' : ''}>Preparando</option>
                <option value="en_camino" ${order.status === 'en_camino' ? 'selected' : ''}>En camino</option>
                <option value="entregado" ${order.status === 'entregado' ? 'selected' : ''}>Entregado</option>
              </select>
            </div>
            <div class="col-sm-4">
              <label class="form-label mb-1 text-cocoa" style="font-size: 0.72rem;">Asignar Delivery</label>
              <select class="form-select form-select-sm" data-admin-order-delivery="${escapeHtml(order.id)}">
                ${deliverySelectHtml}
              </select>
            </div>
            <div class="col-sm-4 d-flex justify-content-sm-end gap-2 pt-sm-3">
              <button type="button" class="btn btn-sm btn-outline-terracotta" data-admin-order-action="invoice" data-id="${escapeHtml(order.id)}">
                <i class="bi bi-receipt"></i> Factura
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger rounded-pill px-3" data-admin-order-action="delete" data-id="${escapeHtml(order.id)}" aria-label="Eliminar pedido">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderInventory() {
  const listEl = document.getElementById('adminInventoryList');
  if (!listEl) return;

  listEl.innerHTML = PRODUCTS.map((p) => {
    const stock = Number(p.stock ?? 0);
    const pillClass = stock <= 0 ? 'stock-pill--out' : stock <= 5 ? 'stock-pill--low' : 'stock-pill--ok';
    const pillText = stock <= 0 ? 'Agotado (0)' : stock <= 5 ? `Bajo (${stock})` : `Stock: ${stock}`;

    return `
      <div class="admin-row-card d-flex align-items-center gap-3">
        <img src="${resolveAsset(p.image)}" alt="${escapeHtml(p.name)}" class="admin-inv-thumb" />
        <div class="flex-grow-1 min-w-0">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-2">
            <div class="fw-bold small text-truncate">${escapeHtml(p.name)}</div>
            <span class="fw-bold text-terracotta">${formatMoney(p.price)}</span>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-2 mt-1 mb-2">
            <span class="badge rounded-pill text-bg-light border text-dark">${escapeHtml(p.category)}</span>
            <span class="stock-pill ${pillClass}">${pillText}</span>
          </div>
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="btn-group btn-group-sm" role="group" aria-label="Ajustar stock">
              <button type="button" class="btn btn-outline-secondary" data-inv-stock="-1" data-id="${p.id}">-1</button>
              <button type="button" class="btn btn-outline-secondary" data-inv-stock="1" data-id="${p.id}">+1</button>
              <button type="button" class="btn btn-outline-secondary" data-inv-stock="10" data-id="${p.id}">+10</button>
            </div>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-sm btn-outline-terracotta py-0 px-2" data-inv-action="edit" data-id="${p.id}">
                <i class="bi bi-pencil-square"></i> Editar
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger rounded-pill py-0 px-2" data-inv-action="delete" data-id="${p.id}">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function resetInventoryForm() {
  const form = document.getElementById('adminProductForm');
  form?.reset();
  form?.classList.remove('was-validated');
  const idEl = document.getElementById('invEditId');
  if (idEl) idEl.value = '';
  document.getElementById('invCancelEditBtn')?.classList.add('d-none');
  const btn = document.getElementById('invSubmitBtn');
  if (btn) btn.innerHTML = '<i class="bi bi-plus-circle me-1"></i>Guardar en inventario';
}

function renderStaff() {
  const listEl = document.getElementById('adminStaffList');
  if (!listEl) return;

  const staff = loadStaff();
  if (staff.length === 0) {
    listEl.innerHTML = `
      <div class="bella-card p-4 text-center small text-cocoa">
        No hay personal registrado todavía. Usa el formulario para agregar a tu equipo.
      </div>
    `;
    return;
  }

  listEl.innerHTML = staff
    .map((member) => {
      const isActive = member.status === 'activo';
      return `
        <div class="admin-row-card d-flex align-items-center gap-3">
          <div class="staff-avatar">${getInitials(member.name)}</div>
          <div class="flex-grow-1 min-w-0">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div class="fw-bold small text-truncate">${escapeHtml(member.name)}</div>
              <span class="badge rounded-pill ${isActive ? 'text-bg-success' : 'text-bg-secondary'}">
                ${isActive ? 'Activo' : 'Inactivo'}
              </span>
            </div>
            <div class="small text-terracotta fw-semibold">${escapeHtml(member.role)} · ${escapeHtml(member.department)}</div>
            <div class="small text-cocoa text-truncate">${escapeHtml(member.phone)} · ${escapeHtml(member.email)}</div>
            <div class="d-flex flex-wrap gap-2 mt-2">
              <button type="button" class="btn btn-sm btn-outline-secondary rounded-pill py-0 px-2" data-staff-action="toggle" data-id="${member.id}">
                ${isActive ? 'Desactivar' : 'Activar'}
              </button>
              <button type="button" class="btn btn-sm btn-outline-terracotta py-0 px-2" data-staff-action="edit" data-id="${member.id}">
                <i class="bi bi-pencil-square"></i> Editar
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger rounded-pill py-0 px-2" data-staff-action="delete" data-id="${member.id}">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

function resetStaffForm() {
  const form = document.getElementById('adminStaffForm');
  form?.reset();
  form?.classList.remove('was-validated');
  const idEl = document.getElementById('staffEditId');
  if (idEl) idEl.value = '';
  document.getElementById('staffCancelEditBtn')?.classList.add('d-none');
  const btn = document.getElementById('staffSubmitBtn');
  if (btn) btn.innerHTML = '<i class="bi bi-person-plus me-1"></i>Guardar personal';
}

function refreshAll() {
  renderKpis();
  renderDeliveryRoster();
  renderOrders();
  renderInventory();
  renderStaff();
}

function logoutAdmin() {
  saveSessionUser(null);
  window.location.href = pageUrl('inicio');
}

document.addEventListener('DOMContentLoaded', () => {
  PRODUCTS = loadInventory();
  adminUser = loadSessionUser();
  updateShellAuthView();

  // Login de Administrador
  document.getElementById('adminPageLoginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }
    const email = document.getElementById('adminLoginEmail').value.trim().toLowerCase();
    if (email !== 'admin@bellaskin.com') {
      showToast('Usa el correo de administrador (admin@bellaskin.com) o el acceso demo.');
      return;
    }
    adminUser = {
      name: 'Admin BellaSkin',
      email: 'admin@bellaskin.com',
      department: 'Santa Cruz',
      role: 'admin'
    };
    saveSessionUser(adminUser);
    updateShellAuthView();
    showToast('Bienvenido al Centro de Control BellaSkin.');
  });

  document.getElementById('adminPageDemoBtn')?.addEventListener('click', () => {
    adminUser = {
      name: 'Admin BellaSkin',
      email: 'admin@bellaskin.com',
      department: 'Santa Cruz',
      role: 'admin'
    };
    saveSessionUser(adminUser);
    updateShellAuthView();
    showToast('Sesión de Administrador iniciada.');
  });

  // Navegación entre secciones
  document.querySelectorAll('[data-admin-section]').forEach((btn) => {
    btn.addEventListener('click', () => switchAdminSection(btn.dataset.adminSection || 'orders'));
  });

  document.getElementById('sidebarLogoutBtn')?.addEventListener('click', logoutAdmin);
  document.getElementById('adminLogoutBtn')?.addEventListener('click', logoutAdmin);

  // Pedidos y Despacho de Deliverys
  document.getElementById('adminOrderSearch')?.addEventListener('input', renderOrders);
  document.getElementById('adminOrderStatusFilter')?.addEventListener('change', renderOrders);
  document.getElementById('adminOrderDeliveryFilter')?.addEventListener('change', () => {
    renderDeliveryRoster();
    renderOrders();
  });

  document.getElementById('adminDeliveryRoster')?.addEventListener('click', (e) => {
    const chip = e.target.closest('button[data-filter-driver]');
    if (!chip) return;
    const driverName = chip.dataset.filterDriver;
    const filterSel = document.getElementById('adminOrderDeliveryFilter');
    if (filterSel) {
      filterSel.value = filterSel.value === driverName ? 'all' : driverName;
    }
    renderDeliveryRoster();
    renderOrders();
  });

  document.getElementById('goAddDeliveryBtn')?.addEventListener('click', () => {
    switchAdminSection('staff');
    const roleEl = document.getElementById('staffRole');
    if (roleEl) roleEl.value = 'Delivery / Repartidor';
    document.getElementById('staffName')?.focus();
  });

  document.getElementById('adminOrdersList')?.addEventListener('change', (e) => {
    const statusSel = e.target.closest('select[data-admin-order-status]');
    if (statusSel) {
      const orderId = statusSel.dataset.adminOrderStatus;
      const orders = loadAllOrders();
      const target = orders.find((o) => o.id === orderId);
      if (target) {
        target.status = statusSel.value;
        saveAllOrders(orders);
        renderKpis();
        renderDeliveryRoster();
        renderOrders();
        showToast(`Pedido ${orderId} actualizado.`);
      }
      return;
    }

    const deliverySel = e.target.closest('select[data-admin-order-delivery]');
    if (deliverySel) {
      const orderId = deliverySel.dataset.adminOrderDelivery;
      const driverName = deliverySel.value;
      const driver = loadStaff().find((s) => s.name === driverName);
      const orders = loadAllOrders();
      const target = orders.find((o) => o.id === orderId);
      if (target) {
        target.assignedStaff = driverName;
        target.assignedStaffPhone = driver?.phone || '';
        saveAllOrders(orders);
        renderDeliveryRoster();
        renderOrders();
        showToast(
          driverName
            ? `Delivery ${driverName} asignado al pedido ${orderId}.`
            : `Delivery removido del pedido ${orderId}.`
        );
      }
    }
  });

  document.getElementById('adminOrdersList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-admin-order-action]');
    if (!btn) return;
    const { adminOrderAction, id } = btn.dataset;

    if (adminOrderAction === 'dispatch') {
      const orders = loadAllOrders();
      const target = orders.find((o) => o.id === id);
      if (target) {
        target.status = 'en_camino';
        saveAllOrders(orders);
        refreshAll();
        showToast(`Pedido ${id} despachado (En camino con ${target.assignedStaff || 'delivery'}).`);
      }
    } else if (adminOrderAction === 'invoice') {
      const order = loadAllOrders().find((o) => o.id === id);
      if (!order) return;
      showInvoiceModal(order.invoiceHtml || buildOrderFallbackInvoice(order));
    } else if (adminOrderAction === 'delete') {
      saveAllOrders(loadAllOrders().filter((o) => o.id !== id));
      refreshAll();
      showToast(`Pedido ${id} eliminado.`);
    }
  });

  document.getElementById('printInvoiceBtn')?.addEventListener('click', () => {
    const html = document.getElementById('invoiceBodyContent')?.innerHTML || '';
    if (html) printHtmlDocument(html);
  });

  // Inventario
  document.getElementById('adminProductForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    const editId = document.getElementById('invEditId').value.trim();
    const name = document.getElementById('invName').value.trim();
    const category = document.getElementById('invCategory').value;
    const badge = document.getElementById('invBadge').value.trim();
    const price = Number(document.getElementById('invPrice').value);
    const stock = Math.max(0, Math.floor(Number(document.getElementById('invStock').value)));
    const tagsRaw = document.getElementById('invTags').value.trim();
    const tags = tagsRaw ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean) : ['BellaSkin'];
    const customImg = document.getElementById('invImageCustom').value.trim();
    const image = customImg || document.getElementById('invImageSelect').value;
    const shortDesc = document.getElementById('invDesc').value.trim();

    if (editId) {
      const prod = PRODUCTS.find((p) => p.id === editId);
      if (prod) {
        prod.name = name;
        prod.category = category;
        prod.badge = badge;
        prod.price = price;
        prod.stock = stock;
        prod.tags = tags;
        prod.image = image;
        prod.shortDesc = shortDesc;
      }
      showToast(`Producto "${name}" actualizado en la tienda.`);
    } else {
      PRODUCTS.unshift({
        id: `prod-${Date.now()}`,
        name,
        category,
        badge,
        price,
        stock,
        image,
        tags,
        shortDesc,
        benefits: [shortDesc, 'Fórmula dermatológicamente probada.', 'Haz una prueba de parche antes de usar.']
      });
      showToast(`Producto "${name}" agregado al inventario.`);
    }

    saveInventory(PRODUCTS);
    resetInventoryForm();
    refreshAll();
  });

  document.getElementById('invCancelEditBtn')?.addEventListener('click', resetInventoryForm);

  document.getElementById('resetInventoryBtn')?.addEventListener('click', () => {
    PRODUCTS = resetDefaultInventory();
    resetInventoryForm();
    refreshAll();
    showToast('Inventario restaurado al catálogo base.');
  });

  document.getElementById('adminInventoryList')?.addEventListener('click', (e) => {
    const stockBtn = e.target.closest('button[data-inv-stock]');
    if (stockBtn) {
      const delta = Number(stockBtn.dataset.invStock);
      const prod = PRODUCTS.find((p) => p.id === stockBtn.dataset.id);
      if (!prod) return;
      prod.stock = Math.max(0, Number(prod.stock || 0) + delta);
      saveInventory(PRODUCTS);
      refreshAll();
      return;
    }

    const actionBtn = e.target.closest('button[data-inv-action]');
    if (!actionBtn) return;
    const { invAction, id } = actionBtn.dataset;

    if (invAction === 'edit') {
      const prod = PRODUCTS.find((p) => p.id === id);
      if (!prod) return;
      document.getElementById('invEditId').value = prod.id;
      document.getElementById('invName').value = prod.name;
      document.getElementById('invCategory').value = prod.category;
      document.getElementById('invBadge').value = prod.badge;
      document.getElementById('invPrice').value = prod.price;
      document.getElementById('invStock').value = prod.stock ?? 0;
      document.getElementById('invTags').value = (prod.tags || []).join(', ');
      document.getElementById('invDesc').value = prod.shortDesc;

      const selectEl = document.getElementById('invImageSelect');
      const customEl = document.getElementById('invImageCustom');
      if (Array.from(selectEl.options).some((opt) => opt.value === prod.image)) {
        selectEl.value = prod.image;
        customEl.value = '';
      } else {
        customEl.value = prod.image;
      }

      document.getElementById('invCancelEditBtn')?.classList.remove('d-none');
      const btn = document.getElementById('invSubmitBtn');
      if (btn) btn.innerHTML = '<i class="bi bi-check2-circle me-1"></i>Actualizar producto';
    } else if (invAction === 'delete') {
      PRODUCTS = PRODUCTS.filter((p) => p.id !== id);
      saveInventory(PRODUCTS);
      refreshAll();
      showToast('Producto eliminado del inventario.');
    }
  });

  // Personal
  document.getElementById('adminStaffForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    const editId = document.getElementById('staffEditId').value.trim();
    const entry = {
      id: editId || `stf-${Date.now()}`,
      name: document.getElementById('staffName').value.trim(),
      role: document.getElementById('staffRole').value,
      department: document.getElementById('staffDept').value,
      phone: document.getElementById('staffPhone').value.trim(),
      status: document.getElementById('staffStatus').value,
      email: document.getElementById('staffEmail').value.trim().toLowerCase()
    };

    const staff = loadStaff();
    if (editId) {
      const idx = staff.findIndex((s) => s.id === editId);
      if (idx >= 0) staff[idx] = entry;
      showToast(`Datos de ${entry.name} actualizados.`);
    } else {
      staff.unshift(entry);
      showToast(`${entry.name} agregado al personal.`);
    }

    saveStaff(staff);
    resetStaffForm();
    refreshAll();
  });

  document.getElementById('staffCancelEditBtn')?.addEventListener('click', resetStaffForm);

  document.getElementById('adminStaffList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-staff-action]');
    if (!btn) return;
    const { staffAction, id } = btn.dataset;
    const staff = loadStaff();
    const member = staff.find((s) => s.id === id);
    if (!member) return;

    if (staffAction === 'toggle') {
      member.status = member.status === 'activo' ? 'inactivo' : 'activo';
      saveStaff(staff);
      refreshAll();
      showToast(`${member.name} ahora está ${member.status}.`);
    } else if (staffAction === 'edit') {
      document.getElementById('staffEditId').value = member.id;
      document.getElementById('staffName').value = member.name;
      document.getElementById('staffRole').value = member.role;
      document.getElementById('staffDept').value = member.department;
      document.getElementById('staffPhone').value = member.phone;
      document.getElementById('staffStatus').value = member.status;
      document.getElementById('staffEmail').value = member.email;
      document.getElementById('staffCancelEditBtn')?.classList.remove('d-none');
      const submitBtn = document.getElementById('staffSubmitBtn');
      if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check2-circle me-1"></i>Actualizar personal';
    } else if (staffAction === 'delete') {
      saveStaff(staff.filter((s) => s.id !== id));
      refreshAll();
      showToast(`${member.name} eliminado del personal.`);
    }
  });
});
