# VadaCorp

Aplicación de gestión con backend Express/TypeScript y frontend Next.js. El modo DEMO está activado localmente y permite recorrer las pantallas sin PostgreSQL ni credenciales de Google o Mapbox.

## Requisitos

- Node.js 20 LTS o posterior.
- npm.

## Instalar

Desde la raíz del proyecto, instala cada paquete:

```powershell
Push-Location backend-vadacorp
npm install
Pop-Location

Push-Location frontent-vadacorp
npm install
Pop-Location
```

## Ejecutar en modo DEMO

El backend usa `backend-vadacorp/.env` y el frontend usa `frontent-vadacorp/.env.local`. Ambos están ignorados por Git. En DEMO, el proxy Next responde con datos locales y Express omite los routers que acceden a Prisma.

Terminal 1:

```powershell
cd backend-vadacorp
npm run dev
```

Terminal 2:

```powershell
cd frontent-vadacorp
npm run dev
```

Abre `http://localhost:3000`. Las cuentas ficticias son:

- Administrador: `admin@demo.local` / `demo123`
- Vendedor: `vendedor@demo.local` / `demo123`

Las mutaciones demo no escriben en PostgreSQL. El autocomplete usa opciones locales y el mapa/ruteo muestra una vista simulada si no hay token Mapbox.

## Variables de entorno

Backend: `DEMO_MODE`, `PORT`, `FRONTEND_URL`, `DATABASE_URL`, `JWT_SECRET`, `COOKIE_SECRET` y `GOOGLE_API_KEY`.

Frontend: `DEMO_MODE`, `NEXT_PUBLIC_DEMO_MODE`, `NEXT_PUBLIC_API_URL` y `NEXT_PUBLIC_MAPBOX_TOKEN`.

Las plantillas están en `backend-vadacorp/.env.example` y `frontent-vadacorp/.env.example`. No pongas credenciales reales en archivos versionados.

## Desactivar DEMO

En `backend-vadacorp/.env`, configura `DEMO_MODE=false` y una `DATABASE_URL` PostgreSQL válida, además de secretos propios. En `frontent-vadacorp/.env.local`, configura `DEMO_MODE=false`, `NEXT_PUBLIC_DEMO_MODE=false` y `NEXT_PUBLIC_API_URL=http://localhost:3001`. Añade tus claves propias de Google o Mapbox solo si vas a usar esas integraciones. Reinicia ambos servidores.

El backend activa DEMO automáticamente si `DATABASE_URL` está vacía o contiene un placeholder. Para operar contra PostgreSQL, la URL debe ser válida y `DEMO_MODE` debe estar en `false`.

## Código temporal de DEMO

Los bloques nuevos de demo están identificados con `[DEMO TEMPORAL]`. Al conectar servicios reales, elimina/revierte:

- `backend-vadacorp/src/demo/demoRouter.ts`
- `backend-vadacorp/src/index.ts`: detección `DEMO_MODE` y montaje condicional del router demo.
- `frontent-vadacorp/src/demo/mockApi.ts`
- `frontent-vadacorp/src/app/api/[...path]/route.ts`: desvío del proxy en DEMO y fallback local de `API_URL`.
- `frontent-vadacorp/src/components/ui/AutoCompleteInput.tsx`: sugerencias locales sin Mapbox.
- `frontent-vadacorp/src/app/vendedor/ruteo/page.tsx`: ruta simulada y placeholder del mapa.
- `backend-vadacorp/src/utils/geocoding.ts`: coordenadas aproximadas sin Google Geocoding.
- `backend-vadacorp/.env`, `frontent-vadacorp/.env.local` y las banderas DEMO de ambos `.env.example`.
- Este README, si la documentación del proyecto se reemplaza por otra guía.

Las cuentas de muestra y los datos de las listas están definidos en los dos módulos de mocks.