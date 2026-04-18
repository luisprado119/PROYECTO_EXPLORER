# 99 — Conclusión

> Estado: **Completado**

![Proyecto Explorer terminado](../assets/images/proyecto-final.png)

## Resumen

Se ha construido un **explorer mínimo de Ethereum Mainnet** compuesto por dos piezas independientes:

- **Backend** Node.js + Express (TypeScript, ejecutado con `tsx`) que habla con un provider externo (**Infura**, o alternativamente QuickNode) a través de la librería **`web3`**.
- **Frontend** React + Vite + TypeScript que consume ese backend mediante **React Query**, con rutas de **React Router** y un formulario que detecta automáticamente si la búsqueda es un bloque, una transacción o una address.

Objetivo conseguido: poder entrar en la aplicación, escribir un bloque / tx / address en la caja del header, y **navegar por la cadena** saltando de un bloque a sus transacciones y de cada transacción al balance de sus cuentas — con los datos formateados en ETH, gwei, timestamps legibles, etc.

## Stack final

| Capa | Tecnología |
|---|---|
| Provider | Infura (Ethereum Mainnet HTTPS JSON-RPC) |
| Backend | Node.js, Express 5, TypeScript, `tsx`, `web3@4`, `cors`, `dotenv` |
| Frontend | React 19, TypeScript, Vite, React Router 7, `@tanstack/react-query` 5 |
| Verificación externa | Etherscan |
| Herramientas | Yarn, REST Client (VS Code), curl, PowerShell |

Sin base de datos, sin autenticación, sin estado en servidor. Todo el "estado" es la caché de React Query en el cliente.

## Lo que hicimos, fase por fase

| # | Fase | Resultado |
|---|---|---|
| [01](./01-setup-frontend.md) | Setup frontend | Plantilla Vite + React + TS limpia, lista para crecer. |
| [02](./02-backend-express.md) | Backend Express | `yarn dev` (tsx watch) + `/` y `/ping` operativos. |
| [03](./03-infura.md) | Provider externo | Cuenta en Infura (QuickNode como alternativa), `PROVIDER_URL` en `.env`. |
| [04](./04-rutas-web3.md) | Rutas web3 | `/latestBlock`, `/getBlock/:n`, `/getTx/:h`, `/getBalance/:a` con 400/404/500 diferenciados. |
| [05](./05-frontend-router.md) | Router | `BrowserRouter` + layout + páginas placeholder + 404. |
| [06](./06-formulario.md) | Formulario | `detectQuery()` clasifica el input y `useNavigate()` dispara la ruta. |
| [07](./07-react-query-cors.md) | React Query + CORS | `QueryClientProvider`, cliente `api.ts` con `ApiError`, CORS en backend. |
| [08](./08-componentes.md) | Componentes | Split container/presentational: pages lanzan query, `XxxView` renderiza. |
| [09](./09-formateo-datos.md) | Formateo | `format.ts` con `BigInt` para ETH/gwei, timestamps, porcentajes, Etherscan. |
| [10](./10-enlaces-vistas.md) | Enlaces | `<Link>` SPA en block ↔ tx ↔ balance, caché aprovechada entre vistas. |

## Aprendizajes y decisiones que merece la pena conservar

### Ingeniería

- **`BigInt.prototype.toJSON`** (backend): una línea evita mil problemas al serializar respuestas de `web3@4` con `res.json()`.
- **Error handling uniforme**: `{ ok: false, error: "..." }` en JSON + distinguir `404` (no existe) de `500` (fallo del provider) hace que el cliente pueda mostrar mensajes útiles sin casos especiales.
- **Container / presentational**: el refactor del paso 08 no tenía impacto visible pero transformó el paso 09 en un *"solo toco los View"* en vez de tocar páginas, queries y render a la vez.
- **Función pura `detectQuery`** aislada del componente: facilita razonar sobre ella y probarla sin React.
- **React Router `<Link>` + React Query caché**: navegar bloque ↔ tx ↔ balance ↔ bloque es instantáneo al volver, sin código extra. Es el argumento más fuerte para preferir SPA aquí.

### Tipos y conversiones

- Todos los números de Ethereum llegan al frontend como **string decimal** (por el patch del BigInt). En lugar de parsearlos como `Number`, usamos `BigInt` para formatear wei → ETH y wei → gwei, manteniendo precisión infinita.
- Los tipos exactos (`BlockResponse`, `BlockTx`, `TxResponse`, `BalanceResponse`) en `lib/api.ts` son la *"fuente de verdad"* que conecta backend y frontend. Cambios futuros empiezan siempre ahí.

### Devex

- **`tsx watch`** en lugar de `nodemon + ts-node`: más rápido, menos piezas, configuración cero.
- **REST Client (`backend/requests.http`)**: probar la API sin salir del editor, versionado con el resto del código.
- **Etherscan como oráculo**: al arrancar el backend se imprime un enlace directo al último bloque para contrastar; es un hábito que detecta provider caído o de prueba equivocado al instante.
- **Bitácora en `docs/`** en vez de un `README` monstruoso: cada paso queda auto-contenido con su objetivo, comandos, código, incidencias y solución. El `README` raíz queda corto y navegable.

## Posibles extensiones

Ideas para seguir trabajando sobre esta base sin reescribir:

- **Top N transacciones por valor** en los últimos X bloques (endpoint nuevo en backend que recorre bloques, ordena y devuelve un ranking).
- **Historial de una address**: Infura no lo ofrece directamente, así que se necesitaría integrar Etherscan API (key gratuita) o indexar bloques manualmente.
- **Búsqueda por hash de bloque** además de por número (hoy `getBlock` de `web3` ya acepta hash; solo falta detectar el patrón `0x` + 64 hex como *"bloque"* en vez de *"tx"* antes de elegir la ruta).
- **Precio de ETH** encima del balance (CoinGecko / Alchemy) para mostrar también la equivalencia en USD/EUR.
- **Paginación** de transacciones dentro de un bloque (hoy mostramos las 10 primeras y un contador).
- **Identicons o ENS**: resolver `.eth` y pintar un avatar para addresses conocidas.
- **Métricas del gas** (gráfico del `baseFeePerGas` de los últimos N bloques).
- **Modo oscuro** (tenemos una paleta consistente; bastaría con variables CSS).
- **Tests** con Vitest + MSW para el frontend y `supertest` para el backend.
- **Deploy**: backend en Render/Railway/Fly, frontend en Vercel/Cloudflare Pages; en `VITE_API_URL` apuntar al backend desplegado y ajustar `CORS_ORIGINS`.

## Alternativas consideradas

- **Cliente local** (un nodo Ethereum propio con Geth/Erigon/Reth): perfectamente posible, pero el objetivo era **usar un provider externo** — es lo que un dev encuentra el 99% del tiempo, más barato en hardware y más rápido de arrancar.
- **Otros providers**: QuickNode (documentado como alternativa en el paso 03) y Alchemy funcionarían con un único cambio: sustituir `PROVIDER_URL` en `backend/.env`. La librería `web3` se encarga del resto.
- **Diferente librería**: `ethers` es igualmente válido; `web3` se elige por ser la que menciona el enunciado original.
- **Sin backend**: podríamos llamar a Infura directamente desde el navegador, pero eso **expondría el Project ID** en el bundle. Tener backend intermedio es la práctica correcta.

## Checklist final

- [x] Todas las fases (01–10) completadas y marcadas en índices.
- [x] Backend desplegable localmente con `yarn && yarn dev` (requiere `backend/.env`).
- [x] Frontend desplegable localmente con `yarn && yarn dev`.
- [x] `README.md` claro con esquema, stack, instrucciones y bitácora enlazada.
- [x] Bitácora (`docs/`) con un documento por fase, incluyendo incidencias resueltas.
- [x] Build de producción del frontend funciona (`yarn build`).
- [x] Typecheck del backend pasa (`yarn typecheck`).
- [x] API verificada con curl + REST Client + Etherscan.
- [x] Flujo end-to-end navegado manualmente en el navegador.
- [x] Capturas del flujo completo añadidas en `assets/images/` (home, bloque, transacción, balance).

## Comandos rápidos de recordatorio

```powershell
# Backend
cd backend
yarn
# Crear .env con PROVIDER_URL (ver backend/.env.example)
yarn dev          # tsx watch → recarga automática
yarn typecheck    # tsc --noEmit

# Frontend
cd frontend
yarn
# Opcional: copiar .env.example a .env para cambiar VITE_API_URL
yarn dev          # http://localhost:5173
yarn build        # tsc -b && vite build
```

## Cierre

Proyecto cerrado. Cumple los cinco puntos del plan original:

1. Exploramos la cadena de bloques de Ethereum. ✅
2. Aprendimos a usar un provider externo. ✅
3. Usamos la API `web3` para acceder a la información. ✅
4. Tenemos una aplicación React para interactuar. ✅
5. Tenemos una API Node.js que interactúa con el provider. ✅

Lo que le pedimos al provider (bloque con sus transacciones, transacción concreta, saldo de una cuenta) funciona end-to-end desde el header, con navegación interna entre las tres vistas y datos formateados de forma legible. Suficientemente pequeño como para que se entienda, suficientemente real como para ampliarlo.
