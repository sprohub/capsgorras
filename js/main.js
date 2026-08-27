/* ============================================================
   NÉCTAR G — main.js
   Catálogo dinámico + interacciones de la tienda
   ============================================================ */

const WHATSAPP_NUMERO = "573225097004"; // +57 322 5097004, sin signos

/* --------------------------------------------------------------
   1. CATÁLOGO — puente entre /products/plugins/ y /products/images/
   -------------------------------------------------------------- */
window.NectarCatalog = (function () {
  const productos = [];
  return {
    registrar(producto) {
      productos.push(producto);
    },
    listar() {
      return productos;
    }
  };
})();

/* Carga cada plugin .js listado en manifest.js como una etiqueta
   <script>, en orden, y solo cuando todos están cargados renderiza
   la tienda. Así, agregar una gorra nueva es: subir imagen + crear
   plugin + añadir su nombre al manifest. */
function cargarPlugins(listaArchivos) {
  return new Promise((resolve) => {
    let cargados = 0;
    if (listaArchivos.length === 0) resolve();
    listaArchivos.forEach((archivo) => {
      const s = document.createElement("script");
      s.src = `products/plugins/${archivo}`;
      s.onload = s.onerror = () => {
        cargados++;
        if (cargados === listaArchivos.length) resolve();
      };
      document.body.appendChild(s);
    });
  });
}

const formatearCOP = (valor) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(valor);

function mensajeWhatsApp(nombreProducto, talla) {
  const base = "Quiero hacer una compra";
  let texto = nombreProducto ? `${base} — ${nombreProducto}` : base;
  if (talla) texto += ` (talla ${talla})`;
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
}

/* Arma el link de WhatsApp para un pedido con datos del cliente.
   "items" es un array de strings (nombres de gorra, con talla si aplica). */
function mensajeWhatsAppPedido(items, datos) {
  const detalle = items.length > 1 ? `pedido: ${items.join(", ")}` : items[0];
  let texto = `Quiero hacer una compra — ${detalle}\n`;
  texto += `Nombre: ${datos.nombre}\nCiudad: ${datos.ciudad}\nDirección: ${datos.direccion}`;
  if (localStorage.getItem("nectar_descuento_activo") === "1") {
    texto += `\nCódigo de descuento: BIENVENIDA10`;
  }
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
}

/* --------------------------------------------------------------
   1c. TOAST — notificación breve con el estilo de la marca
   -------------------------------------------------------------- */
let toastTimeout;
function mostrarToast(texto) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = texto;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 3200);
}

/* --------------------------------------------------------------
   1b. FAVORITOS — guardados en el navegador (localStorage)
   -------------------------------------------------------------- */
const FAVORITOS_KEY = "nectar_favoritos";

function leerFavoritos() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITOS_KEY)) || [];
  } catch {
    return [];
  }
}

function guardarFavoritos(lista) {
  localStorage.setItem(FAVORITOS_KEY, JSON.stringify(lista));
  actualizarContadorFavoritos();
}

function esFavorito(id) {
  return leerFavoritos().includes(id);
}

function alternarFavorito(id) {
  const favoritos = leerFavoritos();
  const indice = favoritos.indexOf(id);
  if (indice === -1) favoritos.push(id);
  else favoritos.splice(indice, 1);
  guardarFavoritos(favoritos);
  return favoritos.includes(id);
}

function actualizarContadorFavoritos() {
  const contador = document.getElementById("favoritos-contador");
  if (contador) contador.textContent = `(${leerFavoritos().length})`;
}

/* --------------------------------------------------------------
   2. RENDER DE LA TIENDA
   -------------------------------------------------------------- */
const GORRAS_POR_PAGINA = 6;
let paginaActual = 1;
let ultimaListaRenderizada = [];

// Devuelve las imágenes de una gorra: usa "imagenes" (array) si existe,
// si no, cae de vuelta al campo "imagen" (una sola foto).
function imagenesDe(p) {
  if (Array.isArray(p.imagenes) && p.imagenes.length) return p.imagenes;
  return p.imagen ? [p.imagen] : [];
}

function renderCatalogo(listaFiltrada, resetPagina = true) {
  const grid = document.getElementById("catalogo-grid");
  const btnVerMas = document.getElementById("btn-ver-mas");
  const productos = listaFiltrada || NectarCatalog.listar();

  if (resetPagina) paginaActual = 1;
  ultimaListaRenderizada = productos;

  if (NectarCatalog.listar().length === 0) {
    grid.innerHTML = `<p class="catalogo-vacio">Aún no hay gorras publicadas.</p>`;
    btnVerMas.hidden = true;
    return;
  }

  if (productos.length === 0) {
    grid.innerHTML = `<p class="catalogo-vacio">No encontramos ninguna gorra con esa búsqueda.</p>`;
    btnVerMas.hidden = true;
    return;
  }

  const visibles = productos.slice(0, paginaActual * GORRAS_POR_PAGINA);

  grid.innerHTML = "";

  visibles.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "gorra-card reveal";
    card.style.transitionDelay = `${(i % GORRAS_POR_PAGINA) * 70}ms`;

    // Interfaz propia de cada gorra: color de acento opcional (campo "acento" en el plugin)
    if (p.acento) card.style.setProperty("--color-acento-gorra", p.acento);

    const tags = Array.isArray(p.tags) && p.tags.length
      ? `<div class="gorra-tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>`
      : "";

    // Etiqueta personalizada (ej: "Nuevo", "Edición limitada"). Se ignora si la gorra está agotada.
    const badge = p.agotado
      ? '<span class="badge-agotado">Agotado</span>'
      : p.etiqueta
      ? `<span class="badge-etiqueta">${p.etiqueta}</span>`
      : "";

    // "Quedan pocas" — se muestra si el campo "stock" es un número bajo (1 a 5)
    const quedanPocas = !p.agotado && typeof p.stock === "number" && p.stock > 0 && p.stock <= 5
      ? `<span class="badge-pocas">¡Quedan ${p.stock}!</span>`
      : "";

    // Selector de talla — solo aparece si el plugin define "tallas": ["S","M","L"]
    const tallas = !p.agotado && Array.isArray(p.tallas) && p.tallas.length > 1
      ? `<div class="gorra-tallas" data-tallas>${p.tallas
          .map((t, i) => `<button type="button" class="${i === 0 ? "activa" : ""}" data-talla="${t}">${t}</button>`)
          .join("")}</div>`
      : "";

    const fotos = imagenesDe(p);
    const favoritoActivo = esFavorito(p.id) ? "activo" : "";

    card.innerHTML = `
      <div class="gorra-media" data-producto-id="${p.id}">
        <img src="products/images/${fotos[0]}" alt="${p.nombre}" loading="lazy" decoding="async" />
        ${badge}
        <button type="button" class="gorra-media-favorito ${favoritoActivo}" aria-label="Agregar a favoritos" aria-pressed="${favoritoActivo ? "true" : "false"}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7.5-4.7-10-9.3C0.3 8.1 2 4.5 5.6 4c2-.3 3.8.7 4.9 2.3C11.6 4.7 13.4 3.7 15.4 4c3.6.5 5.3 4.1 3.6 7.7C21.5 16.3 12 21 12 21z"/></svg>
        </button>
        <button type="button" class="gorra-media-compartir" data-compartir aria-label="Compartir esta gorra">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>
        </button>
        <span class="gorra-media-lupa" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3" stroke-linecap="round"/></svg>
        </span>
      </div>
      <div class="gorra-body">
        <h3 class="gorra-nombre">${p.nombre}</h3>
        <p class="gorra-info">${p.info}</p>
        ${tags}
        ${tallas}
        <div class="gorra-footer">
          <div>
            <span class="gorra-precio">${formatearCOP(p.precio)}</span>
            ${quedanPocas}
          </div>
          ${
            p.agotado
              ? `<button class="btn btn-disabled" disabled>Agotado</button>`
              : `<button type="button" class="btn btn-primary" data-btn-comprar data-talla="${(p.tallas && p.tallas[0]) || ""}">
                   Comprar
                   <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                 </button>`
          }
        </div>
        ${p.agotado ? "" : `<div class="gorra-carrito-control" data-carrito-control="${p.id}"></div>`}
      </div>
    `;

    card.querySelector(".gorra-media img").addEventListener("click", () => abrirLightbox(p));
    card.querySelector(".gorra-media-lupa").addEventListener("click", () => abrirLightbox(p));

    const btnFavorito = card.querySelector(".gorra-media-favorito");
    btnFavorito.addEventListener("click", (e) => {
      e.stopPropagation();
      const activo = alternarFavorito(p.id);
      btnFavorito.classList.toggle("activo", activo);
      btnFavorito.setAttribute("aria-pressed", String(activo));
      // Si el filtro "solo favoritos" está activo y se quita el corazón, se vuelve a filtrar
      if (soloFavoritos && !activo) aplicarFiltros();
    });

    // Selector de talla — actualiza la talla que se enviará al formulario de pedido
    const wrapTallas = card.querySelector("[data-tallas]");
    const btnComprar = card.querySelector("[data-btn-comprar]");
    if (wrapTallas) {
      wrapTallas.addEventListener("click", (e) => {
        const boton = e.target.closest("button[data-talla]");
        if (!boton) return;
        wrapTallas.querySelectorAll("button").forEach((b) => b.classList.remove("activa"));
        boton.classList.add("activa");
        if (btnComprar) btnComprar.dataset.talla = boton.dataset.talla;
      });
    }

    if (btnComprar) {
      btnComprar.addEventListener("click", () => {
        const talla = btnComprar.dataset.talla;
        const item = talla ? `${p.nombre} (talla ${talla})` : p.nombre;
        abrirModalPedido([item]);
      });
    }

    const btnCompartir = card.querySelector("[data-compartir]");
    if (btnCompartir) {
      btnCompartir.addEventListener("click", (e) => {
        e.stopPropagation();
        compartirProducto(p);
      });
    }

    const btnCombo = card.querySelector("[data-carrito-control]");
    if (btnCombo) pintarControlCarrito(btnCombo, p);

    grid.appendChild(card);
  });

  btnVerMas.hidden = visibles.length >= productos.length;

  observarReveal();
}

function iniciarVerMas() {
  const btn = document.getElementById("btn-ver-mas");
  btn.addEventListener("click", () => {
    paginaActual++;
    renderCatalogo(ultimaListaRenderizada, false);
  });
}

/* --------------------------------------------------------------
   2b. FILTRO POR CATEGORÍA (chips) + BUSCADOR + ORDEN + FAVORITOS
   -------------------------------------------------------------- */
let categoriaActiva = "todas";
let ordenActivo = "relevancia";
let soloFavoritos = false;

function ordenarProductos(lista, criterio) {
  const copia = lista.slice();
  if (criterio === "precio-asc") return copia.sort((a, b) => a.precio - b.precio);
  if (criterio === "precio-desc") return copia.sort((a, b) => b.precio - a.precio);
  if (criterio === "nuevas") {
    // Usa el campo opcional "fecha" (YYYY-MM-DD) si existe; si no, respeta
    // el orden de registro y muestra primero la última gorra agregada.
    return copia.sort((a, b) => {
      if (a.fecha && b.fecha) return new Date(b.fecha) - new Date(a.fecha);
      if (a.fecha) return -1;
      if (b.fecha) return 1;
      return copia.indexOf(a) - copia.indexOf(b);
    }).reverse();
  }
  return copia; // "relevancia" = orden original del catálogo
}

function aplicarFiltros() {
  const input = document.getElementById("buscador-gorras");
  const consulta = input ? quitarAcentos(input.value.trim()) : "";

  let resultado = NectarCatalog.listar();

  if (categoriaActiva !== "todas") {
    resultado = resultado.filter(
      (p) => p.categoria && quitarAcentos(p.categoria) === categoriaActiva
    );
  }

  if (soloFavoritos) {
    const favoritos = leerFavoritos();
    resultado = resultado.filter((p) => favoritos.includes(p.id));
  }

  if (consulta) {
    resultado = resultado.filter((p) => {
      const campos = [p.nombre, p.info, ...(Array.isArray(p.tags) ? p.tags : [])];
      return campos.some((campo) => campo && quitarAcentos(campo).includes(consulta));
    });
  }

  resultado = ordenarProductos(resultado, ordenActivo);

  renderCatalogo(resultado);
}

function iniciarOrden() {
  const wrap = document.getElementById("orden-wrap");
  const boton = document.getElementById("orden-boton");
  const etiquetaActual = document.getElementById("orden-actual");
  const lista = document.getElementById("orden-lista");
  if (!wrap || !boton || !lista) return;

  const abrir = () => {
    lista.hidden = false;
    boton.setAttribute("aria-expanded", "true");
  };
  const cerrar = () => {
    lista.hidden = true;
    boton.setAttribute("aria-expanded", "false");
  };

  boton.addEventListener("click", () => {
    lista.hidden ? abrir() : cerrar();
  });

  lista.querySelectorAll("li").forEach((opcion) => {
    opcion.addEventListener("click", () => {
      lista.querySelectorAll("li").forEach((li) => li.classList.remove("activa"));
      opcion.classList.add("activa");
      etiquetaActual.textContent = opcion.textContent;
      ordenActivo = opcion.dataset.valor;
      cerrar();
      aplicarFiltros();
    });
  });

  // Cerrar al tocar afuera o con Escape
  document.addEventListener("click", (e) => {
    if (!wrap.contains(e.target)) cerrar();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrar();
  });
}

function iniciarFavoritosToggle() {
  const btn = document.getElementById("btn-favoritos");
  if (!btn) return;
  actualizarContadorFavoritos();
  btn.addEventListener("click", () => {
    soloFavoritos = !soloFavoritos;
    btn.setAttribute("aria-pressed", String(soloFavoritos));
    aplicarFiltros();
  });
}

/*
 --------------------------------------------------------------
   2d. DESTACADOS / MÁS VENDIDAS — franja arriba del catálogo
   -------------------------------------------------------------- */
function renderDestacados() {
  const wrap = document.getElementById("destacados-wrap");
  const grid = document.getElementById("destacados-grid");
  const destacados = NectarCatalog.listar().filter((p) => p.destacado && !p.agotado);

  if (!destacados.length) {
    wrap.hidden = true;
    return;
  }

  grid.innerHTML = destacados
    .map((p) => {
      const foto = imagenesDe(p)[0];
      return `
        <div class="destacado-mini" data-producto-id="${p.id}">
          <img src="products/images/${foto}" alt="${p.nombre}" loading="lazy" decoding="async" />
          <div class="destacado-mini-body">
            <p>${p.nombre}</p>
            <span>${formatearCOP(p.precio)}</span>
          </div>
        </div>`;
    })
    .join("");

  grid.querySelectorAll(".destacado-mini").forEach((el) => {
    el.addEventListener("click", () => {
      const producto = destacados.find((p) => p.id === el.dataset.productoId);
      if (producto) abrirLightbox(producto);
    });
  });

  wrap.hidden = false;
}

function iniciarCategorias() {
  const chips = document.querySelectorAll(".chip-categoria");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("activo"));
      chip.classList.add("activo");
      categoriaActiva = chip.dataset.categoria;
      aplicarFiltros();
    });
  });
}

/* --------------------------------------------------------------
   2c. LIGHTBOX / ZOOM DE FOTOS
   -------------------------------------------------------------- */
let lightboxFotos = [];
let lightboxIndice = 0;

function pintarLightbox() {
  const img = document.getElementById("lightbox-img");
  const miniaturas = document.getElementById("lightbox-miniaturas");
  const prev = document.getElementById("lightbox-prev");
  const next = document.getElementById("lightbox-next");

  img.classList.remove("zoom");
  img.src = `products/images/${lightboxFotos[lightboxIndice]}`;

  const variasFotos = lightboxFotos.length > 1;
  prev.hidden = !variasFotos;
  next.hidden = !variasFotos;

  miniaturas.innerHTML = variasFotos
    ? lightboxFotos
        .map(
          (foto, i) =>
            `<img src="products/images/${foto}" data-indice="${i}" class="${i === lightboxIndice ? "activa" : ""}" alt="Foto ${i + 1}" />`
        )
        .join("")
    : "";
}

function abrirLightbox(producto) {
  lightboxFotos = imagenesDe(producto);
  lightboxIndice = 0;
  if (!lightboxFotos.length) return;

  const lightbox = document.getElementById("lightbox-gorra");
  document.getElementById("lightbox-img").alt = producto.nombre;
  pintarLightbox();
  lightbox.classList.add("abierto");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function cerrarLightbox() {
  const lightbox = document.getElementById("lightbox-gorra");
  lightbox.classList.remove("abierto");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function iniciarLightbox() {
  const lightbox = document.getElementById("lightbox-gorra");
  const img = document.getElementById("lightbox-img");

  document.getElementById("lightbox-cerrar").addEventListener("click", cerrarLightbox);
  document.getElementById("lightbox-fondo").addEventListener("click", cerrarLightbox);

  document.getElementById("lightbox-prev").addEventListener("click", () => {
    lightboxIndice = (lightboxIndice - 1 + lightboxFotos.length) % lightboxFotos.length;
    pintarLightbox();
  });
  document.getElementById("lightbox-next").addEventListener("click", () => {
    lightboxIndice = (lightboxIndice + 1) % lightboxFotos.length;
    pintarLightbox();
  });

  // Tocar la imagen = alternar acercamiento (zoom)
  img.addEventListener("click", () => img.classList.toggle("zoom"));

  document.getElementById("lightbox-miniaturas").addEventListener("click", (e) => {
    const miniatura = e.target.closest("img[data-indice]");
    if (!miniatura) return;
    lightboxIndice = Number(miniatura.dataset.indice);
    pintarLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("abierto")) return;
    if (e.key === "Escape") cerrarLightbox();
    if (e.key === "ArrowLeft") document.getElementById("lightbox-prev").click();
    if (e.key === "ArrowRight") document.getElementById("lightbox-next").click();
  });
}

/* --------------------------------------------------------------
   2b. BUSCADOR — filtra por nombre, info y tags de cada gorra
   -------------------------------------------------------------- */
function quitarAcentos(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function iniciarBuscador() {
  const input = document.getElementById("buscador-gorras");
  if (!input) return;

  input.addEventListener("input", aplicarFiltros);
}

/* --------------------------------------------------------------
   2e. CARRITO — agrega gorras (con cantidad), ver contenido y pedir
   -------------------------------------------------------------- */
let carrito = {}; // { id: cantidad }

function cantidadEnCarrito(id) {
  return carrito[id] || 0;
}

function totalItemsCarrito() {
  return Object.values(carrito).reduce((suma, n) => suma + n, 0);
}

function agregarAlCarrito(id) {
  carrito[id] = (carrito[id] || 0) + 1;
  actualizarCarritoUI();
}

function quitarUnidadCarrito(id) {
  if (!carrito[id]) return;
  carrito[id]--;
  if (carrito[id] <= 0) delete carrito[id];
  actualizarCarritoUI();
}

function vaciarCarrito() {
  carrito = {};
  actualizarCarritoUI();
}

function itemsCarrito() {
  const catalogo = NectarCatalog.listar();
  return Object.entries(carrito)
    .map(([id, cantidad]) => {
      const producto = catalogo.find((p) => p.id === id);
      return producto ? { producto, cantidad } : null;
    })
    .filter(Boolean);
}

// Dibuja el control de "Agregar al carrito" / stepper (-, cantidad, +) en una tarjeta
function pintarControlCarrito(el, p) {
  const cantidad = cantidadEnCarrito(p.id);
  if (cantidad === 0) {
    el.innerHTML = `<button type="button" class="btn-agregar-carrito" data-agregar>+ Agregar al carrito</button>`;
    el.querySelector("[data-agregar]").addEventListener("click", () => {
      agregarAlCarrito(p.id);
      pintarControlCarrito(el, p);
    });
  } else {
    el.innerHTML = `
      <div class="stepper-carrito">
        <button type="button" data-restar aria-label="Quitar una unidad">−</button>
        <span>${cantidad} en el carrito</span>
        <button type="button" data-sumar aria-label="Agregar una unidad">+</button>
      </div>`;
    el.querySelector("[data-restar]").addEventListener("click", () => {
      quitarUnidadCarrito(p.id);
      pintarControlCarrito(el, p);
    });
    el.querySelector("[data-sumar]").addEventListener("click", () => {
      agregarAlCarrito(p.id);
      pintarControlCarrito(el, p);
    });
  }
}

function actualizarCarritoUI() {
  const contador = document.getElementById("carrito-contador");
  const n = totalItemsCarrito();
  if (contador) {
    contador.textContent = n;
    contador.hidden = n === 0;
  }
  pintarCarrito();
}

function pintarCarrito() {
  const lista = document.getElementById("carrito-lista");
  const totalTexto = document.getElementById("carrito-total");
  const btnPedir = document.getElementById("carrito-pedir");
  if (!lista) return;

  const items = itemsCarrito();

  if (items.length === 0) {
    lista.innerHTML = `<p class="carrito-vacio">Tu carrito está vacío. Agrega alguna gorra desde el catálogo.</p>`;
    totalTexto.textContent = "";
    btnPedir.disabled = true;
    return;
  }

  let total = 0;
  lista.innerHTML = items
    .map(({ producto, cantidad }) => {
      const subtotal = producto.precio * cantidad;
      total += subtotal;
      return `
        <div class="carrito-item" data-item="${producto.id}">
          <img src="products/images/${imagenesDe(producto)[0]}" alt="${producto.nombre}" />
          <div class="carrito-item-info">
            <p>${producto.nombre}</p>
            <span>${formatearCOP(producto.precio)} x ${cantidad} = ${formatearCOP(subtotal)}</span>
          </div>
          <div class="stepper-carrito stepper-carrito-mini">
            <button type="button" data-restar-carrito="${producto.id}" aria-label="Quitar una unidad">−</button>
            <span>${cantidad}</span>
            <button type="button" data-sumar-carrito="${producto.id}" aria-label="Agregar una unidad">+</button>
          </div>
        </div>`;
    })
    .join("");

  totalTexto.textContent = `Total: ${formatearCOP(total)}`;
  btnPedir.disabled = false;

  lista.querySelectorAll("[data-restar-carrito]").forEach((btn) => {
    btn.addEventListener("click", () => {
      quitarUnidadCarrito(btn.dataset.restarCarrito);
      renderCatalogo(ultimaListaRenderizada, false);
    });
  });
  lista.querySelectorAll("[data-sumar-carrito]").forEach((btn) => {
    btn.addEventListener("click", () => {
      agregarAlCarrito(btn.dataset.sumarCarrito);
      renderCatalogo(ultimaListaRenderizada, false);
    });
  });
}

function abrirCarrito() {
  const modal = document.getElementById("modal-carrito");
  pintarCarrito();
  modal.classList.add("abierto");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function cerrarCarrito() {
  const modal = document.getElementById("modal-carrito");
  modal.classList.remove("abierto");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function iniciarCarrito() {
  const btnFlotante = document.getElementById("carrito-flotante");
  const btnCerrar = document.getElementById("modal-carrito-cerrar");
  const fondo = document.getElementById("modal-carrito-fondo");
  const btnVaciar = document.getElementById("carrito-vaciar");
  const btnPedir = document.getElementById("carrito-pedir");
  if (!btnFlotante) return;

  btnFlotante.addEventListener("click", abrirCarrito);
  btnCerrar.addEventListener("click", cerrarCarrito);
  fondo.addEventListener("click", cerrarCarrito);

  btnVaciar.addEventListener("click", () => {
    vaciarCarrito();
    renderCatalogo(ultimaListaRenderizada, false);
  });

  btnPedir.addEventListener("click", () => {
    const items = itemsCarrito();
    if (items.length === 0) return;
    const nombres = items.map(
      ({ producto, cantidad }) => (cantidad > 1 ? `${producto.nombre} x${cantidad}` : producto.nombre)
    );
    cerrarCarrito();
    abrirModalPedido(nombres, true);
  });
}

/* --------------------------------------------------------------
   2f. COMPARTIR — Instagram / Facebook story (Web Share API)
   -------------------------------------------------------------- */
async function compartirProducto(p) {
  const url = `${location.origin}${location.pathname}#gorra-${p.id}`;
  const texto = `Mira esta gorra "${p.nombre}" de Néctar`;

  if (navigator.share) {
    try {
      await navigator.share({ title: p.nombre, text: texto, url });
      return;
    } catch {
      return; // el usuario canceló el share
    }
  }

  try {
    await navigator.clipboard.writeText(`${texto} — ${url}`);
    mostrarToast("Enlace copiado — pégalo en tu historia de Instagram o Facebook ✨");
  } catch {
    mostrarToast(url);
  }
}

/* --------------------------------------------------------------
   2g. MODAL DE PEDIDO — nombre, ciudad y dirección antes de WhatsApp
   -------------------------------------------------------------- */
let pedidoPendiente = [];
let pedidoEsCarrito = false;

function abrirModalPedido(items, esCarrito = false) {
  pedidoPendiente = items;
  pedidoEsCarrito = esCarrito;
  const modal = document.getElementById("modal-pedido");
  const resumen = document.getElementById("modal-pedido-resumen");
  resumen.textContent =
    items.length > 1 ? `Tu pedido: ${items.join(", ")}` : `Tu gorra: ${items[0]}`;
  modal.classList.add("abierto");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function cerrarModalPedido() {
  const modal = document.getElementById("modal-pedido");
  modal.classList.remove("abierto");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function iniciarModalPedido() {
  const modal = document.getElementById("modal-pedido");
  const form = document.getElementById("form-pedido");
  if (!modal || !form) return;

  document.getElementById("modal-pedido-cerrar").addEventListener("click", cerrarModalPedido);
  document.getElementById("modal-pedido-fondo").addEventListener("click", cerrarModalPedido);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("abierto")) cerrarModalPedido();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const datos = {
      nombre: document.getElementById("pedido-nombre").value.trim(),
      ciudad: document.getElementById("pedido-ciudad").value.trim(),
      direccion: document.getElementById("pedido-direccion").value.trim()
    };
    try {
      const link = mensajeWhatsAppPedido(pedidoPendiente, datos);
      const enlace = document.createElement("a");
      enlace.href = link;
      enlace.target = "_blank";
      enlace.rel = "noopener";
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
    } finally {
      // Pase lo que pase con la apertura de WhatsApp, la interfaz siempre
      // se libera: el modal se cierra y el carrito se vacía si venía de ahí.
      const veniaDelCarrito = pedidoEsCarrito;
      cerrarModalPedido();
      form.reset();
      pedidoPendiente = [];
      pedidoEsCarrito = false;
      if (veniaDelCarrito) {
        vaciarCarrito();
        renderCatalogo(ultimaListaRenderizada, false);
      }
    }
  });
}

/* --------------------------------------------------------------
   2h. AVISO DE COOKIES
   -------------------------------------------------------------- */
const COOKIES_KEY = "nectar_cookies_ok";

function iniciarCookies() {
  const aviso = document.getElementById("cookies-aviso");
  const btnAceptar = document.getElementById("cookies-aceptar");
  const btnRechazar = document.getElementById("cookies-rechazar");
  if (!aviso || !btnAceptar) return;
  if (!localStorage.getItem(COOKIES_KEY)) aviso.classList.add("visible");
  btnAceptar.addEventListener("click", () => {
    localStorage.setItem(COOKIES_KEY, "aceptado");
    aviso.classList.remove("visible");
    if (window.nectarActivarAnalyticsSiCorresponde) window.nectarActivarAnalyticsSiCorresponde();
  });
  if (btnRechazar) {
    btnRechazar.addEventListener("click", () => {
      localStorage.setItem(COOKIES_KEY, "rechazado");
      aviso.classList.remove("visible");
    });
  }
}

/* --------------------------------------------------------------
   2i. BOTÓN VOLVER ARRIBA
   -------------------------------------------------------------- */
function iniciarVolverArriba() {
  const btn = document.getElementById("volver-arriba");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    btn.classList.toggle("visible", window.scrollY > 500);
  });
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* --------------------------------------------------------------
   3. BOTÓN FLOTANTE DE WHATSAPP
   -------------------------------------------------------------- */
function iniciarWhatsAppFlotante() {
  const btn = document.getElementById("whatsapp-flotante");
  btn.href = mensajeWhatsApp();
}

/* --------------------------------------------------------------
   4. HERO — banner rotativo
   -------------------------------------------------------------- */
function iniciarHeroRotativo() {
  const slides = document.querySelectorAll(".hero-slide");
  const dots = document.querySelectorAll(".hero-dot");
  if (slides.length === 0) return;
  let actual = 0;

  function mostrar(i) {
    slides.forEach((s, idx) => s.classList.toggle("activo", idx === i));
    dots.forEach((d, idx) => d.classList.toggle("activo", idx === i));
    actual = i;
  }

  dots.forEach((d, idx) => d.addEventListener("click", () => mostrar(idx)));

  setInterval(() => {
    mostrar((actual + 1) % slides.length);
  }, 5000);
}

/* --------------------------------------------------------------
   5. ANIMACIONES AL HACER SCROLL
   -------------------------------------------------------------- */
function observarReveal() {
  const elementos = document.querySelectorAll(".reveal:not(.visible)");
  const observer = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observer.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  elementos.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------
   6. MENÚ MÓVIL
   -------------------------------------------------------------- */
function iniciarMenu() {
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("nav-principal");
  toggle.addEventListener("click", () => {
    const abierto = nav.classList.toggle("abierto");
    toggle.setAttribute("aria-expanded", String(abierto));
  });
  nav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => nav.classList.remove("abierto"))
  );
}

/* --------------------------------------------------------------
   7. HEADER — sombra al hacer scroll
   -------------------------------------------------------------- */
function iniciarHeaderScroll() {
  const header = document.getElementById("site-header");
  window.addEventListener("scroll", () => {
    header.classList.toggle("con-sombra", window.scrollY > 8);
});
}

/* --------------------------------------------------------------
   INIT
   -------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", async () => {
  iniciarWhatsAppFlotante();
  iniciarHeroRotativo();
  iniciarMenu();
  iniciarHeaderScroll();
  iniciarBuscador();
  iniciarCategorias();
  iniciarOrden();
  iniciarFavoritosToggle();
  iniciarVerMas();
  iniciarLightbox();
  iniciarCarrito();
  iniciarModalPedido();
  iniciarCookies();
  iniciarVolverArriba();
  observarReveal();

  await cargarPlugins(window.NECTAR_PLUGIN_FILES || []);
  renderDestacados();
  renderCatalogo();
});
  