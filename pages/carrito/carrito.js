/**
 * BellaSkin — Lógica de Carrito y Checkout por Pasos (pages/carrito)
 * Mantiene selección estilo AliExpress, mapa Leaflet con geolocalización sin exponer lat/lng,
 * cupones (incluido NAVIDAD15), 3 métodos de pago, factura final y descuento de inventario.
 */

let currentCheckoutStep = 1;
let selectedShipping = 'standard';
let appliedCoupon = null;
let deliveryCoords = { ...BOLIVIA_DEPT_COORDS['santa cruz'] };
let deliveryMap = null;
let deliveryMarker = null;

function calculateTotals() {
  const inventory = loadInventory();
  const cart = loadCart();
  let subtotal = 0;
  let totalUnits = 0;
  let selectedUnits = 0;
  const allItems = [];
  const selectedItems = [];

  for (const entry of cart) {
    const product = inventory.find((p) => p.id === entry.id);
    if (!product) continue;
    const isSelected = entry.selected !== false;
    const lineTotal = product.price * entry.qty;
    totalUnits += entry.qty;
    const detailed = { ...product, qty: entry.qty, selected: isSelected, lineTotal };
    allItems.push(detailed);

    if (isSelected) {
      subtotal += lineTotal;
      selectedUnits += entry.qty;
      selectedItems.push(detailed);
    }
  }

  let discount = 0;
  const couponData = appliedCoupon ? CONFIG.coupons[appliedCoupon] : null;
  if (couponData && couponData.type === 'percent' && subtotal > 0) {
    discount = subtotal * (couponData.value / 100);
  }

  const shipOpt = CONFIG.shippingOptions[selectedShipping] || CONFIG.shippingOptions.standard;
  let shipping = 0;
  if (subtotal > 0) {
    if (selectedShipping === 'pickup') {
      shipping = 0;
    } else if (selectedShipping === 'express') {
      shipping = shipOpt.cost;
    } else {
      const hasFreeCoupon = couponData && couponData.type === 'free_shipping';
      shipping =
        hasFreeCoupon || subtotal >= CONFIG.freeShippingThreshold ? 0 : shipOpt.cost;
    }
  }

  const total = Math.max(0, subtotal - discount + shipping);

  return {
    allItems,
    selectedItems,
    totalUnits,
    selectedUnits,
    subtotal,
    discount,
    shipping,
    shippingLabel: shipOpt.label,
    total
  };
}

function toggleCartItem(productId) {
  const cart = loadCart();
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.selected = item.selected === false;
  saveCart(cart);
  renderCart();
}

function toggleSelectAll(checked) {
  const cart = loadCart();
  cart.forEach((entry) => {
    entry.selected = checked;
  });
  saveCart(cart);
  renderCart();
}

function deleteSelectedItems() {
  const cart = loadCart();
  const next = cart.filter((entry) => entry.selected === false);
  if (next.length !== cart.length) {
    saveCart(next);
    renderCart();
    showToast('Productos seleccionados eliminados.');
  }
}

function updateCartQty(productId, delta) {
  let cart = loadCart();
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== productId);
  }
  saveCart(cart);
  renderCart();
}

function removeFromCart(productId) {
  const cart = loadCart().filter((entry) => entry.id !== productId);
  saveCart(cart);
  renderCart();
}

function clearCart() {
  saveCart([]);
  renderCart();
}

function updateSummaryPrimaryButton(selectedUnits) {
  const btn = document.getElementById('summaryPrimaryBtn');
  if (!btn) return;
  btn.disabled = selectedUnits === 0 && currentCheckoutStep < 4;

  if (currentCheckoutStep === 1) {
    btn.innerHTML = `Continuar al envío (${selectedUnits}) <i class="bi bi-arrow-right ms-1"></i>`;
  } else if (currentCheckoutStep === 2) {
    btn.innerHTML = 'Continuar al pago <i class="bi bi-arrow-right ms-1"></i>';
  } else if (currentCheckoutStep === 3) {
    btn.innerHTML = '<i class="bi bi-bag-check-fill me-2"></i>Confirmar y pagar ahora';
  }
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

function updatePaymentPanels() {
  const selected = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'qr';
  document.getElementById('panelPayQR')?.classList.toggle('d-none', selected !== 'qr');
  document.getElementById('panelPayBank')?.classList.toggle('d-none', selected !== 'bank');
  document.getElementById('panelPayCrypto')?.classList.toggle('d-none', selected !== 'crypto');
}

function renderCart() {
  const container = document.getElementById('cartItemsContainer');
  const clearBtn = document.getElementById('clearCartBtn');
  const delSelBtn = document.getElementById('deleteSelectedBtn');
  const selectAllChk = document.getElementById('selectAllCart');
  const totalUnitsEl = document.getElementById('cartTotalUnits');

  const shipWrap = document.getElementById('shippingProgressWrap');
  const shipMsg = document.getElementById('shippingProgressMsg');
  const shipFill = document.getElementById('shippingProgressFill');

  const summaryPill = document.getElementById('summaryCountPill');
  const summaryThumbs = document.getElementById('summaryThumbs');
  const subtotalEl = document.getElementById('cartSubtotal');
  const discountRow = document.getElementById('cartDiscountRow');
  const discountEl = document.getElementById('cartDiscount');
  const shipLabelEl = document.getElementById('shippingMethodLabel');
  const shippingEl = document.getElementById('cartShipping');
  const totalEl = document.getElementById('cartTotal');
  const freeGoalEl = document.getElementById('freeShippingGoal');
  const qrAmountEl = document.getElementById('qrLiveAmount');
  const goToStep2Btn = document.getElementById('goToStep2Btn');

  const {
    allItems,
    selectedItems,
    totalUnits,
    selectedUnits,
    subtotal,
    discount,
    shipping,
    shippingLabel,
    total
  } = calculateTotals();

  updateNavCartBadge();
  if (totalUnitsEl) totalUnitsEl.textContent = String(totalUnits);
  if (freeGoalEl) freeGoalEl.textContent = formatMoney(CONFIG.freeShippingThreshold);
  if (summaryPill) summaryPill.textContent = `${selectedUnits} selec.`;

  if (selectAllChk) {
    selectAllChk.disabled = allItems.length === 0;
    selectAllChk.checked = allItems.length > 0 && allItems.every((i) => i.selected);
  }

  if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
  if (discountRow && discountEl) {
    discountRow.classList.toggle('d-none', discount <= 0);
    discountEl.textContent = `-${formatMoney(discount)}`;
  }
  if (shipLabelEl) shipLabelEl.textContent = shippingLabel;
  if (shippingEl) {
    shippingEl.textContent =
      subtotal === 0 ? formatMoney(0) : shipping === 0 ? '¡Gratis!' : formatMoney(shipping);
  }
  if (totalEl) totalEl.textContent = formatMoney(total);
  if (qrAmountEl) qrAmountEl.textContent = formatMoney(total);

  if (shipWrap && shipMsg && shipFill) {
    if (allItems.length === 0) {
      shipWrap.classList.add('d-none');
    } else {
      shipWrap.classList.remove('d-none');
      const pct = Math.min(100, (subtotal / CONFIG.freeShippingThreshold) * 100);
      shipFill.style.width = `${pct.toFixed(1)}%`;
      if (subtotal >= CONFIG.freeShippingThreshold) {
        shipMsg.innerHTML =
          '<span class="text-success"><i class="bi bi-check-circle-fill me-1"></i>¡Ya desbloqueaste envío estándar GRATIS!</span>';
      } else {
        const remaining = CONFIG.freeShippingThreshold - subtotal;
        shipMsg.innerHTML = `Te faltan <strong class="text-terracotta">${formatMoney(remaining)}</strong> en seleccionados para envío estándar gratis`;
      }
    }
  }

  if (summaryThumbs) {
    if (selectedItems.length === 0) {
      summaryThumbs.innerHTML =
        '<span class="small text-cocoa">Marca al menos un producto para continuar.</span>';
    } else {
      summaryThumbs.innerHTML = selectedItems
        .map(
          (item) => `
        <div class="ali-thumb-chip" title="${escapeHtml(item.name)}">
          <img src="${resolveAsset(item.image)}" alt="${escapeHtml(item.name)}" />
          <span class="ali-thumb-qty">×${item.qty}</span>
        </div>
      `
        )
        .join('');
    }
  }

  if (goToStep2Btn) goToStep2Btn.disabled = selectedItems.length === 0;
  updateSummaryPrimaryButton(selectedUnits);
  updateCryptoDisplay(total);

  if (!container) return;

  if (allItems.length === 0) {
    clearBtn?.classList.add('d-none');
    delSelBtn?.classList.add('d-none');
    container.innerHTML = `
      <div class="text-center py-4 px-3 bg-cream-soft rounded-4 border">
        <i class="bi bi-bag-heart fs-1 text-terracotta d-block mb-2"></i>
        <p class="fw-semibold mb-1">Tu carrito está vacío</p>
        <p class="small text-cocoa mb-3">
          Agrega nuestra Crema Dual 2 en 1 o sus recargas para comenzar tu compra por pasos.
        </p>
        <a href="${pageUrl('productos')}" class="btn btn-sm btn-terracotta">Explorar productos</a>
      </div>
    `;
    return;
  }

  clearBtn?.classList.remove('d-none');
  delSelBtn?.classList.toggle('d-none', selectedItems.length === 0);

  container.innerHTML = allItems
    .map(
      (item) => `
      <div class="ali-cart-item ${item.selected ? '' : 'is-unselected'} d-flex align-items-center gap-3">
        <input
          class="form-check-input ali-checkbox flex-shrink-0"
          type="checkbox"
          data-cart-toggle="${item.id}"
          aria-label="Seleccionar ${escapeHtml(item.name)}"
          ${item.selected ? 'checked' : ''}
        />
        <img src="${resolveAsset(item.image)}" alt="${escapeHtml(item.name)}" class="cart-item-thumb" />
        <div class="flex-grow-1 min-w-0">
          <div class="d-flex justify-content-between align-items-start gap-2 min-w-0">
            <div class="fw-bold small ali-cart-item-title">${escapeHtml(item.name)}</div>
            <button
              type="button"
              class="btn btn-sm text-danger border-0 p-0 flex-shrink-0"
              data-cart-action="remove"
              data-id="${item.id}"
              aria-label="Eliminar ${escapeHtml(item.name)}"
            >
              <i class="bi bi-trash3"></i>
            </button>
          </div>
          <div class="small text-cocoa mb-2">${formatMoney(item.price)} c/u · ${escapeHtml(item.badge)}</div>
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div class="qty-stepper">
              <button type="button" data-cart-action="dec" data-id="${item.id}" aria-label="Disminuir cantidad">−</button>
              <span>${item.qty}</span>
              <button type="button" data-cart-action="inc" data-id="${item.id}" aria-label="Aumentar cantidad">+</button>
            </div>
            <span class="fw-bold text-terracotta">${formatMoney(item.lineTotal)}</span>
          </div>
        </div>
      </div>
    `
    )
    .join('');
}

function applyCoupon(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    showToast('Ingresa un código de cupón.');
    return;
  }
  const coupon = CONFIG.coupons[code];
  if (!coupon) {
    showToast('Cupón no válido. Prueba BELLA10, ENVIOGRATIS o NAVIDAD15.');
    return;
  }
  appliedCoupon = code;
  const badge = document.getElementById('appliedCouponBadge');
  const codeEl = document.getElementById('appliedCouponCode');
  const inputEl = document.getElementById('couponInput');
  if (codeEl) codeEl.textContent = `${code} (${coupon.label})`;
  badge?.classList.remove('d-none');
  if (inputEl) inputEl.value = code;
  renderCart();
  showToast(`Cupón ${code} aplicado.`);
}
window.applyCoupon = applyCoupon;

function removeCoupon() {
  appliedCoupon = null;
  document.getElementById('appliedCouponBadge')?.classList.add('d-none');
  const inputEl = document.getElementById('couponInput');
  if (inputEl) inputEl.value = '';
  renderCart();
}

/* ==========================================================================
   MAPA INTERACTIVO DE ENTREGA (SIN EXPONER COORDENADAS AL CLIENTE)
   ========================================================================== */
function setDeliveryCoordinates(lat, lng, { pan = false, reverseGeocode = false, updateAddressField = true } = {}) {
  deliveryCoords = { lat: Number(lat), lng: Number(lng) };
  const latStr = deliveryCoords.lat.toFixed(6);
  const lngStr = deliveryCoords.lng.toFixed(6);

  const latEl = document.getElementById('billLat');
  const lngEl = document.getElementById('billLng');
  const linkEl = document.getElementById('openPinMapsLink');
  if (latEl) latEl.value = latStr;
  if (lngEl) lngEl.value = lngStr;
  if (linkEl) linkEl.href = `https://www.google.com/maps?q=${latStr},${lngStr}`;

  if (deliveryMarker) {
    deliveryMarker.setLatLng([deliveryCoords.lat, deliveryCoords.lng]);
  }
  if (deliveryMap && pan) {
    deliveryMap.setView([deliveryCoords.lat, deliveryCoords.lng], 15, { animate: true });
  }

  if (reverseGeocode) {
    reverseFillAddress(deliveryCoords.lat, deliveryCoords.lng, { updateAddressField });
  }
}

async function reverseFillAddress(lat, lng, { updateAddressField = true } = {}) {
  const addrInput = document.getElementById('billAddress');
  const labelEl = document.getElementById('selectedLocationLabel');
  if (labelEl) labelEl.textContent = 'Ubicando calle y avenida...';

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=es`
    );
    if (!res.ok) throw new Error('reverse failed');
    const data = await res.json();
    const a = data.address || {};
    const street = a.road ? (a.house_number ? `${a.road} #${a.house_number}` : a.road) : '';
    const zone = a.neighbourhood || a.suburb || a.quarter || '';
    const city = a.city || a.town || a.village || '';
    const parts = [street, zone, city].filter(Boolean);
    const readable = parts.length > 0 ? parts.join(', ') : (data.display_name || 'Punto marcado en el mapa');

    if (labelEl) labelEl.textContent = readable;
    if (deliveryMarker) {
      deliveryMarker.setPopupContent(`<strong>Entrega aquí:</strong><br/>${escapeHtml(readable)}`).openPopup();
    }
    if (addrInput && updateAddressField) {
      addrInput.value = readable;
    }
  } catch {
    if (labelEl) labelEl.textContent = 'Punto marcado en el mapa';
  }
}

function ensureDeliveryMap() {
  const mapEl = document.getElementById('deliveryMap');
  if (!mapEl) return;

  if (typeof L === 'undefined') {
    mapEl.innerHTML =
      '<div class="h-100 d-flex align-items-center justify-content-center text-center p-3 small text-cocoa">Mapa interactivo no disponible sin conexión. Puedes usar "Usar mi ubicación GPS".</div>';
    return;
  }

  if (!deliveryMap) {
    const cityKey = (document.getElementById('billCity')?.value || currentUser?.department || 'Santa Cruz')
      .trim()
      .toLowerCase();
    const initial = BOLIVIA_DEPT_COORDS[cityKey] || deliveryCoords;
    deliveryCoords = { ...initial };

    deliveryMap = L.map(mapEl, { zoomControl: true }).setView([initial.lat, initial.lng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(deliveryMap);

    deliveryMarker = L.marker([initial.lat, initial.lng], { draggable: true }).addTo(deliveryMap);
    deliveryMarker.bindPopup('Punto de entrega BellaSkin').openPopup();

    deliveryMap.on('click', (e) => {
      setDeliveryCoordinates(e.latlng.lat, e.latlng.lng, { reverseGeocode: true, updateAddressField: true });
    });

    deliveryMarker.on('dragend', () => {
      const pos = deliveryMarker.getLatLng();
      setDeliveryCoordinates(pos.lat, pos.lng, { reverseGeocode: true, updateAddressField: true });
    });

    const hasTypedAddress = Boolean(document.getElementById('billAddress')?.value.trim());
    setDeliveryCoordinates(initial.lat, initial.lng, {
      reverseGeocode: true,
      updateAddressField: !hasTypedAddress
    });
  }

  setTimeout(() => {
    deliveryMap?.invalidateSize();
  }, 160);
}

/* ==========================================================================
   WIZARD DE COMPRA POR PASOS
   ========================================================================== */
function prefillBillingFromUser() {
  if (!currentUser) return;
  const billName = document.getElementById('billName');
  const billEmail = document.getElementById('billEmail');
  const billCity = document.getElementById('billCity');
  if (billName && !billName.value.trim()) billName.value = currentUser.name;
  if (billEmail && !billEmail.value.trim()) billEmail.value = currentUser.email;
  if (billCity && !billCity.value.trim()) billCity.value = currentUser.department || 'Santa Cruz';
}

function updateStep3ShippingSummary() {
  const box = document.getElementById('step3ShippingSummary');
  if (!box) return;
  const name = document.getElementById('billName')?.value.trim() || '';
  const taxId = document.getElementById('billTaxId')?.value.trim() || '';
  const phone = document.getElementById('billPhone')?.value.trim() || '';
  const city = document.getElementById('billCity')?.value.trim() || '';
  const address = document.getElementById('billAddress')?.value.trim() || '';
  const shipOpt = CONFIG.shippingOptions[selectedShipping] || CONFIG.shippingOptions.standard;
  const mapsUrl = `https://www.google.com/maps?q=${deliveryCoords.lat.toFixed(6)},${deliveryCoords.lng.toFixed(6)}`;

  box.innerHTML = `
    <div class="fw-bold text-dark mb-1"><i class="bi bi-geo-alt-fill text-terracotta me-1"></i>${escapeHtml(name)} · ${escapeHtml(phone)}</div>
    <div><strong>NIT/CI:</strong> ${escapeHtml(taxId)} · <strong>Destino:</strong> ${escapeHtml(city)}, ${escapeHtml(address)}</div>
    <div class="mt-1">
      <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="text-terracotta fw-semibold">
        <i class="bi bi-pin-map-fill me-1"></i>Ver punto marcado en Google Maps
      </a>
    </div>
    <div class="mt-1"><span class="badge rounded-pill text-bg-warning text-dark">${escapeHtml(shipOpt.label)}</span></div>
  `;
}

function updateWizardUI() {
  const stepPanels = [
    document.getElementById('wizardStep1'),
    document.getElementById('wizardStep2'),
    document.getElementById('wizardStep3'),
    document.getElementById('wizardStep4')
  ];
  stepPanels.forEach((el, idx) => {
    el?.classList.toggle('d-none', idx + 1 !== currentCheckoutStep);
  });

  if (currentCheckoutStep === 2) {
    prefillBillingFromUser();
    ensureDeliveryMap();
  }

  const mainCol = document.getElementById('wizardMainCol');
  const summaryCol = document.getElementById('wizardSummaryCol');
  if (summaryCol && mainCol) {
    const isStep4 = currentCheckoutStep === 4;
    summaryCol.classList.toggle('d-none', isStep4);
    mainCol.classList.toggle('col-lg-8', !isStep4);
    mainCol.classList.toggle('col-lg-12', isStep4);
  }

  document.querySelectorAll('[data-step-node]').forEach((node) => {
    const stepNum = Number(node.dataset.stepNode || 1);
    node.classList.toggle('is-active', stepNum === currentCheckoutStep);
    node.classList.toggle('is-done', stepNum < currentCheckoutStep);
  });

  const fill = document.getElementById('wizardStepperFill');
  if (fill) {
    const widths = ['0%', '33.33%', '66.66%', '100%'];
    fill.style.width = widths[currentCheckoutStep - 1] || '0%';
  }

  const { selectedUnits } = calculateTotals();
  updateSummaryPrimaryButton(selectedUnits);
}

function validateStep2Fields() {
  const form = document.getElementById('step2Fields');
  if (!form) return true;
  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    showToast('Completa tus datos obligatorios de envío y facturación.');
    return false;
  }
  form.classList.remove('was-validated');
  return true;
}

function goToCheckoutStep(targetStep) {
  const { selectedItems } = calculateTotals();

  if (targetStep > 1 && targetStep < 4 && selectedItems.length === 0) {
    showToast('Selecciona al menos un producto en el carrito.');
    return;
  }
  if (targetStep >= 2 && targetStep < 4 && !currentUser) {
    openAuthModal({ forCheckout: true });
    return;
  }
  if (targetStep === 3 && !validateStep2Fields()) {
    return;
  }
  if (targetStep === 3) {
    updateStep3ShippingSummary();
  }

  currentCheckoutStep = targetStep;
  updateWizardUI();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function completeWizardOrder() {
  if (!currentUser) {
    openAuthModal({ forCheckout: true });
    return;
  }

  const { selectedItems, subtotal, discount, shipping, shippingLabel, total } = calculateTotals();

  if (selectedItems.length === 0) {
    showToast('Selecciona al menos un producto antes de confirmar el pago.');
    goToCheckoutStep(1);
    return;
  }
  if (!validateStep2Fields()) {
    goToCheckoutStep(2);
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
  const billCity = document.getElementById('billCity').value.trim();
  const billAddress = document.getElementById('billAddress').value.trim();
  const billNote = document.getElementById('billNote')?.value.trim();
  const latStr = deliveryCoords.lat.toFixed(6);
  const lngStr = deliveryCoords.lng.toFixed(6);
  const mapsUrl = `https://www.google.com/maps?q=${latStr},${lngStr}`;

  const orderObj = {
    id: invoiceCode,
    userEmail: currentUser.email.toLowerCase(),
    createdAt: new Date().toISOString(),
    dateLabel: dateStr,
    status: 'confirmado',
    customerName: billName,
    destination: `${billCity}, ${billAddress}`,
    coords: { lat: Number(latStr), lng: Number(lngStr) },
    mapsUrl,
    shippingLabel,
    paymentLabel,
    paymentRef,
    subtotal,
    discount,
    shipping,
    total,
    items: selectedItems.map((i) => ({
      id: i.id,
      name: i.name,
      image: i.image,
      qty: i.qty,
      price: i.price,
      lineTotal: i.lineTotal
    }))
  };

  const invoiceHtml = `
    <div class="d-flex flex-column flex-sm-row justify-content-between gap-3 pb-3 mb-3 border-bottom">
      <div>
        <div class="fw-bold fs-5 font-serif">Bella<span class="text-terracotta">Skin</span></div>
        <div class="small text-cocoa">Cuidado facial 2 en 1 recargable</div>
        <div class="small text-cocoa">${CONFIG.email}</div>
      </div>
      <div class="text-sm-end">
        <div class="fw-bold text-terracotta">Pedido / Factura: ${invoiceCode}</div>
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
          <div><strong>Destino:</strong> ${escapeHtml(billCity)}, ${escapeHtml(billAddress)}</div>
          <div><strong>Ubicación mapa:</strong> <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer">Ver punto exacto en Google Maps</a></div>
          ${billNote ? `<div><strong>Nota:</strong> ${escapeHtml(billNote)}</div>` : ''}
          <div><strong>Modalidad:</strong> ${escapeHtml(shippingLabel)}</div>
          <div><strong>Pago:</strong> ${escapeHtml(paymentLabel)} (${escapeHtml(paymentRef)})</div>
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
          ${selectedItems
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
      ${
        discount > 0
          ? `<div class="d-flex justify-content-between mb-1 text-success">
              <span>Descuento (${escapeHtml(appliedCoupon || '')})</span>
              <span>-${formatMoney(discount)}</span>
            </div>`
          : ''
      }
      <div class="d-flex justify-content-between mb-2">
        <span>${escapeHtml(shippingLabel)}</span>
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

  orderObj.invoiceHtml = invoiceHtml;
  const modalBody = document.getElementById('invoiceBodyContent');
  if (modalBody) modalBody.innerHTML = invoiceHtml;

  const waText = encodeURIComponent(
    `Hola BellaSkin, acabo de confirmar mi pedido ${invoiceCode} por ${formatMoney(total)} (${paymentLabel}). Ubicación de entrega: ${mapsUrl}`
  );

  const step4Box = document.getElementById('step4ConfirmationContent');
  if (step4Box) {
    step4Box.innerHTML = `
      <div class="text-center mb-4">
        <div class="success-burst-icon mx-auto mb-3">
          <i class="bi bi-check-lg"></i>
        </div>
        <span class="bella-eyebrow mb-2">Paso 4 · Pedido Confirmado</span>
        <h3 class="h2 fw-bold mb-1">¡Gracias por tu compra, ${escapeHtml(billName)}!</h3>
        <p class="small text-cocoa mb-0">
          Orden <strong>${invoiceCode}</strong> registrada con éxito. Aquí tienes el seguimiento y tu factura final.
        </p>
      </div>

      <div class="ali-order-tracker mb-4">
        <div class="tracker-stage is-done">
          <i class="bi bi-bag-check-fill"></i>
          <div>Confirmado</div>
        </div>
        <div class="tracker-stage is-done">
          <i class="bi bi-box-seam-fill"></i>
          <div>Preparando</div>
        </div>
        <div class="tracker-stage">
          <i class="bi bi-truck"></i>
          <div>En camino</div>
        </div>
        <div class="tracker-stage">
          <i class="bi bi-house-heart-fill"></i>
          <div>Entregado</div>
        </div>
      </div>

      <div class="border rounded-4 p-3 p-md-4 bg-white mb-4">
        ${invoiceHtml}
      </div>

      <div class="d-flex flex-wrap justify-content-center gap-3">
        <button type="button" class="btn btn-terracotta" data-step4-action="print-invoice">
          <i class="bi bi-printer me-2"></i>Imprimir / Guardar PDF
        </button>
        <a href="${pageUrl('mis-pedidos')}" class="btn btn-outline-terracotta">
          <i class="bi bi-box-seam me-2"></i>Ver en Mis pedidos
        </a>
        <a
          href="https://wa.me/${CONFIG.whatsappNumber}?text=${waText}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-outline-terracotta"
        >
          <i class="bi bi-whatsapp me-2"></i>Enviar comprobante por WhatsApp
        </a>
        <a href="${pageUrl('productos')}" class="btn btn-outline-secondary rounded-pill px-4">
          Seguir comprando
        </a>
      </div>
    `;
  }

  // Guardar pedido en historial compartido
  const allOrders = loadAllOrders();
  allOrders.unshift(orderObj);
  saveAllOrders(allOrders);
  updateOrdersBadge();

  // Descontar inventario en vivo
  const inventory = loadInventory();
  selectedItems.forEach((bought) => {
    const prod = inventory.find((p) => p.id === bought.id);
    if (prod) {
      prod.stock = Math.max(0, Number(prod.stock ?? 0) - bought.qty);
    }
  });
  saveInventory(inventory);

  // Conservar solo los ítems no seleccionados en el carrito
  const remaining = loadCart().filter((entry) => entry.selected === false);
  appliedCoupon = null;
  document.getElementById('appliedCouponBadge')?.classList.add('d-none');
  const couponInput = document.getElementById('couponInput');
  if (couponInput) couponInput.value = '';
  saveCart(remaining);
  renderCart();

  currentCheckoutStep = 4;
  updateWizardUI();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  showToast(`Pedido ${invoiceCode} confirmado.`);
}

/* ==========================================================================
   CALLBACKS GLOBALES CON SHELL Y ARRANQUE
   ========================================================================== */
window.onBellaCartChange = () => {
  renderCart();
};

window.onBellaAuthChange = (user, { fromCheckout = false } = {}) => {
  if (user) {
    prefillBillingFromUser();
    if (fromCheckout && currentCheckoutStep === 1) {
      goToCheckoutStep(2);
    }
  } else if (currentCheckoutStep > 1 && currentCheckoutStep < 4) {
    currentCheckoutStep = 1;
    updateWizardUI();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // Poblar datos bancarios desde CONFIG
  const bankNameEl = document.getElementById('bankNameDisplay');
  const bankAccEl = document.getElementById('bankAccountDisplay');
  const bankHolderEl = document.getElementById('bankHolderDisplay');
  if (bankNameEl) bankNameEl.textContent = CONFIG.bank.name;
  if (bankAccEl) bankAccEl.textContent = CONFIG.bank.account;
  if (bankHolderEl) bankHolderEl.textContent = CONFIG.bank.holder;

  // Aplicar cupón pendiente enviado desde el cintillo navideño de otra página
  try {
    const pendingCoupon = localStorage.getItem('bellaskin_pending_coupon_v1');
    if (pendingCoupon) {
      localStorage.removeItem('bellaskin_pending_coupon_v1');
      applyCoupon(pendingCoupon);
    }
  } catch {
    // Sin acceso
  }

  renderCart();
  updatePaymentPanels();
  updateWizardUI();

  // Delegación de eventos en carrito
  document.getElementById('cartItemsContainer')?.addEventListener('change', (e) => {
    const chk = e.target.closest('input[data-cart-toggle]');
    if (chk) toggleCartItem(chk.dataset.cartToggle);
  });

  document.getElementById('cartItemsContainer')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cart-action]');
    if (!btn) return;
    const { cartAction, id } = btn.dataset;
    if (cartAction === 'inc') updateCartQty(id, 1);
    if (cartAction === 'dec') updateCartQty(id, -1);
    if (cartAction === 'remove') removeFromCart(id);
  });

  document.getElementById('selectAllCart')?.addEventListener('change', (e) => {
    toggleSelectAll(e.currentTarget.checked);
  });

  document.getElementById('deleteSelectedBtn')?.addEventListener('click', deleteSelectedItems);
  document.getElementById('clearCartBtn')?.addEventListener('click', () => {
    clearCart();
    showToast('Carrito vaciado.');
  });

  // Navegación del Wizard
  document.getElementById('goToStep2Btn')?.addEventListener('click', () => goToCheckoutStep(2));
  document.getElementById('backToStep1Btn')?.addEventListener('click', () => goToCheckoutStep(1));
  document.getElementById('goToStep3Btn')?.addEventListener('click', () => goToCheckoutStep(3));
  document.getElementById('backToStep2Btn')?.addEventListener('click', () => goToCheckoutStep(2));
  document.getElementById('editStep2Btn')?.addEventListener('click', () => goToCheckoutStep(2));
  document.getElementById('confirmPayBtn')?.addEventListener('click', completeWizardOrder);

  document.getElementById('summaryPrimaryBtn')?.addEventListener('click', () => {
    if (currentCheckoutStep === 1) goToCheckoutStep(2);
    else if (currentCheckoutStep === 2) goToCheckoutStep(3);
    else if (currentCheckoutStep === 3) completeWizardOrder();
  });

  document.querySelectorAll('[data-step-node]').forEach((node) => {
    node.addEventListener('click', () => {
      const target = Number(node.dataset.stepNode || 1);
      if (currentCheckoutStep === 4) return;
      if (target <= currentCheckoutStep || target <= 3) {
        goToCheckoutStep(target);
      }
    });
  });

  // Envío y cupones
  document.querySelectorAll('input[name="shippingMethod"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      selectedShipping = e.currentTarget.value || 'standard';
      renderCart();
    });
  });

  document.getElementById('applyCouponBtn')?.addEventListener('click', () => {
    applyCoupon(document.getElementById('couponInput')?.value);
  });

  document.querySelectorAll('[data-quick-coupon]').forEach((chip) => {
    chip.addEventListener('click', () => applyCoupon(chip.dataset.quickCoupon));
  });

  document.getElementById('removeCouponBtn')?.addEventListener('click', removeCoupon);

  // Paso 4: imprimir factura
  document.getElementById('step4ConfirmationContent')?.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('button[data-step4-action]');
    if (!actionBtn) return;
    if (actionBtn.dataset.step4Action === 'print-invoice') {
      const html = document.getElementById('invoiceBodyContent')?.innerHTML || '';
      showInvoiceModal(html);
    }
  });

  // Métodos de pago y copiar
  document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener('change', updatePaymentPanels);
  });

  document.getElementById('cryptoCoinSelect')?.addEventListener('change', () => {
    const { total } = calculateTotals();
    updateCryptoDisplay(total);
  });

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetEl = document.getElementById(btn.dataset.copyTarget);
      if (targetEl) copyTextToClipboard(targetEl.textContent.trim());
    });
  });

  // Controles de mapa GPS y cambio de ciudad
  document.getElementById('useMyLocationBtn')?.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Tu navegador no soporta geolocalización GPS.');
      return;
    }
    showToast('Obteniendo tu ubicación GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        ensureDeliveryMap();
        setDeliveryCoordinates(pos.coords.latitude, pos.coords.longitude, {
          pan: true,
          reverseGeocode: true
        });
        showToast('Ubicación exacta marcada en el mapa.');
      },
      () => {
        showToast('No se pudo obtener el GPS. Marca el punto manualmente en el mapa.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });

  document.getElementById('billCity')?.addEventListener('change', (e) => {
    const key = e.currentTarget.value.trim().toLowerCase();
    const dept = BOLIVIA_DEPT_COORDS[key];
    if (dept && deliveryMap) {
      setDeliveryCoordinates(dept.lat, dept.lng, {
        pan: true,
        reverseGeocode: true,
        updateAddressField: false
      });
    }
  });
});
