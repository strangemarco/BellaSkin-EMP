/**
 * BellaSkin — Lógica de la página Productos (Catálogo en vivo + Modal Detalles + Exportar PDF/HTML/CSV)
 */

let activeCategory = 'all';
let productModalInstance = null;
let catalogExportModalInstance = null;

function renderProducts(category = 'all') {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const products = loadInventory();
  const filtered = category === 'all' ? products : products.filter((p) => p.category === category);

  grid.innerHTML = filtered
    .map((product, idx) => {
      const stock = Number(product.stock ?? 0);
      const outOfStock = stock <= 0;
      const stockBadge = outOfStock
        ? '<span class="stock-pill stock-pill--out">Agotado</span>'
        : stock <= 5
          ? `<span class="stock-pill stock-pill--low">¡Últimas ${stock}!</span>`
          : `<span class="stock-pill stock-pill--ok">Stock: ${stock}</span>`;

      return `
      <div class="col-md-6 col-lg-4 reveal-up reveal-delay-${(idx % 3) + 1}">
        <article class="product-card">
          <div class="product-img-wrap">
            <img src="${resolveAsset(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
            <span class="product-badge-top">${escapeHtml(product.badge)}</span>
          </div>
          <div class="p-4 d-flex flex-column flex-grow-1">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <div class="d-flex flex-wrap gap-1">
                ${(product.tags || [])
                  .map((tag) => `<span class="product-tag">${escapeHtml(tag)}</span>`)
                  .join('')}
              </div>
              ${stockBadge}
            </div>
            <h2 class="h5 fw-bold mb-2">${escapeHtml(product.name)}</h2>
            <p class="small text-cocoa mb-3 flex-grow-1">${escapeHtml(product.shortDesc)}</p>
            <div class="d-flex justify-content-between align-items-center pt-3 border-top gap-2">
              <span class="product-price mb-0">${formatMoney(product.price)}</span>
              <div class="d-flex gap-2">
                <button
                  type="button"
                  class="btn btn-sm btn-outline-terracotta px-3"
                  data-action="quick-view"
                  data-id="${product.id}"
                >
                  Detalles
                </button>
                <button
                  type="button"
                  class="btn btn-sm btn-terracotta px-3"
                  data-action="add-to-cart"
                  data-id="${product.id}"
                  ${outOfStock ? 'disabled' : ''}
                >
                  <i class="bi bi-bag-plus me-1"></i>${outOfStock ? 'Agotado' : 'Añadir al carrito'}
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    `;
    })
    .join('');

  if (typeof observeRevealElements === 'function') {
    observeRevealElements(grid);
  }
}

function openProductModal(productId) {
  const product = loadInventory().find((p) => p.id === productId);
  if (!product) return;

  document.getElementById('modalProdImg').src = resolveAsset(product.image);
  document.getElementById('modalProdImg').alt = product.name;
  document.getElementById('modalProdBadge').textContent = product.badge;
  document.getElementById('modalProdTitle').textContent = product.name;
  document.getElementById('modalProdDesc').textContent = product.shortDesc;
  document.getElementById('modalProdPrice').textContent = formatMoney(product.price);

  document.getElementById('modalProdBenefits').innerHTML = `
    <div class="fw-bold mb-1 text-dark">Beneficios destacados:</div>
    <ul class="ps-3 mb-0">
      ${(product.benefits || []).map((b) => `<li class="mb-1">${escapeHtml(b)}</li>`).join('')}
    </ul>
  `;

  const modalAddBtn = document.getElementById('modalAddToCartBtn');
  modalAddBtn.dataset.id = product.id;
  modalAddBtn.disabled = Number(product.stock ?? 0) <= 0;

  const modalEl = document.getElementById('productModal');
  if (!productModalInstance) productModalInstance = new bootstrap.Modal(modalEl);
  productModalInstance.show();
}

function getExportProducts() {
  const products = loadInventory();
  const scope = document.getElementById('exportScopeSelect')?.value || 'all';
  if (scope === 'active' && activeCategory !== 'all') {
    return products.filter((p) => p.category === activeCategory);
  }
  return products;
}

function buildCatalogHtmlBody(products, { includePrices, includeBenefits, imageMap = {} }) {
  const today = new Date().toLocaleDateString('es-ES', { dateStyle: 'long' });
  const logoSrc = imageMap['assets/favicon.svg'] || resolveAsset('assets/favicon.svg');

  const cardsHtml = products
    .map((p) => {
      const imgSrc = imageMap[p.image] || resolveAsset(p.image);
      const tagsHtml = (p.tags || [])
        .map((t) => `<span class="product-tag">${escapeHtml(t)}</span>`)
        .join('');
      const benefitsHtml = includeBenefits
        ? `<ul class="ps-3 mb-0 mt-2 small text-cocoa">
            ${(p.benefits || []).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>`
        : '';

      return `
        <article class="catalog-export-card">
          <img src="${imgSrc}" alt="${escapeHtml(p.name)}" class="catalog-export-img" />
          <div class="flex-grow-1 min-w-0">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <span class="badge rounded-pill text-bg-warning text-dark">${escapeHtml(p.badge)}</span>
              ${includePrices ? `<span class="fw-bold text-terracotta fs-6">${formatMoney(p.price)}</span>` : ''}
            </div>
            <h4 class="h6 fw-bold mb-1 font-serif">${escapeHtml(p.name)}</h4>
            <p class="small text-cocoa mb-2">${escapeHtml(p.shortDesc)}</p>
            <div class="d-flex flex-wrap gap-1">${tagsHtml}</div>
            ${benefitsHtml}
          </div>
        </article>
      `;
    })
    .join('');

  return `
    <div class="catalog-sheet-header">
      <div class="d-flex align-items-center gap-3">
        <img src="${logoSrc}" alt="BellaSkin" width="44" height="44" />
        <div>
          <div class="fs-4 fw-bold font-serif">Bella<span class="text-terracotta">Skin</span> · Catálogo Oficial</div>
          <div class="small text-cocoa">Una crema. Dos cuidados. Cero envases de más.</div>
        </div>
      </div>
      <div class="text-sm-end small text-cocoa">
        <div><strong>WhatsApp:</strong> +${CONFIG.whatsappNumber}</div>
        <div><strong>Correo:</strong> ${CONFIG.email}</div>
        <div>Actualizado: ${escapeHtml(today)}</div>
      </div>
    </div>

    <div class="catalog-export-grid">${cardsHtml}</div>

    <div class="mt-3 pt-2 border-top d-flex flex-wrap justify-content-between gap-2 small text-cocoa">
      <span><i class="bi bi-shield-check text-terracotta me-1"></i>Haz una prueba de parche antes de usar.</span>
      <span>Pagos aceptados: QR · Transferencia Bancaria · Criptomonedas</span>
    </div>
  `;
}

function renderCatalogPreview() {
  const area = document.getElementById('catalogPrintArea');
  if (!area) return;
  const products = getExportProducts();
  const includePrices = document.getElementById('exportIncludePrices')?.checked ?? true;
  const includeBenefits = document.getElementById('exportIncludeBenefits')?.checked ?? true;
  area.innerHTML = buildCatalogHtmlBody(products, { includePrices, includeBenefits });
}

function openCatalogExportModal() {
  renderCatalogPreview();
  const modalEl = document.getElementById('catalogExportModal');
  if (!modalEl) return;
  if (!catalogExportModalInstance) catalogExportModalInstance = new bootstrap.Modal(modalEl);
  catalogExportModalInstance.show();
}

function exportCatalogPdf() {
  const products = getExportProducts();
  const includePrices = document.getElementById('exportIncludePrices')?.checked ?? true;
  const includeBenefits = document.getElementById('exportIncludeBenefits')?.checked ?? true;
  const html = buildCatalogHtmlBody(products, { includePrices, includeBenefits });
  printHtmlDocument(html);
}

async function toBase64DataUrl(assetPath) {
  try {
    const response = await fetch(resolveAsset(assetPath));
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function triggerFileDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportCatalogHtml() {
  const products = getExportProducts();
  const includePrices = document.getElementById('exportIncludePrices')?.checked ?? true;
  const includeBenefits = document.getElementById('exportIncludeBenefits')?.checked ?? true;

  const paths = ['assets/favicon.svg', ...products.map((p) => p.image)];
  const imageMap = {};
  let embeddedCount = 0;

  await Promise.all(
    paths.map(async (path) => {
      const dataUrl = await toBase64DataUrl(path);
      if (dataUrl) {
        imageMap[path] = dataUrl;
        embeddedCount += 1;
      }
    })
  );

  const innerHtml = buildCatalogHtmlBody(products, { includePrices, includeBenefits, imageMap });
  const standaloneDoc = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Catálogo Oficial BellaSkin</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
  <style>
    body { background: #FAF4EA; color: #2E221B; font-family: system-ui, -apple-system, sans-serif; padding: 24px; }
    .catalog-wrap { max-width: 1020px; margin: 0 auto; background: #FFFFFF; border: 1px solid #EADFD2; border-radius: 18px; padding: 28px; }
    .font-serif { font-family: Georgia, serif; }
    .text-terracotta { color: #B05739; }
    .text-cocoa { color: #665449; }
    .catalog-sheet-header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; padding-bottom: 1rem; margin-bottom: 1.25rem; border-bottom: 2px solid #EADFD2; }
    .catalog-export-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
    .catalog-export-card { display: flex; gap: 0.9rem; padding: 0.9rem; background: #FDF9F3; border: 1px solid #EADFD2; border-radius: 14px; break-inside: avoid; }
    .catalog-export-img { width: 118px; height: 118px; border-radius: 10px; object-fit: cover; border: 1px solid #EADFD2; flex-shrink: 0; }
    .product-tag { font-size: 0.72rem; font-weight: 600; background: #FAF4EA; color: #665449; border: 1px solid #EADFD2; border-radius: 999px; padding: 0.15rem 0.55rem; }
    @media (max-width: 767px) { .catalog-export-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body><div class="catalog-wrap">${innerHtml}</div></body>
</html>`;

  triggerFileDownload(standaloneDoc, 'Catalogo-BellaSkin.html', 'text/html;charset=utf-8');
  if (embeddedCount === 0) {
    showToast('Catálogo HTML descargado. Para fotos embebidas en modo local usa "Guardar PDF".');
  } else {
    showToast('Catálogo visual HTML con fotos embebidas descargado.');
  }
}

function exportCatalogCsv() {
  const products = getExportProducts();
  const includePrices = document.getElementById('exportIncludePrices')?.checked ?? true;
  const includeBenefits = document.getElementById('exportIncludeBenefits')?.checked ?? true;
  const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const headers = ['Producto', 'Categoría', 'Etiqueta'];
  if (includePrices) headers.push(`Precio (${CONFIG.currencySymbol})`);
  headers.push('Ingredientes / Tags', 'Descripción');
  if (includeBenefits) headers.push('Beneficios');
  headers.push('Stock', 'Ruta de Imagen');

  const rows = products.map((p) => {
    const row = [p.name, p.category, p.badge];
    if (includePrices) row.push(Number(p.price).toFixed(2));
    row.push((p.tags || []).join(' | '), p.shortDesc);
    if (includeBenefits) row.push((p.benefits || []).join(' • '));
    row.push(p.stock ?? 0, p.image);
    return row.map(csvCell).join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n');
  triggerFileDownload(csvContent, 'Catalogo-BellaSkin.csv', 'text/csv;charset=utf-8;');
  showToast('Catálogo en Excel (.csv) descargado.');
}

document.addEventListener('DOMContentLoaded', () => {
  renderProducts(activeCategory);

  document.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category || 'all';
      renderProducts(activeCategory);
    });
  });

  document.getElementById('productsGrid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'add-to-cart') addToCart(id);
    if (action === 'quick-view') openProductModal(id);
  });

  document.getElementById('modalAddToCartBtn')?.addEventListener('click', (e) => {
    const id = e.currentTarget.dataset.id;
    if (id) {
      addToCart(id);
      productModalInstance?.hide();
    }
  });

  document.getElementById('openCatalogExportBtn')?.addEventListener('click', openCatalogExportModal);
  document.getElementById('exportScopeSelect')?.addEventListener('change', renderCatalogPreview);
  document.getElementById('exportIncludePrices')?.addEventListener('change', renderCatalogPreview);
  document.getElementById('exportIncludeBenefits')?.addEventListener('change', renderCatalogPreview);
  document.getElementById('exportPdfBtn')?.addEventListener('click', exportCatalogPdf);
  document.getElementById('exportHtmlBtn')?.addEventListener('click', exportCatalogHtml);
  document.getElementById('exportCsvBtn')?.addEventListener('click', exportCatalogCsv);
});
