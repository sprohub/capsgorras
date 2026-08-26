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
function renderCatalogo(listaFiltrada) {
  const grid = document.getElementById("catalogo-grid");
  const productos = listaFiltrada || NectarCatalog.listar();

  if (NectarCatalog.listar().length === 0) {
    grid.innerHTML = `<p class="catalogo-vacio">Aún no hay gorras publicadas.</p>`;
    return;
  }

  if (productos.length === 0) {
    grid.innerHTML = `<p class="catalogo-vacio">No encontramos ninguna gorra con esa búsqueda.</p>`;
    return;
  }

  grid.innerHTML = "";

  productos.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "gorra-card reveal";
    card.style.transitionDelay = `${i * 70}ms`;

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

    card.innerHTML = `
      <div class="gorra-media">
        <img src="products/images/${p.imagen}" alt="${p.nombre}" loading="lazy" />
        ${badge}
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
    grid.appendChild(card);
  });

  observarReveal();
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

  input.addEventListener("input", () => {
    const consulta = quitarAcentos(input.value.trim());

    if (!consulta) {
      renderCatalogo();
      return;
    }

    const resultado = NectarCatalog.listar().filter((p) => {
      const campos = [p.nombre, p.info, ...(Array.isArray(p.tags) ? p.tags : [])];
      return campos.some((campo) => campo && quitarAcentos(campo).includes(consulta));
    });

    renderCatalogo(resultado);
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
  observarReveal();

  await cargarPlugins(window.NECTAR_PLUGIN_FILES || []);
  renderCatalogo();
});
