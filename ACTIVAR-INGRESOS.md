# Activar los ingresos automáticos (una sola vez)

El sitio corre en Cloudflare Pages con `dist/_worker.js`. Todo lo de abajo se configura en el panel de Cloudflare y en `config/monetization.json`. Después de eso no hace falta intervenir.

## 1. Dominio propio (necesario para AdSense)

1. Registrá un dominio `.com.ar` en https://nic.ar (o `.com` en Cloudflare Registrar).
2. Cloudflare → Workers & Pages → `dolarahorroar` → **Custom domains** → agregá el dominio.
3. En `config/monetization.json` cambiá `siteUrl` por `https://tudominio.com.ar` y hacé push. El sitemap, los canónicos y Search Console pasan solos al dominio nuevo.

## 2. AdSense

1. Creá la cuenta en https://adsense.google.com con el dominio propio.
2. Copiá tu código de editor (`ca-pub-1234567890123456`).
3. En `config/monetization.json` → `adNetwork.adsenseClientId` pegá ese código y hacé push.
   El sitio agrega el script de anuncios automáticos en todas las páginas y publica `/ads.txt`.
4. En AdSense activá **Anuncios automáticos**. Google decide dónde mostrarlos.

## 3. Planilla Pro con Mercado Pago (entrega automática)

1. En https://www.mercadopago.com.ar/developers → **Tus integraciones** → creá una aplicación (Checkout Pro).
2. Copiá el **Access Token de producción** (`APP_USR-...`).
3. Cloudflare → `dolarahorroar` → **Settings → Variables and Secrets** → agregá el secreto `MP_ACCESS_TOKEN` con ese valor (en Production).
4. Volvé a desplegar (o hacé un push). Desde ese momento:
   - El botón "Comprar" de `/kit-financiero-pro.html` abre Mercado Pago.
   - Al aprobarse el pago, el comprador vuelve con el botón de descarga del Excel.
   - Sin el secreto, el botón sigue llevando a Cafecito como hasta ahora.

El precio está en `digitalProduct.priceArs`. Para regenerar el Excel: `python3 scripts/make-planilla.py` (requiere `openpyxl`).

## 4. Mantenimiento: escala de monotributo (febrero y agosto)

ARCA actualiza la escala cada febrero y agosto. Actualizá los valores en:
- `scripts/worker-extra.js` → `MONO_VIGENCIA` y `MONO_SCALE`
- `scripts/make-planilla.py` → `MONO_VIGENCIA` y `MONO`, y corré el script.

Es lo único manual que queda (unos 10 minutos, dos veces por año).

## 5. Opcional: El Muro del Dólar

Apagado por defecto. Para prenderlo:
1. Cloudflare → **Storage & Databases → KV** → creá un namespace (ej. `muro`).
2. En el proyecto de Pages → **Settings → Bindings** → agregá un KV binding con nombre `MURO` apuntando a ese namespace.
3. Agregá el secreto `ADMIN_TOKEN` (cualquier texto largo, mínimo 16 caracteres). `MP_ACCESS_TOKEN` es el mismo del paso 3.
4. En `config/monetization.json` → `pixelWall.enabled: true` y hacé push.

Cómo funciona: el comprador elige una zona, sube su imagen y paga por Mercado Pago. Mercado Pago avisa al sitio (`/api/muro/webhook`) y el bloque se publica solo. Si 3 personas distintas denuncian un bloque, se oculta automáticamente.

Panel: `https://tudominio/api/muro/admin?token=TU_ADMIN_TOKEN` muestra ingresos, bloques y órdenes.
- Ocultar: `...&accion=ocultar&id=ID` · Volver a mostrar: `...&accion=mostrar&id=ID`
- Si una orden queda en `conflicto_reembolsar`, devolvé el pago desde Mercado Pago.

El precio por píxel (`usdPerPixel`) y el tamaño mínimo de bloque (`cell`) se cambian en `pixelWall`.
