# 04 — Rutas del backend con web3

> Estado: **Completado**

## Objetivo

Incorporar la librería **web3** al backend, crear el **provider** a partir de `PROVIDER_URL` y exponer rutas asíncronas que consulten Ethereum:

- `GET /getBlock/:number` — bloque por número o `latest` (con transacciones expandidas).
- `GET /getTx/:hash` — transacción por hash.
- `GET /getBalance/:address` — saldo de una cuenta en `wei` y `ETH`.
- `GET /latestBlock` — helper: número del último bloque + bloque completo.

Todas las rutas manejan errores (400/404/500) y se pueden probar con `curl` o con el archivo [`backend/requests.http`](../backend/requests.http) para **REST Client**.

## Requisitos previos

- Pasos [02](./02-backend-express.md) y [03](./03-infura.md) completados.
- `PROVIDER_URL` pegada en `backend/.env` (Infura o QuickNode).

## Comandos ejecutados

```bash
cd backend
yarn add web3
```

> `dotenv` ya se instaló en el paso [03](./03-infura.md).

## Paquetes instalados

| Paquete | Versión | Uso |
|---|---|---|
| `web3` | ^4.16.0 | API oficial de Ethereum: proveedor JSON-RPC, tipos, utilidades. |

## Cambios en el código

### Importación en TypeScript (vs `require` de CommonJS)

En clase se suele mostrar:

```js
const Web3 = require('web3')
```

En el backend TS / ESM el equivalente es:

```ts
import { Web3 } from 'web3'
```

Funcionalmente es idéntico; `Web3` sigue siendo la clase que instanciamos con el provider.

### Provider + serialización BigInt

Patch global para serializar `BigInt` como string (si no, `JSON.stringify` lanza `TypeError`):

```ts
;(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function () {
  return this.toString()
}

const web3 = new Web3(PROVIDER_URL)
```

### Helper de errores (404 vs 500)

Detecta errores "not found" provenientes de web3 y los convierte en `404` en vez de `500`:

```ts
function isNotFoundError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /not\s+found/i.test(message)
}

function handleError(res: Response, error: unknown, notFoundMsg: string): void {
  if (isNotFoundError(error)) {
    res.status(404).json({ ok: false, error: notFoundMsg })
    return
  }
  const message = error instanceof Error ? error.message : 'Error desconocido'
  res.status(500).json({ ok: false, error: message })
}
```

### Rutas

```ts
// Bloque por número (o 'latest'), con transacciones expandidas.
app.get('/getBlock/:number', async (req, res) => {
  try {
    const raw = String(req.params.number)
    const isLatest = raw === 'latest'
    if (!isLatest && !/^\d+$/.test(raw)) {
      res.status(400).json({ ok: false, error: 'Número de bloque inválido…' })
      return
    }
    const identifier = isLatest ? 'latest' : Number(raw)
    const block = await web3.eth.getBlock(identifier, true)
    if (!block) {
      res.status(404).json({ ok: false, error: 'Bloque no encontrado' })
      return
    }
    res.json(block)
  } catch (error) {
    handleError(res, error, 'Bloque no encontrado')
  }
})

// Transacción por hash.
app.get('/getTx/:hash', async (req, res) => {
  try {
    const hash = String(req.params.hash)
    if (!/^0x[a-fA-F0-9]{64}$/.test(hash)) {
      res.status(400).json({ ok: false, error: 'Hash inválido…' })
      return
    }
    const tx = await web3.eth.getTransaction(hash)
    if (!tx) {
      res.status(404).json({ ok: false, error: 'Transacción no encontrada' })
      return
    }
    res.json(tx)
  } catch (error) {
    handleError(res, error, 'Transacción no encontrada')
  }
})

// Balance en wei + conversión a ETH.
app.get('/getBalance/:address', async (req, res) => {
  try {
    const address = String(req.params.address)
    if (!web3.utils.isAddress(address)) {
      res.status(400).json({ ok: false, error: 'Address inválida' })
      return
    }
    const wei = await web3.eth.getBalance(address)
    const eth = web3.utils.fromWei(wei, 'ether')
    res.json({ address, wei: wei.toString(), eth })
  } catch (error) {
    handleError(res, error, 'Cuenta no encontrada')
  }
})
```

### Notas técnicas

- **`async/await`**: todas las llamadas a `web3.eth.*` devuelven `Promise`.
- **`getBlock(id, true)`**: el `true` expande las transacciones (no sólo hashes).
- **`web3.utils.isAddress(...)`**: valida formato y checksum.
- **`fromWei(wei, 'ether')`**: convierte unidades de wei a ether como string.
- **Cast `String(req.params.x)`**: Express 5 tipa los params como `string | string[]` (soporte multi-param con `;`); casteamos a `string` porque después validamos con regex o con `isAddress`.

### Log de arranque con el último bloque

Al arrancar, imprime el número del último bloque y un enlace a Etherscan:

```text
Servidor escuchando en http://localhost:3000
PROVIDER_URL (Infura HTTPS) detectada
Último bloque disponible: 24903882
  Compara en: https://etherscan.io/block/24903882
```

## Cómo probar

### Opción A — `curl`

```bash
curl http://localhost:3000/getBlock/latest
curl http://localhost:3000/getBlock/18000000
curl http://localhost:3000/getTx/0xeda5c9aa795d7a9a8a9d5fc1a4135b9345edf7aadd0cbf68586952818a61a903
curl http://localhost:3000/getBalance/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
```

En **PowerShell** usa `curl.exe` en vez de `curl`.

### Opción B — REST Client (recomendada)

Abre `backend/requests.http` y pulsa "Send Request" en cada bloque. El archivo ya contiene:

- Casos válidos (bloque latest, bloque histórico, tx real, balance de Vitalik).
- Casos de error (400/404) para verificar validaciones.

Extensión recomendada: [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client). Cursor la sugerirá gracias a `.vscode/extensions.json`.

## Resultados reales de las pruebas

| # | Caso | Status | Resumen |
|---|---|---|---|
| 1 | `GET /getBlock/latest` | 200 | Bloque actual con ~100-500 tx. |
| 2 | `GET /getBlock/18000000` | 200 | Bloque histórico, 94 tx. |
| 3 | `GET /getBlock/abc` | **400** | `Número de bloque inválido…` |
| 4 | `GET /getTx/<hash real>` | 200 | Tx decodificada (from, to, value, gas). |
| 5 | `GET /getTx/0x1234` | **400** | `Hash inválido…` |
| 6 | `GET /getTx/0x0000…0000` | **404** | `Transacción no encontrada` |
| 7 | `GET /getBalance/0xd8dA…96045` (Vitalik) | 200 | `eth=1.329…` |
| 8 | `GET /getBalance/no-es-una-address` | **400** | `Address inválida` |

> _Capturas pendientes: `docs/images/04-curl-block.png`, `docs/images/04-curl-tx.png`, `docs/images/04-curl-balance.png` (o equivalentes con REST Client: `04-rest-block.png`, etc.)._

## Cómo comparar con Etherscan

[Etherscan](https://etherscan.io/) es un explorador público. Sirve como "fuente de verdad" para verificar que nuestro backend habla con la misma cadena (Mainnet) y devuelve datos consistentes:

| Campo devuelto por el backend | Dónde verlo en Etherscan |
|---|---|
| `block.number` / `block.hash` | Encabezado del bloque. |
| `block.miner` | "Fee Recipient" / "Validator". |
| `block.transactions.length` | Pestaña **Transactions**. |
| `block.timestamp` | Fila "Timestamp". |
| `tx.from`, `tx.to`, `tx.value` | Vista de la transacción. |
| `balance.eth` | Sección "Balance" de la address. |

Enlaces directos:

- `https://etherscan.io/block/<NUMERO>`
- `https://etherscan.io/tx/<HASH>`
- `https://etherscan.io/address/<ADDRESS>`

## Incidencias y soluciones

- **`JSON.stringify` de BigInt lanzaba `TypeError: Do not know how to serialize a BigInt`.**
  Solución: patch global `BigInt.prototype.toJSON = function () { return this.toString() }`.

- **Express 5 tipa `req.params.<x>` como `string | string[]`**, lo que rompe el typecheck al pasarlos a web3.
  Solución: `String(req.params.x)` antes de validar.

- **Transacción inexistente devolvía 500** (`Transaction not found` viene como excepción, no como `null`).
  Solución: helper `handleError` que detecta `/not\s+found/i` y responde 404.

## Checklist

- [x] `web3` instalado (v4.16.0).
- [x] `new Web3(PROVIDER_URL)` creado desde la variable de entorno.
- [x] Serialización de BigInt resuelta globalmente.
- [x] Ruta `/latestBlock` con `async/await`.
- [x] Ruta `/getBlock/:number` (acepta `latest`).
- [x] Ruta `/getTx/:hash` con validación.
- [x] Ruta `/getBalance/:address` con validación y conversión a ETH.
- [x] Manejo de errores 400 / 404 / 500.
- [x] `backend/requests.http` actualizado con casos válidos y de error.
- [x] Probado con REST Client y `curl`; resultados coherentes con Etherscan.
- [ ] Capturas en `docs/images/` (`04-rest-block.png`, `04-rest-tx.png`, `04-rest-balance.png`).

## Siguiente paso

[05 — Router en el frontend](./05-frontend-router.md)
