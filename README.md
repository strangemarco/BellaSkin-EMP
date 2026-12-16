# BellaSkin — Tienda Web Modularizada (Bootstrap 5 + HTML5 + CSS3 + JS)

Sitio web multipágina y modular para **BellaSkin**, diseñado con la paleta oficial de la marca (crema cálida `#FAF4EA`, terracota `#B05739`, espresso `#2E221B` y dorado ocre `#E0AC40`), tema conmutable **Claro / Navidad** (con nieve animada y cupón `NAVIDAD15`), asistente virtual **BellaBot**, checkout por pasos estilo AliExpress con mapa interactivo y portal independiente de administración.

---

## 1. Arquitectura Estandarizada por Carpetas

Cada interfaz tiene su propia carpeta (`index.html` + CSS + JS) y comparte un núcleo común en `shared/`:

```text
BellaSkin/
├── index.html                      # Entrada principal pública (Inicio)
├── README.md                       # Documentación del proyecto
├── assets/
│   ├── favicon.svg                 # Isotipo vectorial BellaSkin
│   └── images/                     # Fotografías de estudio (hero, productos y nosotros)
├── shared/
│   ├── css/
│   │   └── base.css                # Tokens, temas Claro/Navidad, navbar, perfil, footer, chatbot y @media print
│   └── js/
│       ├── core.js                 # CONFIG, catálogo base, localStorage CRUD, facturas e impresión PDF
│       └── layout.js               # Shell compartido (navbar, modales Auth/Perfil/Factura, BellaBot y tema)
└── pages/
    ├── inicio/
    │   ├── inicio.css              # Hero, carrusel, scrollytelling Apple-style (tarro 2 en 1) e ingredientes
    │   └── inicio.js               # Animación sticky 60fps del tarro abriéndose al hacer scroll
    ├── productos/
    │   ├── index.html              # Catálogo interactivo + vista rápida + modal de exportación
    │   ├── productos.css           # Tarjetas de producto, píldoras de stock y preview del lookbook
    │   └── productos.js            # Filtros, stock en vivo y exportación PDF / HTML / CSV
    ├── nosotros/
    │   ├── index.html              # Historia, Misión, Visión y valores
    │   └── nosotros.css            # Tarjetas editoriales de Misión y Visión
    ├── contacto/
    │   ├── index.html              # Dirección física, teléfono, correo, mapa embebido y formulario
    │   ├── contacto.css            # Estilos del mapa y tarjeta de contacto
    │   └── contacto.js             # Validación de formulario y mensaje de confirmación
    ├── carrito/
    │   ├── index.html              # Wizard de compra por pasos (Carrito → Envío y Mapa → Pago → Factura)
    │   ├── carrito.css             # Stepper, resumen sticky, mapa Leaflet y tarjetas de pago
    │   └── carrito.js              # Cupones, login obligatorio al comprar, Leaflet sin lat/lng visible y QR/Banco/Cripto
    ├── mis-pedidos/
    │   ├── index.html              # Interfaz dedicada "Mis pedidos" (protegida por sesión de usuario)
    │   ├── mis-pedidos.css         # Filtros por estado y tarjetas de historial
    │   └── mis-pedidos.js          # Seguimiento 4 pasos, delivery asignado, factura PDF y reordenar
    └── admin/
        ├── index.html              # Portal independiente de Administrador (solo muestra interfaz Admin)
        ├── admin.css               # Gate de login Admin, sidebar, KPIs y panel de despacho
        └── admin.js                # Gestión de Pedidos + Deliverys, Inventario en vivo y Personal
```

---

## 2. Cómo Probarlo Localmente

1. Abre la carpeta `BellaSkin`.
2. Haz doble clic en **`index.html`** para abrir la tienda directamente en tu navegador (funciona sin compilación e incluso sobre `file://`, o mediante Live Server).
3. Navega entre interfaces desde el menú superior:
   - **Inicio** (`index.html`)
   - **Productos** (`pages/productos/index.html`) — incluye **Exportar Catálogo Visual** en PDF, HTML o CSV.
   - **Sobre Nosotros** (`pages/nosotros/index.html`)
   - **Contacto** (`pages/contacto/index.html`)
   - **Carrito** (`pages/carrito/index.html`) — Wizard en 4 pasos con mapa interactivo Leaflet y métodos QR / Banco / Cripto.
   - **Mis pedidos** (`pages/mis-pedidos/index.html`) — accesible desde el avatar del perfil en la esquina derecha cuando inicias sesión.
4. **Portal de Administrador (`pages/admin/index.html`)**:
   - Puedes acceder desde el modal de Iniciar Sesión (`Entrar como Admin (Demo)` o con `admin@bellaskin.com`) o abriendo directamente `pages/admin/index.html`.
   - Gestiona **Pedidos y asignación de Deliverys**, **Inventario** (sincronizado en vivo con la tienda) y **Personal**.

---

## 3. Cómo Personalizar tus Datos

1. **Precios, cupones, cuentas bancarias y billeteras cripto (`shared/js/core.js`):**
   - Edita `CONFIG` al inicio de `shared/js/core.js` (`currencySymbol`, `whatsappNumber`, `bank`, `crypto.wallets`, `coupons`).
   - Edita `DEFAULT_PRODUCTS` y `DEFAULT_STAFF` en ese mismo archivo.
2. **Misión y Visión:** Edita el contenido dentro de [pages/nosotros/index.html](pages/nosotros/index.html).
3. **Dirección, mapa embebido y teléfono:** Edita [pages/contacto/index.html](pages/contacto/index.html) y el bloque del footer en [shared/js/layout.js](shared/js/layout.js).

---

## 4. Publicación (GitHub Pages / Netlify)

- **Netlify:** Arrastra la carpeta raíz `BellaSkin` a Netlify Drop; `index.html` funciona automáticamente como entrada y todas las rutas relativas en `pages/*/` resuelven sin configuración extra.
- **GitHub Pages:** Publica desde la rama `main` en `/ (root)`.
