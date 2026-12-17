# Proyecto Full-Stack (Next.js + Node/Express + Prisma/PostgreSQL)

Aplicación web full-stack compuesta por un backend en Node.js/TypeScript (Express + Prisma) y un frontend en Next.js/React/TypeScript.

> **Estado actual:** código aislado para demostración. Las credenciales originales y conexiones externas fueron removidas/neutralizadas. Incluye un modo demo para visualizar la interfaz sin servicios externos.

---

## Estructura del proyecto

- `backend-vadacorp/` — API REST, autenticación JWT/cookies, Prisma/PostgreSQL.
- `frontend-vadacorp/` — Aplicación Next.js (mapas, rutas, autocompletado, paneles).

---

## Requisitos previos

- Node.js 18+ y npm
- PostgreSQL (solo para modo real; no obligatorio para modo demo)
- Cuentas/API keys propias si se conectan servicios externos:
  - Mapbox (`NEXT_PUBLIC_MAPBOX_TOKEN`)
  - Google Geocoding (`GOOGLE_API_KEY`)

---

## Instalación

```bash
# Backend
cd backend-vadacorp
npm install

# Frontend
cd ../frontend-vadacorp
npm install