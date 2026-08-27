/**
 * PLUGIN DE PRODUCTO — NÉCTAR G
 * ------------------------------------------------------------
 * Cada gorra de la tienda tiene un archivo como este.
 * Este archivo está CONECTADO a una imagen dentro de:
 *   /products/images/
 * a través del campo "imagen" (debe coincidir con el nombre
 * del archivo subido en esa carpeta).
 *
 * ¿Quieres varias fotos (para el acercamiento/galería)?
 *   Sube todas las fotos a /products/images/ y usa el campo
 *   "imagenes" (array) en vez de "imagen". Ejemplo:
 *     imagenes: ["gorra-negra-frente.png", "gorra-negra-detalle.png"]
 *   Si solo usas "imagen" (una sola foto), igual se puede
 *   hacer zoom tocándola.
 *
 * "categoria" — debe ser una de: casual, urbano, trap, streetwear.
 *   Se usa para los filtros de arriba del catálogo.
 *
 * Campos opcionales nuevos:
 *   fecha:      "2026-08-20"      → para el orden "Más nuevas"
 *   destacado:  true               → aparece en la franja "Más vendidas"
 *   stock:      3                  → si es de 1 a 5, muestra "¡Quedan 3!"
 *   tallas:     ["S","M","L"]      → agrega selector de talla en la tarjeta
 *               (si solo hay una talla o no se define, no aparece selector)
 *
 * Para agotar una gorra, cambia "agotado" a true.
 * Para volver a activarla, cambia "agotado" a false.
 * ------------------------------------------------------------
 */
NectarCatalog.registrar({
  id: "gorra-negra-splash",
  nombre: "Négtar Classic — Negra",
  precio: 89900,
  info: "Snapback negra bordada, silueta clásica, visera plana y ajuste trasero premium.",
  imagen: "gorra-negra-splash.png",
  // imagenes: ["gorra-negra-splash.png", "otra-foto.png"], // opcional: varias fotos
  categoria: "urbano",
  fecha: "2026-08-20",
  destacado: true,
  stock: 4,
  tallas: ["Única"],
  agotado: false,
  // Tags para el buscador — el usuario puede encontrar la gorra escribiendo cualquiera de estas palabras
  tags: ["negra", "snapback", "clásica", "concreto"],
  // Interfaz propia de esta gorra (ambos campos son opcionales):
  etiqueta: "",
  acento: "#b7c2a6"
});
