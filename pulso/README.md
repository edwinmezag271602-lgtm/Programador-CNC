# Pulso — el gestor de gastos que entiende *por qué* gastas

Pulso no es otra hoja de cálculo con categorías. Es un gestor de ingresos y
gastos construido alrededor de una idea simple: **la mayoría de la gente ya
sabe *en qué* gasta — lo que le falta es entender *por qué*.**

## Qué lo hace distinto (y por qué alguien pagaría por él)

1. **Etiquetas de ánimo en cada gasto.** Cada gasto se puede marcar como
   Planeado, Necesario, Social, Impulsivo o de Estrés. Con eso, Pulso calcula
   patrones de comportamiento reales ("el 42% de tu gasto fue impulsivo,
   sobre todo en Comida") en vez de solo sumar categorías.
2. **Simulador "¿Qué pasaría si...?"** Sliders que muestran, en tiempo real,
   cuánto ahorrarías reduciendo una categoría y cómo eso adelanta la fecha
   en la que cumplirías una meta concreta. Nada de proyecciones abstractas:
   números y fechas.
3. **Jardín financiero.** Cada meta de ahorro es una planta que crece (con
   SVG generado en vivo) según tu progreso real. Es el mecanismo de
   retención — visual, compartible en redes, sin depender de notificaciones
   agresivas.
4. **Privado por diseño.** Los datos viven en el dispositivo
   (`localStorage`) por defecto. No hay vinculación bancaria obligatoria ni
   cuenta obligatoria — un diferenciador real frente a apps que exigen
   conectar tu banco desde el primer minuto. La sincronización entre
   dispositivos es opt-in, vía un código corto (no cuenta/contraseña).
5. **Modelo de negocio freemium ya cableado.** El interruptor "Pulso Plus"
   en Ajustes es una demostración local (sin cobro real) de qué queda
   detrás del muro de pago: desglose completo por ánimo, comparación de
   escenarios en el simulador y sincronización en la nube. Cuando se
   empaquete como app nativa, ese interruptor se reemplaza por una compra
   real de Google Play Billing (ver más abajo).

## Estructura

```
pulso/
├── index.html            # App completa (HTML+CSS+JS, sin build step)
├── manifest.webmanifest  # Manifest de PWA instalable
├── sw.js                 # Service worker (app shell offline)
└── icons/                # Íconos 192/512 + maskable
```

El backend opcional de sincronización vive junto al resto de funciones de
Netlify del repo, en `netlify/functions/`:

- `pulso-save.mjs` — `POST /api/pulso-save {code, data}`
- `pulso-load.mjs` — `GET /api/pulso-load?code=XXXX`
- `pulso-delete.mjs` — `POST /api/pulso-delete {code}`

Usan `@netlify/blobs` con un store separado (`pulso_sync`) para no tocar el
Planificador CNC que ya vive en este repo.

## Probarla en local

```bash
cd pulso
python3 -m http.server 8080
# abre http://localhost:8080
```

(La sincronización en la nube requiere `netlify dev` o el despliegue real en
Netlify, ya que usa las funciones serverless.)

## Ruta a Google Play (sin reescribir la app en nativo)

Pulso ya cumple los requisitos de una PWA instalable (manifest + service
worker + iconos). La forma más rápida y barata de llevarla a Play Store es
empaquetarla como **TWA (Trusted Web Activity)**: un APK/AAB delgado que
abre tu PWA a pantalla completa, sin barra de navegador. Google la trata
como una app nativa normal.

1. **Desplegar Pulso en una URL pública con HTTPS** (Netlify, con este
   mismo repo). Confirma que `https://tu-dominio/pulso/` carga bien y que
   `manifest.webmanifest` y `sw.js` responden.
2. **Generar el proyecto Android con Bubblewrap** (Google, oficial):
   ```bash
   npm i -g @bubblewrap/cli
   bubblewrap init --manifest https://tu-dominio/pulso/manifest.webmanifest
   bubblewrap build
   ```
   Esto pide: nombre del paquete (ej. `com.tuempresa.pulso`), genera un
   **keystore** (guárdalo — sin él no podrás publicar actualizaciones) y
   produce un `.aab` firmado listo para subir.
3. **Verificar el dominio (Digital Asset Links).** Bubblewrap genera un
   `assetlinks.json` con la huella SHA-256 de tu keystore. Debe publicarse
   en `https://tu-dominio/.well-known/assetlinks.json` (a nivel de dominio,
   no dentro de `/pulso/`). Sin esto, la TWA muestra la barra de URL como un
   navegador normal en vez de verse como app nativa.
4. **Alternativa sin instalar nada:** [PWABuilder.com](https://www.pwabuilder.com)
   hace lo mismo desde el navegador — pegas la URL, genera el paquete
   Android firmado y el `assetlinks.json` para ti.
5. **Google Play Console.** Crear cuenta de desarrollador (pago único de
   Google), completar ficha de la app (capturas, descripción, política de
   privacidad — obligatoria porque Pulso guarda datos financieros), subir el
   `.aab` y enviar a revisión. Esto requiere la cuenta del propio
   desarrollador; no es algo que se pueda automatizar desde este repo.
6. **Monetización real (Pulso Plus).** Al quedar empaquetada como TWA,
   reemplaza el interruptor de demo en Ajustes por una llamada al
   [Play Billing Library](https://developer.android.com/google/play/billing)
   (vía un pequeño puente JS↔Android en el proyecto de Bubblewrap) para
   vender una suscripción o compra única real.

## Ideas para siguientes iteraciones

- Recordatorios locales (notificaciones) cuando un gasto reciente se
  etiqueta seguido como "Impulsivo" en la misma categoría.
- Importar movimientos desde CSV del banco (sin login bancario directo).
- Comparación de escenarios lado a lado en el simulador (ya reservado el
  espacio de UI, falta la lógica de doble escenario).
- Exportar el jardín como imagen para compartir en redes.
