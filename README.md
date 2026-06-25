# Garaje Clásico — Registro y Gestión de Coches Clásicos

Aplicación web privada para gestionar una colección de coches clásicos: catálogo visual,
historial de mantenimiento, calendario de eventos/rallies y sistema de avisos (ITV, seguro,
impuesto, cambios de aceite).

## Stack

- **Frontend:** React + Vite + Tailwind CSS (`/client`)
- **Backend:** Node.js + Express (`/server`)
- **Base de datos:** MySQL + Prisma ORM
- **Autenticación:** JWT (access + refresh token), roles `admin` / `viewer`
- **Almacenamiento de archivos:** disco local en `/uploads` (servido como estático)

## Requisitos previos

- Node.js 18+
- MySQL en marcha (local o remoto, p. ej. la base de datos MySQL incluida en tu hosting)

## 1. Configurar el backend

```bash
cd server
cp .env.example .env
```

Edita `.env` y rellena al menos:

- `DATABASE_URL` — cadena de conexión a tu MySQL, formato `mysql://usuario:password@host:3306/nombre_bd`
- `JWT_SECRET` y `JWT_REFRESH_SECRET` — cualquier cadena aleatoria larga

Instala dependencias y prepara la base de datos:

```bash
npm install
npx prisma migrate dev --name init
npm run seed
```

El seed crea:

- Usuario admin: `admin` / `admin1234`
- Usuario familia (solo lectura): `familia` / `familia1234`
- 3 coches de ejemplo (SEAT 600 D, Citroën 2CV, Alfa Romeo Spider Duetto) con mantenimiento y un evento

Arranca el servidor:

```bash
npm run dev
```

La API queda disponible en `http://localhost:4000`.

## 2. Configurar el frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

La app queda disponible en `http://localhost:5173` (con proxy a la API en `/api` y `/uploads`).

## Estructura de carpetas

```
/client          → React frontend
  /src
    /components  → Componentes reutilizables (Navbar, AlertBadge, ProtectedRoute…)
    /pages       → Dashboard, Catálogo, Ficha de coche, Eventos, Login
    /hooks       → useAuth (contexto de sesión)
    /api         → Cliente axios y llamadas a la API
/server          → Express backend
  /routes        → cars, maintenance, events, alerts, auth, dashboard
  /controllers
  /middleware    → auth JWT, subida de archivos (multer)
  /prisma        → schema.prisma + seed.js
/uploads         → Fotos y PDFs subidos (servido en /uploads)
```

## Despliegue en Hostinger (Node.js App Manager)

El panel "Aplicaciones Node.js" de Hostinger ejecuta **un único proceso/puerto** por app, así
que el frontend y el backend no se despliegan como dos servicios separados: el frontend se
compila a estáticos y el propio Express los sirve.

`server/index.js` ya sirve `client/dist` automáticamente cuando existe (rutas que no empiezan
por `/api` ni `/uploads` devuelven el `index.html` del frontend compilado), así que no hay que
tocar código — solo seguir estos pasos:

1. Crea la base de datos MySQL desde hPanel y copia su `DATABASE_URL`.
2. En local, compila el frontend:
   ```bash
   cd client
   npm install
   npm run build
   ```
   Esto genera `client/dist`. **No definas `VITE_API_URL`** para este build de producción —
   al dejarlo vacío, el frontend llama a la API por ruta relativa (mismo dominio que el backend).
3. Sube todo el proyecto al servidor (Git o gestor de archivos de hPanel), incluyendo
   `client/dist` ya compilado.
4. En el servidor, instala las dependencias del backend:
   ```bash
   cd server
   npm install
   ```
5. En "Aplicaciones Node.js" de hPanel, crea la app señalando como entrypoint `server/index.js`
   y configura las variables de entorno (`DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`,
   `PORT`, etc.) desde el propio panel — usa secretos distintos a los de desarrollo local.
6. Ejecuta una vez, vía terminal SSH del panel:
   ```bash
   npx prisma migrate deploy
   npm run seed
   ```
7. Arranca/reinicia la app desde hPanel. La web y la API quedan servidas juntas en la URL
   que te asigne Hostinger (o tu dominio si lo has vinculado).

**Importante:** cambia las contraseñas del seed (`admin1234`, `familia1234`) en cuanto tengas
acceso, desde la propia app (Ajustes → Usuarios) — no las dejes con los valores de ejemplo en
un servidor accesible desde internet.

## Notas

- El **modo galería pública** ya está soportado a nivel de API: las rutas de lectura de
  coches (`GET /api/cars`, `GET /api/cars/:id`) funcionan sin token y ocultan automáticamente
  la valoración estimada cuando no hay un usuario `admin` autenticado.
- Las alertas de ITV, seguro, impuesto y cambio de aceite se recalculan automáticamente al
  cargar el dashboard y, además, una vez al día mediante un cron job (`node-cron`, 06:00).
- Para producción, sustituye el almacenamiento local en `/uploads` por Cloudinary u otro
  proveedor (variables `CLOUDINARY_*` ya previstas en `.env.example`) y despliega backend y
  frontend por separado (Railway/Render para la API + Postgres, Vercel/Netlify o el mismo
  servidor para el frontend estático tras `npm run build`).
