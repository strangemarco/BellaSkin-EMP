/**
 * BellaSkin — Lógica de Mis Pedidos (pages/mis-pedidos)
 */

let activeOrderFilter = 'all';

function renderOrdersPage() {
  const guestGate = document.getElementById('misPedidosGuestGate');
  const contentWrap = document.getElementById('misPedidosContent');
  const sub = document.getElementById('myOrdersSubtitle');
  const listEl = document.getElementById('myOrdersList');

  if (!currentUser) {
    guestGate?.classList.remove('d-none');
    contentWrap?.classList.add('d-none');
    if (sub) sub.textContent = 'Inicia sesión para consultar el historial y estado de tus pedidos.';
    return;
  }

  guestGate?.classList.add('d-none');
  contentWrap?.classList.remove('d-none');
  if (sub) {
    sub.textContent = `Pedidos de ${currentUser.name} (${currentUser.email})`;
  }
  if (!listEl) return;

  const userOrders = getUserOrders(currentUser.email);
  const filtered =
    activeOrderFilter === 'all'
      ? userOrders
      : userOrders.filter((o) => o.status === activeOrderFilter);

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-5 px-3 bg-white rounded-4 border">
        <i class="bi bi-box-seam fs-1 text-terracotta d-block mb-2"></i>
        <p class="fw-bold mb-1">
          ${userOrders.length === 0 ? 'Aún no tienes pedidos registrados' : 'No hay pedidos en este estado'}
        </p>
        <p class="small text-cocoa mb-3">
          Cuando completes una compra con tu cuenta, podrás ver aquí su avance paso a paso.
        </p>
        <a href="${pageUrl('productos')}" class="btn btn-sm btn-terracotta">
          Explorar productos
        </a>
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered
    .map((order) => {
      const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.confirmado;
      const stages = [
        { key: 'confirmado', label: 'Confirmado', icon: 'bi-bag-check-fill', step: 1 },
        { key: 'preparando', label: 'Preparando', icon: 'bi-box-seam-fill', step: 2 },
        { key: 'en_camino', label: 'En camino', icon: 'bi-truck', step: 3 },
        { key: 'entregado', label: 'Entregado', icon: 'bi-house-heart-fill', step: 4 }
      ];

      const trackerHtml = stages
        .map(
          (st) => `
          <div class="tracker-stage ${st.step <= meta.step ? 'is-done' : ''}">
            <i class="bi ${st.icon}"></i>
            <div>${st.label}</div>
          </div>
        `
        )
        .join('');

      const itemsHtml = (order.items || [])
        .map(
          (item) => `
          <div class="order-mini-item">
            <img src="${resolveAsset(item.image)}" alt="${escapeHtml(item.name)}" />
            <div class="flex-grow-1 min-w-0">
              <div class="fw-bold small text-truncate">${escapeHtml(item.name)}</div>
              <div class="small text-cocoa">Cantidad: ${item.qty} × ${formatMoney(item.price)}</div>
            </div>
            <span class="fw-bold small text-terracotta">${formatMoney(item.lineTotal)}</span>
          </div>
        `
        )
        .join('');

      const waOrderText = encodeURIComponent(
        `Hola BellaSkin, consulto por mi pedido ${order.id} (estado: ${meta.label}).`
      );

      return `
        <article class="order-history-card">
          <div class="order-card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <span class="fw-bold text-dark me-2">${escapeHtml(order.id)}</span>
              <span class="small text-cocoa">${escapeHtml(order.dateLabel)}</span>
            </div>
            <div class="d-flex align-items-center gap-2">
              <span class="order-status-badge order-status-badge--${order.status}">
                <i class="bi ${meta.icon}"></i>
                ${meta.label}
              </span>
              <span class="fw-bold text-terracotta fs-6">${formatMoney(order.total)}</span>
            </div>
          </div>

          <div class="p-3 p-md-4">
            <div class="ali-order-tracker mb-3">${trackerHtml}</div>

            <div class="d-flex flex-column gap-2 mb-3">${itemsHtml}</div>

            <div class="small text-cocoa bg-cream-soft rounded-3 p-2 px-3 border mb-3 d-flex flex-wrap justify-content-between gap-2">
              <span>
                <i class="bi bi-geo-alt text-terracotta me-1"></i>${escapeHtml(order.destination)}
                ${
                  order.mapsUrl
                    ? `<a href="${escapeHtml(order.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="text-terracotta fw-semibold ms-1">(Ver GPS)</a>`
                    : ''
                }
              </span>
              <span><i class="bi bi-credit-card text-terracotta me-1"></i>${escapeHtml(order.paymentLabel)}</span>
              ${
                order.assignedStaff
                  ? `<span class="w-100 text-dark pt-1 border-top">
                      <i class="bi bi-bicycle text-terracotta me-1"></i>
                      <strong>Delivery asignado:</strong> ${escapeHtml(order.assignedStaff)}
                      ${order.assignedStaffPhone ? `<span class="text-cocoa">(${escapeHtml(order.assignedStaffPhone)})</span>` : ''}
                    </span>`
                  : ''
              }
            </div>

            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div class="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  class="btn btn-sm btn-outline-terracotta"
                  data-order-action="invoice"
                  data-order-id="${escapeHtml(order.id)}"
                >
                  <i class="bi bi-receipt me-1"></i>Ver / Imprimir Factura
                </button>
                <button
                  type="button"
                  class="btn btn-sm btn-terracotta"
                  data-order-action="reorder"
                  data-order-id="${escapeHtml(order.id)}"
                >
                  <i class="bi bi-arrow-repeat me-1"></i>Volver a pedir
                </button>
                <a
                  href="https://wa.me/${CONFIG.whatsappNumber}?text=${waOrderText}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-sm btn-outline-secondary rounded-pill px-3"
                >
                  <i class="bi bi-whatsapp me-1"></i>Consultar
                </a>
              </div>
              ${
                meta.next
                  ? `<button
                      type="button"
                      class="btn btn-sm btn-link text-terracotta text-decoration-none p-0 fw-semibold"
                      data-order-action="advance"
                      data-order-id="${escapeHtml(order.id)}"
                    >
                      Simular avance: ${ORDER_STATUS_META[meta.next].label} →
                    </button>`
                  : '<span class="small text-success fw-semibold"><i class="bi bi-check2-all me-1"></i>Entrega completada</span>'
              }
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function advanceOrderStatus(orderId) {
  const orders = loadAllOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return;
  const meta = ORDER_STATUS_META[target.status];
  if (!meta || !meta.next) return;

  target.status = meta.next;
  saveAllOrders(orders);
  renderOrdersPage();
  showToast(`Pedido ${orderId} actualizado a "${ORDER_STATUS_META[target.status].label}".`);
}

function reorderFromOrder(orderId) {
  if (!currentUser) return;
  const order = getUserOrders(currentUser.email).find((o) => o.id === orderId);
  if (!order) return;

  const cart = loadCart();
  (order.items || []).forEach((item) => {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      existing.qty += item.qty;
      existing.selected = true;
    } else {
      cart.push({ id: item.id, qty: item.qty, selected: true });
    }
  });
  saveCart(cart);
  updateNavCartBadge();
  showToast(`Productos del pedido ${orderId} añadidos al carrito.`);
  window.location.href = pageUrl('carrito');
}

window.onBellaAuthChange = () => {
  renderOrdersPage();
};

document.addEventListener('DOMContentLoaded', () => {
  renderOrdersPage();

  document.getElementById('misPedidosLoginBtn')?.addEventListener('click', () => {
    openAuthModal({ forCheckout: false });
  });

  document.querySelectorAll('.order-filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.order-filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeOrderFilter = pill.dataset.orderFilter || 'all';
      renderOrdersPage();
    });
  });

  document.getElementById('myOrdersList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-order-action]');
    if (!btn) return;
    const { orderAction, orderId } = btn.dataset;

    if (orderAction === 'advance') {
      advanceOrderStatus(orderId);
    } else if (orderAction === 'reorder') {
      reorderFromOrder(orderId);
    } else if (orderAction === 'invoice' && currentUser) {
      const order = getUserOrders(currentUser.email).find((o) => o.id === orderId);
      if (!order) return;
      showInvoiceModal(order.invoiceHtml || buildOrderFallbackInvoice(order));
    }
  });
});
