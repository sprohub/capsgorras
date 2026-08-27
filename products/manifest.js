/**
 * MANIFEST — lista de gorras publicadas
 * ------------------------------------------------------------
 * Este archivo conecta la carpeta /products/plugins/ con la web.
 *
 * PARA AGREGAR UNA GORRA NUEVA:
 *   1. Sube la foto a          /products/images/tu-gorra.png
 *      (tip: corre "bash products/comprimir-imagenes.sh" para que
 *       cargue más rápido en el celular — ver ese archivo)
 *   2. Crea un archivo en      /products/plugins/tu-gorra.js
 *      (copia cualquiera de los existentes como plantilla)
 *   3. Agrega el nombre del archivo a la lista de abajo.
 *
 * PARA MARCAR UNA GORRA COMO AGOTADA:
 *   Abre su archivo en /products/plugins/ y cambia:
 *      agotado: false   →   agotado: true
 * ------------------------------------------------------------
 */
window.NECTAR_PLUGIN_FILES = [
  "gorra-negra-concreto.js",
  "gorra-crema-studio.js",
  "gorra-negra-splash.js"
];
