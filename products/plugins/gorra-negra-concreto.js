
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
  agotado: false,
  // Tags para el buscador — el usuario puede encontrar la gorra escribiendo cualquiera de estas palabras
  tags: ["negra", "snapback", "clásica", "concreto"],
  // Interfaz propia de esta gorra (ambos campos son opcionales):
  etiqueta: "",
  acento: "#b7c2a6"
});
