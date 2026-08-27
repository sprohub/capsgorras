# NÉCTAR — Sitio web de gorras

## Estructura de carpetas

```
index.html
css/style.css              → estilos de toda la web
js/main.js                 → lógica de la tienda (catálogo, WhatsApp, animaciones)
assets/                    → logo, banner rotativo, arte de marca
products/
  images/                  → SUBE AQUÍ las fotos de cada gorra
  plugins/                 → un archivo .js por gorra (precio, info, nombre, estado)
  manifest.js              → lista qué archivos de "plugins" se cargan en la web
```

Las carpetas **`products/images`** y **`products/plugins`** están conectadas: cada
plugin apunta a una imagen por su nombre de archivo.

## Cómo agregar una gorra nueva

1. Sube la foto a `products/images/` (ej: `gorra-azul.png`).
2. Crea un archivo en `products/plugins/gorra-azul.js` con este contenido:

```js
NectarCatalog.registrar({
  id: "gorra-azul",
  nombre: "Négtar Classic — Azul",
  precio: 89900,
  info: "Descripción corta de la gorra.",
  imagen: "gorra-azul.png",
  agotado: false,

  // Opcional — palabras que el buscador usará para encontrar esta gorra
  tags: ["azul", "snapback", "urbano"],

  // Opcional — interfaz propia de esta gorra:
  etiqueta: "Nuevo",      // texto que reemplaza a "Agotado" cuando la gorra sí está disponible
  acento: "#8fa07d"       // color propio para el precio y su etiqueta
});
```

3. Agrega `"gorra-azul.js"` a la lista en `products/manifest.js`.
4. Listo — la gorra aparece automáticamente en la web.

## Buscador

Encima del catálogo hay un buscador que filtra las gorras en tiempo real por
**nombre**, **descripción (`info`)** y **tags**. No requiere configuración:
cualquier tag que le pongas a una gorra en su archivo dentro de
`products/plugins/` queda disponible para que los clientes la encuentren
escribiéndolo.

## Cómo marcar una gorra como agotada

Abre su archivo dentro de `products/plugins/` y cambia:

```js
agotado: false   →   agotado: true
```

La web mostrará automáticamente la etiqueta **"Agotado"** sobre la foto y
deshabilitará el botón de compra para esa gorra.

## Botón de WhatsApp

El número está configurado en `js/main.js`, en la constante `WHATSAPP_NUMERO`
(actualmente `+57 322 5097004`). Cada botón "Comprar" abre WhatsApp con el
mensaje **"Quiero hacer una compra — [nombre de la gorra]"** ya escrito. El
botón flotante y los del encabezado usan el mensaje general **"Quiero hacer
una compra"**.

## Ver el sitio localmente

Como el sitio carga archivos `.js` dinámicamente, ábrelo con un servidor local
(no funciona con doble clic sobre el `.html` en algunos navegadores por
restricciones de seguridad). Por ejemplo, desde esta carpeta:

```
python3 -m http.server 8000
```

y visita `http://localhost:8000`.

## Novedades agregadas

- **Aviso de cookies**: barra inferior que se guarda como aceptada en el navegador (`localStorage`). Lista para cuando agregues Analytics.
- **Página 404 personalizada**: `404.html`, con el estilo de la marca. La mayoría de hostings (Netlify, GitHub Pages, etc.) la detectan automáticamente.
- **Formulario de pedido**: al tocar "Comprar" se abre un formulario (nombre, ciudad, dirección) y luego arma el mensaje completo de WhatsApp.
- **Arma tu combo**: cada gorra tiene un botón "+ Agregar al combo" (máx. 3). Aparece una barra inferior para vaciar la selección o pedirla junta por WhatsApp (usa el mismo formulario de datos).
- **Compartir por producto**: ícono en cada foto que usa el "compartir" nativo del celular (Instagram, Facebook, etc.); en computador copia el enlace al portapapeles.
- **Botón "volver arriba"**: aparece al bajar 500px de scroll.
- **Canal de WhatsApp**: enlazado en el pie de página ("Canal de anuncios").