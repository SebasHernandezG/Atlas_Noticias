# Matriz del enunciado — GlobalNews

| Criterio solicitado | Implementación y evidencia | Estado |
|---|---|---|
| Express, TypeScript, módulos y errores | `apps/api/src/index.ts`, `routes/*`, `http.ts` | Implementado; separación por rutas/servicios ligera, no Clean Architecture completa |
| PostgreSQL relacional | `apps/api/src/db/schema.sql`: usuarios, categorías, noticias, paquetes y pautas con claves foráneas | Implementado |
| Registro, inicio de sesión, contraseñas protegidas | `auth.ts`, bcrypt y JWT | Implementado |
| Tres planes y roles | Lector, Premium, Empresa; cliente, publicitario y administrador | Implementado; los planes se registran, sin límites comerciales diferenciados |
| CRUD de noticias y categorías | Panel administrador y rutas protegidas | Implementado |
| Imagen, palabras clave y ubicación de noticia | Subida JPG/PNG/WebP, campo de palabras clave, coordenadas y mapa OpenStreetMap | Implementado |
| Buscar y filtrar | Consulta por título, texto, palabra clave y categoría | Implementado |
| Tres paquetes publicitarios | Ficha de negocio, anuncio de producto y publirreportaje | Implementado |
| Contenido de pauta, pago y aprobación | Subida de imagen, Stripe Checkout, confirmación del pago, revisión admin y publicación señalada | Checkout y pago de prueba verificados; la pauta queda pendiente de revisión editorial |
| Widget API externa asíncrona | Open-Meteo y tipo de cambio; estados de carga/error | Implementado; requiere Internet |
| Interfaz adaptable y marca | React/Vite, móvil/escritorio, GlobalNews | Implementado |
| README y manual PDF | `README.md`, `docs/manual-usuario.pdf` | Implementado |
| Autoría y defensa del equipo | Referencias a apoyo de IA en README | El equipo debe demostrar comprensión y participación oral |

## Riesgos de entrega

- Configure `STRIPE_SECRET_KEY` de prueba y complete un pago de prueba antes de declarar el requisito de pago verificado.
- Reemplace los titulares ficticios de `seed.ts` por contenido con fuentes y créditos.
- Si se exige explícitamente Clean Architecture con capas de dominio, repositorio y casos de uso, la organización actual por rutas no satisface plenamente ese criterio; requiere refactorización.
- Los planes están disponibles al registrarse, pero no activan prestaciones distintas; confirmar con el profesor si se esperan restricciones por nivel.
