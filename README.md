# BellaSkin — Landing Page & Tienda Web (Bootstrap 5 + HTML5 + CSS3 + JS)

Sitio web profesional para **BellaSkin**, diseñado con la paleta oficial de la marca (crema cálida `#FAF4EA`, terracota `#B05739`, espresso `#2E221B` y dorado ocre `#E0AC40`), enfoque en su producto estrella **Crema Dual Anti-Resequedad 2 en 1** (colágeno, aceite de coco y vitamina D para rostro y pómulos en un mismo envase recargable) y asistente interactivo **BellaBot**.

---

## 1. Tu Prompt Pulido y Listo para Reutilizar

Si deseas volver a generar variaciones o expandir el proyecto con cualquier IA, aquí tienes tu prompt optimizado y estructurado:

> **Prompt optimizado:**
> Actúa como un diseñador UI/UX senior y desarrollador front-end experto en sitios web con HTML5, CSS3, JavaScript y **Bootstrap 5**. Crea una landing page profesional, responsive y optimizada para SEO para mi emprendimiento de skincare llamado **BellaSkin**.
>
> **Identidad de marca y producto estrella:**
> - **Eslogan:** *"Una crema. Dos cuidados. Cero envases de más."*
> - **Producto estrella:** Crema facial anti-resequedad 2 en 1 con **colágeno, aceite de coco y vitamina D**, presentada en un **mismo envase recargable con dos fórmulas**: una ligera para todo el rostro (cara) y otra intensiva para los pómulos.
> - **Estética y paleta de colores:** Cálida, orgánica y limpia, inspirada en el cuidado botánico: fondo crema (`#FAF4EA`), acentos terracota (`#B05739`), tipografía editorial en espresso (`#2E221B`) e insignias en dorado ocre (`#E0AC40`) con las etiquetas *"Recargable"*, *"2 en 1"* y *"Hecha aquí"*.
>
> **Secciones obligatorias (Bootstrap 5 grid y componentes):**
> 1. **Header fijo:** Logo vectorial de BellaSkin, nombre de marca y menú (`Inicio`, `Productos`, `Sobre Nosotros`, `Contacto`, `Carrito` con contador dinámico).
> 2. **Sección de Inicio:** Carrusel/slider con fotografías de producto e ingredientes, título impactante, botones de acción (*Descubrir Productos* y *Pide tu muestra gratis por WhatsApp*) y nota de prueba de parche.
> 3. **Doble Fórmula e Ingredientes:** Explicación visual de la fórmula para cara vs. pómulos y los beneficios del colágeno, aceite de coco y vitamina D.
> 4. **Sección de Productos:** Catálogo filtrable de al menos 6 productos con fotos, etiquetas de ingredientes, precios, modal de detalles y botón `'Añadir al carrito'`.
> 5. **Sobre Nosotros:** Historia de la marca, tarjetas editables de **Misión** y **Visión**, e íconos de valores.
> 6. **Carrito de Compras y Facturación Final:** Carrito persistente en `localStorage` con controles de cantidad, cálculo de subtotal y envío, formulario de facturación final, selector interactivo de **formas de pago (QR dinámico, Transferencia Bancaria con copia rápida y Criptomonedas USDT/BTC/ETH con conversión en vivo)** y modal de **Factura Final imprimible**.
> 7. **Contacto y Footer:** Dirección física, teléfono/WhatsApp, correo, formulario validado, mapa embebido de Google Maps, enlaces a redes sociales y derechos de autor.
> 8. **Chatbot Flotante (BellaBot):** Widget interactivo con respuestas rápidas sobre la crema 2 en 1, ingredientes, recargas, pagos y botón directo para añadir al carrito.
>
> Incluye meta tags SEO y Open Graph, código limpio sin dependencias de compilación para probarlo abriendo `index.html`, y una guía paso a paso para editarlo y publicarlo en GitHub Pages o Netlify.

---

## 2. Estructura de Archivos del Proyecto

```text
BellaSkin/
├── index.html             # Estructura HTML5 + Bootstrap 5.3 + SEO + secciones obligatorias
├── css/
│   └── styles.css         # Paleta BellaSkin, tarjetas, slider, carrito, chatbot y estilos de impresión
├── js/
│   └── app.js             # Catálogo, carrito (localStorage), pagos QR/Banco/Cripto, factura y BellaBot
├── assets/
│   ├── favicon.svg        # Isotipo vectorial BellaSkin
│   └── images/            # Fotografías generadas para el carrusel, productos y sección Sobre Nosotros
└── README.md              # Guía de personalización, despliegue e integraciones con IA
```

---

## 3. Cómo Probarlo Localmente (Paso a Paso)

1. Abre la carpeta del proyecto `BellaSkin`.
2. Haz doble clic en **`index.html`** para abrirlo directamente en Chrome, Edge o Firefox (no requiere servidor ni Node.js; funciona incluso con `file://`).
3. Prueba añadir productos desde la sección **Productos**, cambia cantidades en el **Carrito**, prueba los tres métodos de pago (**QR**, **Transferencia**, **Criptomonedas**) y genera una **Factura Final**.
4. Haz clic en el botón inferior derecho **«¿Dudas? Chatea con BellaBot»** para probar el asistente virtual.

---

## 4. Cómo Editar tus Datos Reales en Minutos

1. **Precios, moneda, envío y cuentas de pago (`js/app.js`):**
   - Al inicio de `js/app.js` encontrarás el objeto `CONFIG`.
   - Cambia `currencySymbol: '$'` a `'Bs. '` si vendes en Bolivianos (o tu moneda local).
   - Actualiza `whatsappNumber`, `bank` (banco, titular, cuenta) y `crypto.wallets` (direcciones reales de USDT/BTC/ETH).
   - En el arreglo `PRODUCTS` dentro de `js/app.js` puedes cambiar nombres, precios, descripciones e imágenes.
2. **Dirección, teléfono, correo y mapa (`index.html`):**
   - Busca `Av. Principal #123` en `index.html` (sección **Contacto** y **Footer**) y pon tu dirección real.
   - Reemplaza `+591 700 00000` y `hola@bellaskin.com` por tus datos reales.
   - Para el mapa: entra a [Google Maps](https://maps.google.com), busca tu dirección, pulsa **Compartir → Insertar un mapa** y pega la URL del `src="..."` dentro del `<iframe>` en la sección `#contacto`.
3. **Código QR real (`index.html`):**
   - En el panel `#panelPayQR` de `index.html`, reemplaza el `<svg>` ilustrativo por `<img src="assets/images/tu-qr-bancario.png" alt="QR BellaSkin" width="140" />`.
4. **Misión y Visión (`index.html`):**
   - Edita directamente el texto dentro de `.mission-card` y `.vision-card` en la sección `#nosotros`.

---

## 5. Cómo Publicar Gratis en Internet (Deploy)

### Opción A: Netlify (la más rápida, en 1 minuto)
1. Entra a [https://app.netlify.com/drop](https://app.netlify.com/drop) e inicia sesión (puedes usar tu cuenta de GitHub o Google).
2. Arrastra toda la carpeta **`BellaSkin`** dentro del recuadro en tu navegador.
3. En segundos tendrás una URL pública con HTTPS lista para compartir en Instagram, TikTok y WhatsApp.

### Opción B: GitHub Pages
1. Crea un repositorio nuevo en GitHub (por ejemplo `bellaskin-web`).
2. Sube todo el contenido de la carpeta `BellaSkin` (asegurándote de que `index.html` esté en la raíz del repositorio).
3. Ve a **Settings → Pages → Build and deployment**.
4. En **Branch**, selecciona `main` y carpeta `/ (root)` y guarda.
5. En 1-2 minutos tu web estará publicada en `https://tu-usuario.github.io/bellaskin-web/`.

---

## 6. Integraciones con Inteligencia Artificial Recomendadas

1. **Conectar BellaBot a Gemini API (IA conversacional real):**
   - Actualmente `generateBotReply()` en `js/app.js` responde de forma instantánea y gratuita en el navegador sin exponer claves API.
   - Si deseas respuestas con IA generativa real, crea un pequeño endpoint en **Netlify Functions** o **Cloudflare Workers** que llame a la API de Google Gemini (`gemini-2.5-flash`) pasando la ficha técnica de BellaSkin como instrucción del sistema, y llama a ese endpoint con `fetch()` desde `js/app.js`.
2. **Generación de fotos y creatividades para redes:**
   - Puedes generar nuevas fotografías estacionales de tu crema 2 en 1 (Navidad, verano, día de la madre) manteniendo los tonos terracota y crema para actualizar el carrusel de `#inicio` y anuncios de Instagram.
3. **Formularios sin backend (opcional):**
   - Conecta el `<form id="contactForm">` a **Formspree** o **Netlify Forms** añadiendo el atributo `data-netlify="true"` para recibir los mensajes directamente en tu correo electrónico.
