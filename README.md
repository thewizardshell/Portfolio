# Portafolio de Vicente Roa

Sitio estático hecho con Astro, publicado en [vctroa.cl](https://vctroa.cl).

## Desarrollo

```sh
npm install
npm run dev
```

## Datos

El contenido de la página vive en `src/data`:

| Archivo | Contenido |
| --- | --- |
| `site.json` | URL, títulos y descripciones para buscadores |
| `profile.json` | Nombre, cargo, ubicación y "Sobre mí" |
| `navigation.json` | Enlaces de la cabecera y del menú |
| `projects.json` | Proyectos: `featured`, `main` y `more` |
| `experience.json` | Experiencia laboral |
| `education.json` | Educación |
| `technologies.json` | Lenguajes y herramientas |
| `services.json` | Consultoría y servicios |
| `contact.json` | Textos y destino del formulario |
| `social.json` | Redes |

Los proyectos con `tagline` aparecen en el índice de la portada.

Las imágenes se nombran en los JSON y se guardan en `src/assets/projects` y `src/assets/logos`, en formato WebP. Los íconos son los SVG de `src/assets/icons`, nombrados sin extensión.

## Blog

Cada artículo es un archivo `.mdx` en `src/content/blog`. El nombre del archivo es su URL.

```yaml
---
title: "Título"
description: "Resumen para la lista y los buscadores"
date: 2026-01-21
updated: 2026-02-01 # opcional
tags: ["Go", "open source"]
readingTime: 3
cover: copiloto
coverAlt: "Descripción de la portada"
note: "Nota al pie" # opcional
---
```

`cover` elige la ilustración animada: `tentaculos`, `rana`, `grafo`, `copiloto`, `gancho`, `capas`, `rastro`, `reparto`, `ventanas`, `lupa` o `terminal`. Cada una es una función de `COVERS`, en `src/scripts/covers.js`.

La imagen para compartir, el sitemap y los datos estructurados se generan a partir de estos campos.
