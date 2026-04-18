# 10 — Enlaces entre vistas

> Estado: **Completado**

## Objetivo

Cerrar la navegación interna del explorer: que cualquier hash o address que aparezca en una vista sea un enlace a su ficha correspondiente. Así el usuario puede **recorrer la cadena** saltando del bloque a sus transacciones y de cada transacción al balance de sus cuentas.

El backend no se toca. Tampoco la capa de fetching ni las páginas. Todo el paso ocurre en los tres `XxxView` y en `Home`, y un par de líneas nuevas de CSS.

## Requisitos previos

- Paso [09 — Formateo de datos](./09-formateo-datos.md) completado.

## Grafo de navegación

```
              Home ─── /block/latest ───────────┐
               │                                │
               └─── /balance/:address ◄────┐    │
                                           │    │
                                           │    ▼
   ┌──────────────────────────► BlockView  │
   │            ▲                │         │
   │            │                ├── miner ┤
   │            │                │         │
   │            │                ├── tx.hash ───────► TxView
   │            │                │                     │
   │            │                └── tx.from/to ───────┤
   │            │                                      │
   │            │                   from/to ───────────┘
   │            │                       │
   │            └── blockNumber ◄───────┘
   │
   └── BalanceView (hoja — no tiene enlaces internos salientes)
```

## Cambios por archivo

### `components/TxView.tsx`

- `blockNumber` → `Link to={`/block/${tx.blockNumber}`}`.
- `from` → `Link to={`/balance/${tx.from}`}`.
- `to` → `Link to={`/balance/${tx.to}`}` cuando no es `null` (se mantiene el texto *"— (creación de contrato)"* cuando sí lo es).

### `components/BlockView.tsx`

- `miner` → `Link to={`/balance/${block.miner}`}`.
- Cada fila de la lista de transacciones (`TxRow`):
  - `hash` (acortado) → `Link to={`/tx/${tx.hash}`}`.
  - `from` → `Link to={`/balance/${tx.from}`}`.
  - `to` → `Link to={`/balance/${tx.to}`}` (o texto *"— (creación)"* si `null`).

### `pages/Home.tsx`

- Reescrita como mini-guía de uso: explica el flujo (bloque → tx → balance) y deja atajos a `/block/latest`, un bloque histórico y la address de Vitalik.

### `src/index.css`

Nueva clase `.link-mono`: enlace monoespaciado con subrayado punteado sutil y color más apagado en reposo que se intensifica en hover. Evita que una tabla llena de hashes azules se vuelva ruidosa mientras mantiene la señal visual de "esto se puede clicar".

```css
.link-mono {
  font-family: ui-monospace, 'SFMono-Regular', Consolas, monospace;
  color: #243b8c;
  text-decoration: none;
  border-bottom: 1px dotted rgba(53, 87, 255, 0.35);
  transition: color 0.12s ease, border-color 0.12s ease;
}

.link-mono:hover {
  color: #3557ff;
  border-bottom-color: #3557ff;
}
```

## Decisiones de diseño

- **Se usa `<Link>` de `react-router-dom`** (no `<a href>`). Así la navegación no recarga la página y React Query mantiene su caché; bloques y transacciones ya visitados se muestran al instante al volver.
- **El hash largo del bloque y la transacción se dejan como texto plano** (no-link) en la tabla de `BlockView`/`TxView` porque apuntarían a la misma página en la que estás; queda como identificador.
- **Hash `blockHash` en `TxView`**: se muestra acortado junto al número (también sin link por el mismo motivo — navegar por número es lo natural).
- **`BalanceView` no tiene enlaces salientes** porque es el nodo hoja del grafo. Si en el futuro el backend expusiera "últimas tx de una address", aquí podríamos pinchar en esas txs.
- **`target="_blank"` solo en enlaces externos** (Etherscan). Los internos son navegación SPA normal.

## Validación

```bash
cd frontend
yarn build   # tsc -b && vite build → OK
```

Build sin errores (278.9 kB / 87.3 kB gzip, +1.2 kB por el Home ampliado y las clases nuevas). Sin dependencias nuevas.

## Pruebas manuales (flujo completo end-to-end)

1. Desde `Home`, haz clic en **"Abrir el último bloque"** → `/block/latest`.
2. En la lista de transacciones, haz clic en cualquier hash → `/tx/0x…`.
3. En la ficha de la transacción:
   - Haz clic en el número de bloque → vuelves al bloque (instantáneo, viene del caché de React Query).
   - Haz clic en `Desde` → `/balance/0x…` del emisor.
   - Haz clic en `Hacia` → balance del receptor.
4. Desde cualquier bloque, haz clic en el **miner** → su balance.
5. Botón "Atrás" del navegador funciona correctamente en todo el flujo.

## Capturas

### Home con los atajos

![Home del explorer con la mini-guía](../assets/images/proyecto-final.png)

> `Home.tsx` reescrito como punto de partida: mini-guía del flujo bloque → tx → balance y enlaces internos a `/block/latest`, `/block/18000000` y `/balance/0xd8dA…96045`.

### Bloque con enlaces a miner y transacciones

![BlockView con enlaces internos activos](../assets/images/bloque.png)

> En la tabla, **Miner** es un enlace azul monoespaciado (`.link-mono`). En la lista de transacciones cada `hash`, `from` y `to` es clicable: hash → `TxView`, from/to → `BalanceView`.

### Transacción con enlaces a bloque, `from` y `to`

![TxView con enlaces a su bloque y cuentas](../assets/images/transaccion.png)

> En la ficha de la tx, `Bloque #24.904.160` enlaza a `BlockView`, y `Desde` / `Hacia` enlazan al balance de cada cuenta. La navegación es SPA, así que al volver atrás el bloque se recupera instantáneo desde el caché de React Query.

## Incidencias y soluciones

Sin incidencias. Un par de pruebas que conviene hacer:

- **Bloque con tx de creación de contrato** (`to: null`): se muestra *"— (creación)"* en la lista y *"— (creación de contrato)"* en la ficha, sin link roto.
- **Hash o address en mayúsculas vs minúsculas**: Ethereum reconoce ambos; el backend valida address con `web3.utils.isAddress` que acepta checksum y minúsculas. Los enlaces pasan el valor tal cual llega del JSON.

## Checklist

- [x] `TxView` enlaza `from`, `to` y `blockNumber`.
- [x] `BlockView` enlaza `miner` y todas las tx de la lista (`hash`, `from`, `to`).
- [x] `BalanceView` queda como hoja (sin enlaces internos salientes).
- [x] `Home` explica el flujo bloque → tx → balance.
- [x] `.link-mono` creado para enlaces monoespaciados discretos.
- [x] `yarn build` sin errores.
- [x] Navegación bloque ↔ tx ↔ balance verificada manualmente.
- [x] Capturas añadidas: `proyecto-final.png`, `bloque.png`, `transaccion.png` en `assets/images/`.
