# GlobalNews — proyecto final de noticias

Portal de noticias con React + TypeScript, API Express + TypeScript y PostgreSQL. El atlas de la portada es una presentación editorial animada; las noticias, cuentas, publicidad e indicadores de la sección «Noticias verificadas» usan la API y la base de datos.

## Requisitos de instalación

- Node.js 20.12 o superior, npm y Docker Desktop con el motor iniciado.
- Acceso a Internet para Open-Meteo, tipo de cambio, mosaicos de OpenStreetMap y, si se configura, Stripe.
- Una cuenta de Stripe con **clave secreta de prueba** para ensayar el pago en línea. La clave no se distribuye en este repositorio.

## Inicio local (PowerShell)

```powershell
Copy-Item .env.example .env
# Edite .env: defina un JWT_SECRET largo y ADMIN_EMAIL / ADMIN_PASSWORD
npm install
npm run db:up
npm run seed -w @globalnews/api
npm run dev
```

Interfaz: http://localhost:5173. Estado de API: http://localhost:3001/api/health. PostgreSQL queda disponible en el puerto local 5433. `npm run db:down` detiene el contenedor sin borrar el volumen. En esta instalación local, `.env` ya existe y la base se encuentra inicializada. No publique `.env`.

## Uso por rol

1. **Lector:** en «Mi cuenta», cree una cuenta y elija Lector (gratis), Premium (USD 4.99) o Empresa (USD 9.99). La cuenta empieza como Lector; Premium y Empresa se activan solo tras confirmar el pago de prueba en Stripe. Duran 30 días y no se renuevan automáticamente. Consulte noticias, busque por texto o palabra clave, filtre por categoría y abra el artículo para ver su ubicación.
2. **Cliente publicitario:** cree una cuenta de tipo Cliente publicitario. En «Publicidad», elija una ficha de negocio, anuncio de producto o publirreportaje; suba una imagen y guarde la pauta. Use «Pagar en línea» para abrir Stripe Checkout en modo de prueba. Tras el retorno exitoso, el sistema confirma el pago con Stripe y envía la pauta a revisión.
3. **Administrador:** use las credenciales definidas en `.env` y ejecute `npm run seed -w @globalnews/api`. En «Administración» cree, edite, publique o elimine noticias y categorías; revise las pautas pagadas y apruébelas o rechácelas. Las pautas aprobadas aparecen señaladas como contenido patrocinado.

Las seis noticias iniciales cubren todas las categorías y resumen hechos documentados por fuentes primarias. Cada artículo muestra el enlace a su fuente primaria y el crédito de la imagen. El formulario editorial exige fuente y URL para publicar nuevas noticias; los borradores pueden guardarse incompletos. Las fuentes y licencias de las fotografías están detalladas en [docs/fuentes.md](docs/fuentes.md). Para publicar el proyecto, consulte [docs/deploy-vercel.md](docs/deploy-vercel.md).

## Pago de prueba

Agregue una clave restringida de prueba de Stripe con permiso de escritura y lectura para Checkout Sessions a `.env` y reinicie la API. Para un recorrido local, abra `http://localhost:5173` (coincide con `WEB_ORIGIN`). Stripe Checkout usa precios base en USD y puede mostrar una conversión local. Sin clave, los botones de pago responden con un error explícito. Se verificaron **solo pagos de prueba** en la web pública: Premium se activó tras `paid`, y una pauta pasó a `pending_review` y luego a `approved` mediante el administrador. El pago de planes es por 30 días, sin renovación automática. Para uso comercial real se requieren webhooks y conciliación operativa de pautas; los planes pendientes se concilian al volver a iniciar sesión o consultar «Mi cuenta».

## Estructura y API

- `apps/web`: React, Vite, interfaz adaptable, atlas, paneles de lector, publicitario y administración.
- `apps/api/src/routes`: asociación de URL, middleware y controlador por dominio.
- `apps/api/src/controllers`: validación de solicitudes y respuestas HTTP.
- `apps/api/src/models`: consultas parametrizadas para usuarios, noticias, categorías, pautas y compras de planes.
- `apps/api/src/services`: creación y confirmación de Checkout de planes.
- `apps/api/src/middlewares`: JWT, autorización por rol y manejo centralizado de errores.
- `apps/api/src/db`: esquema PostgreSQL, migración inicial y datos de demostración.

Rutas principales: `/api/auth/register`, `/login`, `/me`; `/api/plans`, `/plans/checkout`, `/plans/confirm`; `/api/news` (filtros `q`, `category`), `/api/news/:id`; `/api/categories`; `/api/ads/packages`, `/mine`, `/:id/checkout`, `/confirm-payment`, `/review`; `/api/widgets`; `/api/uploads`; `/api/map/:z/:x/:y.png`. Las rutas protegidas usan `Authorization: Bearer <token>`.

## Verificación

```powershell
npm run build
python scripts/smoke.py
python scripts/ui_smoke.py
```

`smoke.py` requiere API y base iniciadas y lee las credenciales de administrador de `.env`. `ui_smoke.py` requiere la interfaz iniciada y Playwright Chromium (`python -m pip install playwright` y `python -m playwright install chromium`). El [manual de usuario](docs/manual-usuario.pdf) muestra capturas de cliente y administrador. La matriz de cumplimiento está en [docs/requisitos.md](docs/requisitos.md).

## Trabajo con asistencia de IA

La interfaz y parte del código se elaboraron con apoyo de Stitch, Claude y Codex. El equipo debe revisar, comprender y poder defender la arquitectura, las consultas, la validación, la seguridad y los flujos antes de entregarlo, conforme al enunciado académico.


