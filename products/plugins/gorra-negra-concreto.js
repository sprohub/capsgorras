/**
 * PLUGIN DE PRODUCTO — NÉCTAR G
 * ------------------------------------------------------------
 * Cada gorra de la tienda tiene un archivo como este.
 * Este archivo está CONECTADO a una imagen dentro de:
 *   /products/images/
 * a través del campo "imagen" (debe coincidir con el nombre
 * del archivo subido en esa carpeta).
 *
 * Para agotar una gorra, cambia "agotado" a true.
 * Para volver a activarla, cambia "agotado" a false.
 * ------------------------------------------------------------
 */
NectarCatalog.registrar({
  id: "gorra-negra-concreto",
  nombre: "Négtar Classic — Negra",
  precio: 89900,
  info: "Snapback negra bordada, silueta clásica, visera plana y ajuste trasero premium.",
  imagen: "gorra-negra-concreto.png",
  agotado: false,
  // Tags para el buscador — el usuario puede encontrar la gorra escribiendo cualquiera de estas palabras
  tags: ["negra", "snapback", "clásica", "concreto"],
  // Interfaz propia de esta gorra (ambos campos son opcionales):
  etiqueta: "",
  acento: "#b7c2a6"
});
