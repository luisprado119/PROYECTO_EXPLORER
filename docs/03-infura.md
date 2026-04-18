# 03 — Alta en el provider (Infura / QuickNode)

> Estado: **Completado**

## Objetivo

Tener una cuenta en un **provider externo de Ethereum** (en este proyecto usamos **[Infura](https://infura.io/)**, pero **[QuickNode](https://www.quicknode.com/)** es una alternativa válida y perfectamente intercambiable), un proyecto con acceso a **Ethereum Mainnet** y la **URL HTTPS** del endpoint guardada en el backend como `PROVIDER_URL`, sin exponer la clave en el repositorio.

## Requisitos previos

- Paso [02](./02-backend-express.md) completado (carpeta `backend/` operativa).

## Provider elegido

En este proyecto se usa **Infura**, pero el backend funciona exactamente igual con **QuickNode** u otro provider compatible JSON-RPC HTTPS. Solo cambia el valor de `PROVIDER_URL` en `.env`; el código no necesita modificarse.

| Provider | URL típica (Mainnet) | Dónde se obtiene |
|---|---|---|
| **Infura** | `https://mainnet.infura.io/v3/<PROJECT_ID>` | Panel Infura → tu proyecto → "Active Endpoint" → Ethereum Mainnet → HTTPS. |
| **QuickNode** | `https://<SUBDOMINIO>.quiknode.pro/<TOKEN>/` | Panel QuickNode → "Endpoints" → "HTTP Provider". |

### Ventajas e inconvenientes

| Aspecto | Infura | QuickNode |
|---|---|---|
| Plan gratuito | Sí (con límite diario de peticiones). | Sí (prueba limitada). |
| Redes | Ethereum + L2s / testnets. | Multichain muy amplio. |
| Latencia / velocidad | Muy buena. | Muy buena; suele destacar en uncached calls. |
| Add-ons / APIs extra | NFT API, ITX, etc. | Marketplace de add-ons. |

> En cualquier momento puedes cambiar de provider: basta con actualizar el valor de `PROVIDER_URL` en `backend/.env`. El código del backend no distingue entre uno u otro.

## Pasos realizados (Infura)

1. Registro en <https://infura.io/> y acceso al panel.
2. Creación de un proyecto con API Web3 / Ethereum.
3. Selección de la red **Ethereum Mainnet**.
4. Copia del endpoint **HTTPS** (formato típico: `https://mainnet.infura.io/v3/<PROJECT_ID>`).

## Pasos equivalentes si se usa QuickNode

1. Registro en <https://www.quicknode.com/> y creación del primer **endpoint**.
2. Elegir **Ethereum** → **Mainnet**.
3. En la pantalla del endpoint, copiar el valor de **HTTP Provider** (formato típico `https://<subdominio>.quiknode.pro/<TOKEN>/`).
4. Pegarlo en `PROVIDER_URL` del `.env` del backend.

## Secuencia de capturas (`docs/images/`)

Las capturas del proceso se nombran con prefijo **`03-infura-NN`** (o `03-quicknode-NN` si documentas también QuickNode), para mantener el orden dentro del paso 03:

| Orden | Archivo | Contenido |
|---|---|---|
| 01 | [`03-infura-01.png`](./images/03-infura-01.png) | Panel Infura / proyecto Ethereum Mainnet (captura aportada). |

> Si más adelante añades más pantallas (por ejemplo solo el endpoint, la creación del proyecto o el panel de QuickNode), usa **`03-infura-02.png`**, **`03-quicknode-01.png`**, etc., y actualiza esta tabla.

### Vista en la documentación

![Paso 03 — captura 01 Infura](./images/03-infura-01.png)

## Comandos ejecutados (backend)

Se instaló `dotenv` para cargar variables desde `backend/.env` al arrancar:

```bash
cd backend
yarn add dotenv
```

## Paquetes instalados

| Paquete | Versión | Uso |
|---|---|---|
| `dotenv` | ^17.4.2 | Cargar `PROVIDER_URL` y `PORT` desde `.env`. |

## Ficheros de entorno

### `backend/.env.example` (sí se sube al repo)

Plantilla sin secretos reales. Descomenta solo la línea del provider que vayas a usar:

```env
# Usa UNA de estas líneas según el provider elegido.

# Infura (recomendado en este proyecto):
PROVIDER_URL=https://mainnet.infura.io/v3/TU_PROJECT_ID

# QuickNode (alternativa válida):
# PROVIDER_URL=https://TU_SUBDOMINIO.quiknode.pro/TU_TOKEN/

PORT=3000
```

### `backend/.env` (no se sube al repo)

Ya está creado en local y aparece en `backend/.gitignore`. Debes **pegar tu URL HTTPS** en `PROVIDER_URL` (sin comillas). El valor puede ser el de Infura o el de QuickNode indistintamente.

**Importante:** no compartas el Project ID / Token ni subas `.env` a un repositorio público.

## Cambios en el código (`backend/index.ts`)

- Se importa `dotenv/config` al inicio para cargar `.env` automáticamente.
- `PORT` se lee de `process.env.PORT` (por defecto `3000`).
- Al arrancar, el servidor indica en consola si detecta una `PROVIDER_URL` válida (HTTPS de Infura **o** QuickNode), sin imprimir la URL completa para no filtrar la clave.

## Validación

1. Edita `backend/.env` y pega tu `PROVIDER_URL` de Mainnet.
2. Arranca el backend:

   ```bash
   cd backend
   yarn dev
   ```

3. En consola debe aparecer `PROVIDER_URL (HTTPS) detectada` si la URL es correcta.

> _Si quieres dejar constancia visual extra, añade `docs/images/03-infura-02.png` (por ejemplo solo la fila del endpoint HTTPS) o `docs/images/03-quicknode-01.png` si también documentas QuickNode._

## Incidencias y soluciones

- Ninguna registrada en este paso.

## Checklist

- [x] Cuenta creada en el provider (Infura en este caso; QuickNode habría valido igual).
- [x] Proyecto con **Ethereum Mainnet** y endpoint HTTPS disponible.
- [x] Captura renombrada y ubicada en `docs/images/03-infura-01.png`.
- [x] `dotenv` instalado y cargado en `index.ts`.
- [x] `backend/.env.example` creado (plantilla segura con ambos providers documentados).
- [x] `backend/.env` creado para pegar la URL (ignorado por git).
- [x] `backend/.gitignore` ya incluye `.env`.
- [x] `PROVIDER_URL` pegada en `backend/.env` local.
- [x] Arranque validado: consola imprime `PROVIDER_URL (HTTPS) detectada`.

## Siguiente paso

[04 — Rutas del backend con web3](./04-rutas-web3.md)
