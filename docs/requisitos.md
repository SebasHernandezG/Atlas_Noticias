# Matriz del enunciado — GlobalNews

| Criterio solicitado | Implementación y evidencia | Estado |
|---|---|---|
| Express, TypeScript, módulos y errores | `apps/api/src/routes`, `controllers`, `models`, `services`, `middlewares` y `http.ts` | Implementado; separación MVC por responsabilidades |
| PostgreSQL relacional | `apps/api/src/db/schema.sql`: usuarios, categorías, noticias, paquetes, pautas y compras de planes con claves foráneas | Implementado |
| Registro, inicio de sesión y contraseñas protegidas | `authController.ts`, bcrypt y JWT; validación de entradas | Implementado |
| Tres planes y roles | Lector gratis, Premium y Empresa; roles lector, publicitario y administrador | Implementado; las cuentas inician gratis y los planes pagos se activan tras pago confirmado. No hay prestaciones diferenciadas por plan. |
| CRUD de noticias y categorías | Panel administrador y rutas protegidas | Implementado |
| Imagen, palabras clave y ubicación de noticia | Subida JPG/PNG/WebP, palabras clave, coordenadas y mapa OpenStreetMap | Implementado |
| Buscar y filtrar | Consulta por título, texto, palabra clave y categoría | Implementado |
| Tres paquetes publicitarios | Ficha de negocio, anuncio de producto y publirreportaje | Implementado |
| Contenido de pauta, pago y aprobación | Subida de imagen, Stripe Checkout, confirmación, revisión administrativa y publicación señalada | Flujo de pago de prueba verificado en la web pública |
| Widget API externa asíncrona | Open-Meteo y tipo de cambio; estados de carga/error | Implementado; requiere Internet |
| Interfaz adaptable y marca | React/Vite, móvil/escritorio, GlobalNews | Implementado |
| README y manual PDF | `README.md`, `docs/manual-usuario.pdf` | Implementado |
| Autoría y defensa del equipo | Referencias al apoyo de IA en README | La participación y comprensión del equipo deben demostrarse en la defensa |

## Alcance y pendientes de operación real

- Los pagos comprobados son de **prueba**. Los planes duran 30 días y no se renuevan automáticamente.
- El enunciado no define beneficios específicos por nivel; las tres opciones y sus cobros están implementados, pero no hay restricciones de contenido según el plan.
- Para cobrar en producción hacen falta credenciales de Stripe en modo real, webhooks y conciliación operativa de pautas. No se deben usar claves reales para la demostración académica.
- Las seis noticias iniciales tienen enlaces a fuentes primarias y créditos de imagen en `docs/fuentes.md`. El equipo debe revisar los artículos y explicar su procedencia durante la exposición.
