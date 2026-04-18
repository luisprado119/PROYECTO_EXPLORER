# 02 — Creación del backend con Express

> Estado: **Completado**

## Objetivo

Crear la carpeta `backend/` con un proyecto Node.js que expondrá una API HTTP con Express escrito en **TypeScript** (`index.ts`). En este paso solo se prepara el esqueleto y se valida que Express funciona; el acceso a Ethereum se añade en el paso [04](./04-rutas-web3.md).

## Requisitos previos

- Paso [01](./01-setup-frontend.md) completado.
- Node.js y Yarn instalados.

## Decisiones tomadas

- **TypeScript en el backend**: así mantenemos el mismo lenguaje que en el frontend y aprovechamos los tipos de Express.
- **Ejecutor: [`tsx`](https://github.com/privatenumber/tsx)**: permite ejecutar ficheros `.ts` sin paso de compilación previo, con `watch` para recarga automática. Más simple que configurar `ts-node` o compilar con `tsc`.
- **Puerto fijo `3000`**: más adelante (paso 03) lo llevaremos a una variable de entorno junto con `PROVIDER_URL`.

## Comandos ejecutados

Desde la raíz del proyecto `PROYECTO_EXPLORER/`:

```bash
mkdir backend
cd backend
yarn init -y
yarn add express
yarn add -D typescript @types/node @types/express tsx
```

## Paquetes instalados

### Dependencias (`dependencies`)

| Paquete | Versión | Uso |
|---|---|---|
| `express` | ^5.2.1 | Servidor HTTP y enrutado. |

### Dependencias de desarrollo (`devDependencies`)

| Paquete | Versión | Uso |
|---|---|---|
| `typescript` | ^6.0.3 | Compilador y soporte de tipos. |
| `@types/node` | ^25.6.0 | Tipos de Node.js. |
| `@types/express` | ^5.0.6 | Tipos de Express. |
| `tsx` | ^4.21.0 | Ejecutar `.ts` en desarrollo con recarga automática. |

## Ficheros creados

### `backend/package.json`

Se añadieron los scripts `dev`, `start` y `typecheck`, y se apuntó `main` a `index.ts`:

```json
{
  "name": "backend",
  "version": "1.0.0",
  "main": "index.ts",
  "license": "MIT",
  "scripts": {
    "dev": "tsx watch index.ts",
    "start": "tsx index.ts",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "express": "^5.2.1"
  },
  "devDependencies": {
    "@types/express": "^5.0.6",
    "@types/node": "^25.6.0",
    "tsx": "^4.21.0",
    "typescript": "^6.0.3"
  }
}
```

### `backend/tsconfig.json`

Configuración mínima para un backend ESM moderno. `noEmit: true` porque a quien compila es `tsx` en runtime; `tsc` solo lo usamos para hacer `typecheck`.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "allowImportingTsExtensions": false,
    "noEmit": true,
    "types": ["node"]
  },
  "include": ["*.ts"]
}
```

### `backend/index.ts`

Servidor Express mínimo con dos rutas de prueba:

```ts
import express, { type Request, type Response } from 'express'

const app = express()
const PORT = 3000

app.get('/', (_req: Request, res: Response) => {
  res.send('Proyecto Explorer backend funcionando')
})

app.get('/ping', (_req: Request, res: Response) => {
  res.json({ ok: true, message: 'pong' })
})

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`)
})
```

### `backend/.gitignore`

```gitignore
node_modules/
.env
dist/
*.log
```

## Cómo arrancarlo

```bash
cd backend
yarn start        # Arranca una sola vez
# o
yarn dev          # Arranca con recarga automática al guardar cambios
```

Parar el servidor: `Ctrl + C` en la terminal donde corre.

## Validación

1. **Typecheck:**

   ```bash
   yarn typecheck
   ```

   Salida: sin errores.

2. **Arranque del servidor (`yarn start`):** imprime en consola:

   ```text
   Servidor escuchando en http://localhost:3000
   ```

3. **Rutas probadas con `curl`:**

   ```bash
   curl http://localhost:3000/
   # → Proyecto Explorer backend funcionando

   curl http://localhost:3000/ping
   # → {"ok":true,"message":"pong"}
   ```

> _Captura pendiente de añadir: `docs/images/02-express-ok.png` (terminal mostrando `yarn start` + respuesta de las dos rutas)._

## Incidencias y soluciones

- Ninguna destacable. `yarn init -y` muestra un aviso sobre `license` del `package.json` raíz del usuario; no afecta al proyecto.

## Checklist

- [x] Carpeta `backend/` creada.
- [x] `package.json` generado con `yarn init -y`.
- [x] `express` instalado (v5.2.1).
- [x] TypeScript, `@types/node`, `@types/express` y `tsx` instalados como dev deps.
- [x] `tsconfig.json` creado.
- [x] `index.ts` creado con dos rutas de prueba (`/` y `/ping`).
- [x] Scripts `dev`, `start` y `typecheck` añadidos al `package.json`.
- [x] `typecheck` pasa sin errores.
- [x] Rutas probadas con `curl` y responden correctamente.
- [ ] Captura añadida a `docs/images/02-express-ok.png`.

## Siguiente paso

[03 — Alta en Infura](./03-infura.md)
