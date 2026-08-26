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

function mensajeWhatsApp(nombreProducto) {
  const base = "Quiero hacer una compra";
  const texto = nombreProducto
    ? `${base} — ${nombreProducto}`
    : base;
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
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

    const fotos = imagenesDe(p);

    card.innerHTML = `
      <div class="gorra-media" data-producto-id="${p.id}">
        <img src="products/images/${fotos[0]}" alt="${p.nombre}" loading="lazy" />
        ${badge}
        <span class="gorra-media-lupa" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3" stroke-linecap="round"/></svg>
        </span>
      </div>
      <div class="gorra-body">
        <h3 class="gorra-nombre">${p.nombre}</h3>
        <p class="gorra-info">${p.info}</p>
        ${tags}
        <div class="gorra-footer">
          <span class="gorra-precio">${formatearCOP(p.precio)}</span>
          ${
            p.agotado
              ? `<button class="btn btn-disabled" disabled>Agotado</button>`
              : `<a class="btn btn-primary" href="${mensajeWhatsApp(p.nombre)}" target="_blank" rel="noopener">
                   Comprar
                   <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                 </a>`
          }
        </div>
      </div>
    `;

    card.querySelector(".gorra-media").addEventListener("click", () => abrirLightbox(p));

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
   2b. FILTRO POR CATEGORÍA (chips) + BUSCADOR COMBINADOS
   -------------------------------------------------------------- */
let categoriaActiva = "todas";

function aplicarFiltros() {
  const input = document.getElementById("buscador-gorras");
  const consulta = input ? quitarAcentos(input.value.trim()) : "";

  let resultado = NectarCatalog.listar();

  if (categoriaActiva !== "todas") {
    resultado = resultado.filter(
      (p) => p.categoria && quitarAcentos(p.categoria) === categoriaActiva
    );
  }

  if (consulta) {
    resultado = resultado.filter((p) => {
      const campos = [p.nombre, p.info, ...(Array.isArray(p.tags) ? p.tags : [])];
      return campos.some((campo) => campo && quitarAcentos(campo).includes(consulta));
    });
  }

  renderCatalogo(resultado);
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
  iniciarVerMas();
  iniciarLightbox();
  observarReveal();

  await cargarPlugins(window.NECTAR_PLUGIN_FILES || []);
  renderCatalogo();
});
