# OpenBook - Frontend

Aplicación web de OpenBook, construida con React, Vite y Tailwind CSS.

## Requisitos

- Node.js 20 o superior

## Configuración

Copiá `.env.example` a `.env` y completá las variables:

- `VITE_API_URL`: URL base del backend (por ejemplo `http://localhost:4000`).
- `VITE_OPEN_LIBRARY_URL`: endpoint de búsqueda de Open Library.

El backend está en: https://github.com/Valezk98/OpenBook---Back

## Ejecución

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev`: servidor de desarrollo.
- `npm run build`: build de producción.
- `npm run preview`: previsualizar el build.
- `npm run lint`: análisis con ESLint.

## Deploy

Las variables `VITE_*` se incorporan en tiempo de build, así que deben estar definidas antes de `npm run build`.
