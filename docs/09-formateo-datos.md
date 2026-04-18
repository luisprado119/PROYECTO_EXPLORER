# 09 — Formateo de datos

> Estado: **Completado**

## Objetivo

Tomar los datos que llegan del backend (crudos, con todos los `BigInt` serializados como strings decimales) y presentarlos de forma legible: tablas clave/valor, ETH formateado, timestamps en fecha local, gas en gwei, hashes acortados y enlace a Etherscan.

Gracias al split del paso 08 (pages = container, views = presentational), todo el trabajo de este paso vive en **tres archivos de componentes** + una utilidad nueva. Las páginas y el fetching no se tocan.

## Requisitos previos

- Paso [08 — Componentes Balance / Tx / Bloque](./08-componentes.md) completado.

## Novedades

### 1. Tipos más precisos en `src/lib/api.ts`

Se añade `BlockTx` (transacción embebida en un bloque) y se detallan campos opcionales (nonce, gas, chainId…) para poder indexarlos desde las views sin castings.

```ts
export type BlockTx = {
  hash: string
  from: string
  to: string | null
  value: string
  gas?: string
  gasPrice?: string
  nonce?: string
  transactionIndex?: string
  [key: string]: unknown
}

export type BlockResponse = {
  number: string
  hash: string
  parentHash: string
  timestamp: string
  miner: string
  gasUsed: string
  gasLimit: string
  size?: string
  transactions: BlockTx[]
  [key: string]: unknown
}
```

### 2. Utilidades puras en `src/lib/format.ts`

Todas trabajan con `string` (porque el backend ya convierte `BigInt` a string) y, donde hace falta precisión infinita, convierten a `BigInt` internamente.

| Función | Propósito | Ejemplo |
|---|---|---|
| `shortenHex(hex, prefix?, suffix?)` | Acorta hashes / addresses. | `0xd8dA6BF2…6045` |
| `formatNumber(v)` | Separadores de millares (es-ES). | `12.345.678` |
| `formatWeiToEth(weiStr, maxDecimals=6)` | Conversión precisa con `BigInt`; recorta ceros finales. | `1,234567 ETH` |
| `formatGwei(weiStr)` | Igual, en gwei (gas prices). | `20,5 gwei` |
| `formatTimestamp(unixSecsStr)` | Fecha local + *hace X*. | `11/01/2024, 19:46:40 (hace 2 años)` |
| `relativeTimeFromNow(date)` | "hace 3 minutos", "hace 2 días", … | — |
| `gasUsagePercent(used, limit)` | `%` con 2 decimales usando BigInt. | `41.15%` |
| `etherscan.{block,tx,address}(id)` | URLs de Etherscan para cada tipo. | — |

#### Conversión wei → ETH sin perder precisión

No usamos `Number(wei) / 1e18` porque `Number` pierde precisión más allá de 2⁵³. La versión con `BigInt`:

```ts
const ONE_ETH = 10n ** 18n

export function formatWeiToEth(weiStr: string, maxDecimals = 6): string {
  const wei = BigInt(weiStr)
  const whole = wei / ONE_ETH
  const remainder = wei % ONE_ETH
  const decimalsFull = remainder.toString().padStart(18, '0')
  const decimalsTrimmed = decimalsFull.slice(0, maxDecimals).replace(/0+$/, '')
  const wholeFmt = whole.toLocaleString('es-ES')
  return decimalsTrimmed ? `${wholeFmt},${decimalsTrimmed} ETH` : `${wholeFmt} ETH`
}
```

### 3. Vistas rediseñadas

Cada view sigue el mismo patrón:

1. Tabla clave/valor (`<table class="data-table">`) con los campos principales.
2. Enlace externo a Etherscan.
3. `<details>` plegable con el JSON completo (para depurar sin saturar la UI).

#### `BlockView`

- Número del bloque (con `#` y separadores).
- Hash y hash del padre (monoespaciado, se rompen si no caben).
- Timestamp formateado + *hace X*.
- Miner.
- Gas usado `/` límite con porcentaje.
- Tamaño (si viene).
- Cuenta de transacciones.
- Enlace a Etherscan del bloque.
- Lista con las **primeras 10 transacciones** (`hash…`, from → to, valor en ETH) y un *"… y N transacciones más"* cuando hay más.
- `<details>` con el JSON completo.

#### `TxView`

- Hash, bloque (`#número + hash corto`).
- `from` y `to` (o *"— (creación de contrato)"* si `to === null`).
- Valor en ETH + wei crudo entre paréntesis.
- Nonce, gas límite, gas price (gwei), priority fee (EIP-1559), chain ID, posición dentro del bloque.
- Enlace a Etherscan de la tx.
- `<details>` con el JSON completo.

#### `BalanceView`

- Address monoespaciada.
- Balance en ETH (formateado con `formatWeiToEth` para usar la misma lógica que en el resto).
- Wei con separadores + wei crudo.
- Enlace a Etherscan de la address.
- `<details>` con el JSON completo.

## Estilos añadidos (`src/index.css`)

- `.data-table` — clave/valor con separadores sutiles, columna izquierda de 150 px.
- `.mono` y `.muted` — helpers de texto.
- `.tx-preview` y `.tx-list` — lista de transacciones del bloque (filas alternas).
- `.json-details` + `summary` — toggle azul para el JSON crudo.

## Validación

```bash
cd frontend
yarn build
```

Build limpio (277.7 kB / 87 kB gzip; +7 kB por el formateo y las utilidades). Sin dependencias nuevas: todo el formateo se hace con `BigInt` + `Intl.toLocaleString`.

## Pruebas manuales

Con el backend y el frontend corriendo, escribir en la caja de búsqueda:

| Caso | Qué verificar |
|---|---|
| `latest` | Tabla con el último bloque, timestamp *"hace pocos segundos"*, gas usado y % sensato (~50 %), lista de primeras 10 tx con valores en ETH. |
| `18000000` | Timestamp correcto (*"hace 2 años"* aprox), transacciones expandidas, cuenta total > preview. |
| `0xeda5c9aa795d7a9a8a9d5fc1a4135b9345edf7aadd0cbf68586952818a61a903` | Tx con bloque, from/to, valor, nonce, gas en gwei. |
| `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045` (Vitalik) | Balance en ETH con separadores y el wei crudo debajo. |
| Desplegar "Ver JSON completo" | Muestra el JSON original sin alterar. |
| Enlaces "Etherscan" | Abren en pestaña nueva con la info equivalente. |

## Capturas

### Bloque formateado

![Bloque #24.904.153 formateado](../assets/images/bloque.png)

> Ejemplo real de `/block/latest`: número con separadores, timestamp *"hace 6 segundos"*, gas usado `31.920.835 / 60.000.000 (53.20%)`, tamaño en bytes y preview de las primeras 10 transacciones con `shortenHex` + valor en ETH.

### Transacción formateada

![Transacción con todos sus datos](../assets/images/transaccion.png)

> `TxView` con bloque `#24.904.160`, valor `0 ETH (0 wei)`, nonce `27.240`, gas límite `35.000`, gas price `0,674 gwei`, priority fee `0,51 gwei`, chain ID y posición dentro del bloque. Abajo, el `<details>` plegable para ver el JSON crudo.

### Balance formateado

![Balance de Vitalik Buterin](../assets/images/balance.png)

> `BalanceView` sobre la cuenta de Vitalik: `1,32931 ETH`, wei con separadores (`1.329.310.332.079.790.800`) y wei crudo tal y como llega del backend.

## Incidencias y soluciones

Sin incidencias. Algunas decisiones de diseño a dejar por escrito:

- **Formato español con coma decimal**: `es-ES` usa `,` como decimal y `.` como millar. Queda coherente con la localización del proyecto.
- **No usamos `Intl.RelativeTimeFormat`**: elegir la unidad adecuada manualmente requería una tabla igual que el fallback, así que hacemos el cálculo a mano y devolvemos strings en español sin depender del API nativo (que solo formatea una unidad a la vez).
- **`<details>` con el JSON crudo**: viene gratis en HTML, no requiere librería de colapso, y mantiene disponible la información completa por si alguien quiere inspeccionar un campo no formateado.

## Checklist

- [x] Tipos `BlockTx`, `BlockResponse`, `TxResponse` refinados en `lib/api.ts`.
- [x] `lib/format.ts` con utilidades puras (BigInt donde toca).
- [x] `BlockView` formateado + lista de tx + detalle plegable.
- [x] `TxView` formateado (EIP-1559 incluido) + detalle plegable.
- [x] `BalanceView` formateado + detalle plegable.
- [x] Enlaces externos a Etherscan en las tres vistas.
- [x] Estilos de tabla, mono, muted, json-details en `index.css`.
- [x] `yarn build` sin errores.
- [x] Capturas añadidas: `bloque.png`, `transaccion.png`, `balance.png` en `assets/images/`.
