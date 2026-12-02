# Publicación de GlobalNews en Vercel

El proyecto se despliega desde la raíz del repositorio como un sitio Vite y una función Express. La base local de Docker no es accesible desde Internet: en Vercel se debe conectar PostgreSQL administrado (por ejemplo, Neon desde Storage). Las imágenes que suben administradores y anunciantes se guardan en Vercel Blob. Las seis imágenes de noticias iniciales se incluyen en la compilación.

## Variables del proyecto

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Cadena PostgreSQL de la integración de base de datos; no usar `localhost` |
| `JWT_SECRET` | Secreto aleatorio largo, distinto del usado localmente |
| `WEB_ORIGIN` | URL pública exacta del sitio, con `https://`, para el retorno de Stripe |
| `STRIPE_SECRET_KEY` | Clave **de prueba** de Stripe si se va a demostrar el pago |
| `BLOB_STORE_ID` | Se configura al vincular Vercel Blob; el SDK usa OIDC en Vercel |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Credenciales iniciales del administrador usadas solo durante la carga de datos; no son variables de ejecución en Vercel |

Configure `DATABASE_URL`, `JWT_SECRET`, `WEB_ORIGIN` y `STRIPE_SECRET_KEY` en Vercel para Production. La conexión de Blob añade sus variables automáticamente. Use `ADMIN_EMAIL` y `ADMIN_PASSWORD` solo en el proceso local de carga inicial. Nunca copie el archivo `.env` local: contiene una conexión de Docker y secretos locales. `PORT` tampoco se configura en Vercel.

## Orden de despliegue

1. Vincule este directorio a un proyecto Vercel. La configuración de `vercel.json` compila ambos workspaces y publica `apps/web/dist`.
2. Cree PostgreSQL desde Storage y vincúlelo al proyecto. Confirme que la variable `DATABASE_URL` esté disponible en Production.
3. Cree un Blob Store público para las imágenes y vincúlelo al mismo proyecto.
4. Configure `JWT_SECRET`, `WEB_ORIGIN` y la clave de Stripe en modo de prueba. Use la URL de producción asignada al proyecto como `WEB_ORIGIN`.
5. Ejecute la carga inicial contra la base remota con `npm run seed -w @globalnews/api`, usando la `DATABASE_URL` remota y las credenciales de administrador en el entorno del proceso. El comando crea el esquema, las categorías, los paquetes y las seis noticias verificadas.
6. Despliegue con `vercel --prod`. Compruebe `/api/health`, los seis filtros, registro e inicio de sesión, subida de imagen, creación de pauta y Checkout de prueba desde la URL pública.

La función de Vercel no ejecuta migraciones en cada solicitud. La carga del paso 5 es necesaria después de crear una base vacía; ejecute la migración de esquema también al actualizar una base existente. Pruebe los tres planes: una cuenta nueva debe empezar como Lector incluso si solicita Premium o Empresa, y un plan pagado se activa solo cuando Stripe confirma el cobro. Los planes pagados pendientes se concilian al volver a iniciar sesión o consultar «Mi cuenta». La pauta publicitaria se confirma cuando el usuario regresa de Checkout. Para operación comercial real todavía harían falta webhooks de Stripe y conciliación de pautas.

