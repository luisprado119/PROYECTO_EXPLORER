# 06 — Formulario de búsqueda

> Estado: **Completado**

## Objetivo

Activar la caja de texto del header como **formulario**: al hacer submit, detecta automáticamente si el valor es un bloque, una transacción o una address, y navega a la ruta correspondiente. Si el valor no es válido, muestra un mensaje de error sin recargar la página.

## Requisitos previos

- Paso [05 — Router en el frontend](./05-frontend-router.md) completado.

## Lógica de detección

| Entrada | Patrón | Ruta destino |
|---|---|---|
| `latest` (case-insensitive) | Literal | `/block/latest` |
| Solo dígitos | `/^\d+$/` | `/block/:number` |
| `0x` + 64 hex | `/^0x[a-fA-F0-9]{64}$/` | `/tx/:hash` |
| `0x` + 40 hex | `/^0x[a-fA-F0-9]{40}$/` | `/balance/:address` |
| Vacío | — | Error: *“Escribe un bloque, tx o address.”* |
| Empieza por `0x` pero no cuadra | — | Error con longitudes esperadas |
| Otro | — | Error genérico |

El orden de las comprobaciones es intencional: primero `latest`, luego número, luego tx (64 es más específico que 40), luego address.

## Decisiones de diseño

- **Función pura `detectQuery`** separada del componente en `src/lib/detectQuery.ts`. Recibe un string, devuelve un *discriminated union*. Facilita cambiarla y razonar sobre ella sin React.
- **Sin dependencia de `ethers`/`web3` en el frontend**: la validación del hash y de la address se hace por regex. El backend ya valida con `web3.utils.isAddress(...)`, así que no duplicamos aquí esa librería pesada solo para un check de formato.
- **Error en el header, no `alert()`**. Se muestra un `<p role="alert">` con estilo sutil (rojo suave) y se limpia automáticamente al escribir de nuevo.
- **Limpiar el input al navegar** para que al volver al header no quede la última búsqueda pegada.
- **Header en columna**: ahora tiene dos filas — la superior con marca + form, y la inferior (opcional) con el mensaje de error. Así el error no descuadra el layout.

## Estructura añadida

```
frontend/src/
├── components/
│   └── Header.tsx          # Form + useNavigate + estado de error
└── lib/
    └── detectQuery.ts      # Función pura de clasificación
```

## Código clave

### `src/lib/detectQuery.ts`

```ts
export type DetectedQuery =
  | { kind: 'block'; path: `/block/${string}` }
  | { kind: 'tx'; path: `/tx/${string}` }
  | { kind: 'balance'; path: `/balance/${string}` }
  | { kind: 'invalid'; reason: string }

const BLOCK_NUMBER_RE = /^\d+$/
const TX_HASH_RE = /^0x[a-fA-F0-9]{64}$/
const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/

export function detectQuery(raw: string): DetectedQuery {
  const value = raw.trim()
  if (!value) return { kind: 'invalid', reason: 'Escribe un bloque, tx o address.' }
  if (value.toLowerCase() === 'latest') return { kind: 'block', path: '/block/latest' }
  if (BLOCK_NUMBER_RE.test(value)) return { kind: 'block', path: `/block/${value}` }
  if (TX_HASH_RE.test(value)) return { kind: 'tx', path: `/tx/${value}` }
  if (ADDRESS_RE.test(value)) return { kind: 'balance', path: `/balance/${value}` }
  if (value.startsWith('0x')) {
    return {
      kind: 'invalid',
      reason: 'Formato hexadecimal inválido. Usa 0x + 40 caracteres (address) o 0x + 64 caracteres (tx).',
    }
  }
  return {
    kind: 'invalid',
    reason: 'No parece un bloque, tx ni address. Prueba con un número o un 0x...',
  }
}
```

### `src/components/Header.tsx`

```tsx
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { detectQuery } from '../lib/detectQuery'

function Header() {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = detectQuery(value)
    if (result.kind === 'invalid') {
      setError(result.reason)
      return
    }
    setError(null)
    setValue('')
    navigate(result.path)
  }

  return (
    <header className="app-header">
      <div className="app-header-row">
        <Link to="/" className="app-brand">Proyecto Explorer</Link>
        <form className="app-search-form" onSubmit={handleSubmit} noValidate>
          <input
            type="text"
            className="app-search"
            placeholder="Bloque (nº o 'latest'), tx (0x…64) o address (0x…40)"
            aria-label="Buscar bloque, tx o address"
            aria-invalid={error ? true : undefined}
            value={value}
            onChange={(e) => { setValue(e.target.value); if (error) setError(null) }}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="app-search-btn">Buscar</button>
        </form>
      </div>
      {error && <p className="app-search-error" role="alert">{error}</p>}
    </header>
  )
}

export default Header
```

## Tabla de pruebas manuales

Con `yarn dev` arriba (`http://localhost:5173/`), escribe en la caja y pulsa **Buscar** / `Enter`:

| Entrada | Resultado esperado |
|---|---|
| (vacío) | Error: *“Escribe un bloque, tx o address.”* |
| `latest` | Navega a `/block/latest` |
| `LATEST` | Navega a `/block/latest` |
| `18000000` | Navega a `/block/18000000` |
| `0xeda5c9aa795d7a9a8a9d5fc1a4135b9345edf7aadd0cbf68586952818a61a903` | Navega a `/tx/0xeda5…1a903` |
| `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045` | Navega a `/balance/0xd8dA…96045` |
| `0x123` | Error: formato hex inválido |
| `hola` | Error genérico |

## Validación

```bash
cd frontend
yarn build   # tsc -b && vite build → OK
```

Build y typecheck pasan. No se añaden dependencias nuevas (solo `react-router-dom` ya instalado).

> _Captura pendiente: `docs/images/06-form.png`._

## Incidencias y soluciones

- **El mensaje de error rompía el layout del header**. El header era `display: flex; align-items: center`, así que el `<p>` se colaba en la misma fila. Solución: pasar el header a `flex-direction: column` y envolver marca + form en un `.app-header-row` con `display: flex`. El error ahora ocupa una segunda fila opcional.

## Checklist

- [x] Función `detectQuery` aislada en `src/lib/`.
- [x] Header convertido en formulario con `onSubmit`.
- [x] `useNavigate` redirige a la ruta correcta según el tipo de entrada.
- [x] Mensaje de error inline (sin `alert()`).
- [x] Se limpia el error al seguir escribiendo.
- [x] `yarn build` sin errores.
- [ ] Captura añadida a `docs/images/`.
