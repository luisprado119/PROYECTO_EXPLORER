# Bitácora del Proyecto Explorer

Esta carpeta contiene la documentación paso a paso del proyecto. Cada archivo describe una fase concreta: objetivo, comandos ejecutados, paquetes instalados, fragmentos de código relevantes, capturas de pantalla y cualquier incidencia con su solución.

> Las imágenes compartidas (como el esquema general) están en [`../assets/images/`](../assets/images/). Las capturas específicas de cada paso se guardan en [`./images/`](./images/) con prefijo **`NN-tema-...`** donde `NN` es el número del documento (por ejemplo `03-infura-01.png`, `03-infura-02.png`, `04-curl-block.png`).

## Índice

| # | Fase | Documento | Estado |
|---|---|---|---|
| 01 | Setup del frontend (Vite + React + TS) | [01-setup-frontend.md](./01-setup-frontend.md) | Completado |
| 02 | Creación del backend con Express | [02-backend-express.md](./02-backend-express.md) | Completado |
| 03 | Alta en el provider (Infura / QuickNode) | [03-infura.md](./03-infura.md) | Completado |
| 04 | Rutas del backend con web3 | [04-rutas-web3.md](./04-rutas-web3.md) | Completado |
| 05 | Router en el frontend | [05-frontend-router.md](./05-frontend-router.md) | Completado |
| 06 | Formulario de búsqueda | [06-formulario.md](./06-formulario.md) | Completado |
| 07 | React Query + CORS | [07-react-query-cors.md](./07-react-query-cors.md) | Completado |
| 08 | Componentes Balance / Tx / Bloque | [08-componentes.md](./08-componentes.md) | Completado |
| 09 | Formateo de datos | [09-formateo-datos.md](./09-formateo-datos.md) | Completado |
| 10 | Enlaces entre vistas | [10-enlaces-vistas.md](./10-enlaces-vistas.md) | Completado |
| 99 | Conclusión | [99-conclusion.md](./99-conclusion.md) | Completado |

## Plantilla de cada paso

Cada documento sigue la misma estructura para que sea fácil de leer y revisar:

1. **Objetivo** — qué se busca conseguir en este paso.
2. **Requisitos previos** — qué debe estar hecho antes.
3. **Comandos ejecutados** — tal cual se corrieron en la terminal.
4. **Paquetes instalados** — nombre y versión.
5. **Código relevante** — snippets o enlaces a los ficheros.
6. **Capturas** — resultado visual, errores o validaciones.
7. **Incidencias y soluciones** — problemas encontrados (opcional).
8. **Checklist** — lista para marcar el paso como completado.
