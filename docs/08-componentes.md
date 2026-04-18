# 08 — Componentes Balance / Tx / Bloque

> Estado: **Completado**

## Objetivo

Separar las **páginas** (lógica: fetching, estados) de los **componentes de presentación** (`BlockView`, `TxView`, `BalanceView`). Cada componente recibe un dato tipado por props y se encarga de mostrarlo; las páginas orquestan `useParams` + `useQuery` y delegan el render.

Para el paso 08 los componentes de presentación se limitan a **mostrar el JSON tal cual** (igual que hacíamos en el paso 07, pero ya en su propio archivo). El formateo bonito llega en el paso 09, donde solo habrá que modificar esas vistas.

## Requisitos previos

- Paso [07 — React Query + CORS](./07-react-query-cors.md) completado.

## Motivación del split

En el paso 07 las páginas (`pages/Bloque.tsx`, etc.) mezclaban tres responsabilidades:

1. Leer parámetros de ruta.
2. Lanzar la query con React Query.
3. Renderizar loading / error / datos.

Al crecer el proyecto eso se vuelve difícil de mantener. Con la división:

- `pages/Bloque.tsx` — *container*: lee params, lanza query, muestra estados.
- `components/BlockView.tsx` — *presentational*: recibe `block: BlockResponse` y lo pinta.
- `components/StateMessage.tsx` — reutilizable para loading/error en las tres páginas.

El paso 09 se vuelve trivial: **solo se tocan los `XxxView`** para formatear los datos; las páginas se quedan igual.

## Estructura tras el paso 08

```
frontend/src/
├── components/
│   ├── BalanceView.tsx     # Render de la respuesta de /getBalance
│   ├── BlockView.tsx       # Render de la respuesta de /getBlock
│   ├── Header.tsx          # (sin cambios)
│   ├── StateMessage.tsx    # Loading / error reutilizable
│   └── TxView.tsx          # Render de la respuesta de /getTx
├── lib/
│   ├── api.ts              # (sin cambios)
│   └── detectQuery.ts      # (sin cambios)
├── pages/
│   ├── Balance.tsx         # useParams + useQuery + <BalanceView/>
│   ├── Bloque.tsx          # useParams + useQuery + <BlockView/>
│   ├── Home.tsx            # (sin cambios)
│   ├── NotFound.tsx        # (sin cambios)
│   └── Tx.tsx              # useParams + useQuery + <TxView/>
├── App.tsx
├── Layout.tsx
├── main.tsx
└── index.css
```

**Eliminado**: `components/JsonResult.tsx` (lo sustituye `StateMessage` + los tres `XxxView`).

## Código clave

### `components/StateMessage.tsx`

Discriminated union para que TypeScript fuerce a pasar `children` con el error:

```tsx
type Props =
  | { kind: 'loading'; children?: ReactNode }
  | { kind: 'error'; children: ReactNode }

function StateMessage(props: Props) {
  if (props.kind === 'loading') {
    return <p className="state state-loading">{props.children ?? 'Cargando…'}</p>
  }
  return (
    <div className="state state-error" role="alert">
      <strong>Error: </strong>{props.children}
    </div>
  )
}
```

### `components/BlockView.tsx`

```tsx
import type { BlockResponse } from '../lib/api'

function BlockView({ block }: { block: BlockResponse }) {
  return <pre className="json-box">{JSON.stringify(block, null, 2)}</pre>
}
```

`TxView` y `BalanceView` siguen el mismo patrón con `TxResponse` y `BalanceResponse`.

### `pages/Bloque.tsx`

Container puro: parámetros → query → estados.

```tsx
function Bloque() {
  const { number = '' } = useParams<{ number: string }>()

  const { data, error, isLoading } = useQuery({
    queryKey: ['block', number],
    queryFn: () => fetchBlock(number),
    enabled: Boolean(number),
  })

  return (
    <section>
      <h2>Bloque</h2>
      <p>Consulta: <code>{number}</code></p>
      {isLoading && <StateMessage kind="loading" />}
      {error && <StateMessage kind="error">{error.message}</StateMessage>}
      {data && <BlockView block={data} />}
    </section>
  )
}
```

`Tx` y `Balance` son idénticos cambiando el endpoint y el componente de presentación.

## Validación

```bash
cd frontend
yarn build
```

Build limpio. Sin dependencias nuevas (el split es solo un refactor interno).

## Pruebas manuales

Desde el header:

- `latest` → `/block/latest` → JSON completo del último bloque.
- `18000000` → `/block/18000000` → JSON del bloque.
- `0xeda5c9aa795d7a9a8a9d5fc1a4135b9345edf7aadd0cbf68586952818a61a903` → `/tx/...` → JSON de la transacción.
- `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045` → `/balance/...` → `{ address, wei, eth }`.

Todas deben mostrar:

1. `Cargando…` (azul) durante la petición.
2. El JSON pretty-printed (caja oscura) cuando responde.
3. Mensaje rojo cuando la respuesta no es 200 (p.ej. tx inexistente, backend caído).

> _Capturas pendientes: `docs/images/08-bloque-json.png`, `docs/images/08-tx-json.png`, `docs/images/08-balance-json.png`._

## Incidencias y soluciones

Sin incidencias. Refactor limpio que pasa `yarn build` a la primera.

## Checklist

- [x] `components/BlockView.tsx`, `TxView.tsx`, `BalanceView.tsx` creados.
- [x] `components/StateMessage.tsx` reutilizable con discriminated union.
- [x] `pages/Bloque.tsx`, `Tx.tsx`, `Balance.tsx` reducidas a orquestación.
- [x] `JsonResult.tsx` eliminado (ya no se usa).
- [x] `yarn build` sin errores.
- [ ] Capturas añadidas a `docs/images/`.
