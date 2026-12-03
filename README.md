# OpenBook

OpenBook es un sitio para consultar libros de una biblioteca publica, Open Library.
Tiene un catalogo con millones de libros (Según la misma Open Library) de los cuales hay mas de 2 millones
que permiten lectura online, en OpenBook podes consultarlos, guardarlos en tu biblioteca, puntuarlos y agregarle una nota personal, y si están disponibles para leer online, podes leerlo sin salir del sitio

app-openbook.netlify.app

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

URL: proximamente

Las variables `VITE_*` se incorporan en tiempo de build, así que deben estar definidas antes de `npm run build`.

## IA 

Estuvo presente, bug fixes, sugerencias de estilos, errores de sintaxis y lógica (evitando que llegue al burnout basicamente), nada generado al azar

## Que quedó fuera

Capas de servicio y repositorio desde el comienzo, por los tiempos tuve que omitir algunas cosas que despues de una revisión de proyectos anteriores no me parecieron vitales para este.
