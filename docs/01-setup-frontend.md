# 01 — Setup del frontend (Vite + React + TypeScript)

## Objetivo

Crear el proyecto base del frontend con **Vite + React + TypeScript** dentro de la carpeta `frontend/` y dejarlo como un **lienzo en blanco**, listo para ir construyendo encima.

## Requisitos previos

- Node.js 18+ instalado (`node --version`).
- Yarn instalado (`yarn --version`).

Versiones utilizadas en este proyecto:

| Herramienta | Versión |
|---|---|
| Node.js | 22.20.0 |
| Yarn | 1.22.22 |

## Comandos ejecutados

Desde la raíz del proyecto `PROYECTO_EXPLORER/`:

```bash
yarn create vite frontend --template react-ts
cd frontend
yarn
```

Para arrancar el servidor de desarrollo (no es obligatorio en este paso, pero sirve para validar):

```bash
yarn dev
```

Vite expone la app por defecto en <http://localhost:5173>.

## Paquetes instalados

Los que vienen por defecto en la plantilla `react-ts` de Vite (`package.json` del frontend):

- `react`
- `react-dom`
- `typescript`
- `vite`
- `@vitejs/plugin-react`
- `eslint` y plugins asociados

No se han añadido dependencias extra en este paso.

## Limpieza del proyecto base

Para dejar un lienzo en blanco se hizo lo siguiente:

### Ficheros eliminados

- `frontend/src/assets/` (logos `react.svg`, `vite.svg`, `hero.png`).
- `frontend/public/favicon.svg`
- `frontend/public/icons.svg`
- `frontend/README.md` (el autogenerado por Vite; la documentación vive en la raíz).

### Ficheros vaciados

- `frontend/src/App.css`
- `frontend/src/index.css`

### `frontend/src/App.tsx`

Reducido a un componente mínimo:

```tsx
function App() {
  return (
    <div>
      <h1>Proyecto Explorer</h1>
    </div>
  )
}

export default App
```

### `frontend/index.html`

Simplificado (quitado el favicon y ajustado título e idioma):

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Proyecto Explorer</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `frontend/src/main.tsx`

Queda tal cual lo genera Vite:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

## Estado del árbol tras la limpieza

```
frontend/
├── index.html
├── eslint.config.js
├── package.json
├── yarn.lock
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── public/               (vacío)
└── src/
    ├── App.css           (vacío)
    ├── App.tsx           (componente mínimo)
    ├── index.css         (vacío)
    └── main.tsx
```

## Validación

Se ejecutó `yarn build` en `frontend/` y compiló sin errores:

```text
vite v8.0.8 building client environment for production...
✓ 16 modules transformed.
✓ built in 282ms
Done in 3.70s.
```

> _Captura pendiente de añadir: `docs/images/01-vite-ok.png` (la pantalla del navegador en `localhost:5173` mostrando el `h1` "Proyecto Explorer")._

## Incidencias y soluciones

- Ninguna destacable.

## Checklist

- [x] Proyecto `frontend/` creado con `yarn create vite ... --template react-ts`.
- [x] Dependencias instaladas con `yarn`.
- [x] Assets y componentes de ejemplo eliminados.
- [x] `App.tsx`, `App.css`, `index.css`, `index.html` limpios.
- [x] Build de producción pasa sin errores.
- [ ] Captura de la app en `localhost:5173` añadida a `docs/images/`.
