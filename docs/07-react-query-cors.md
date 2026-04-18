# 07 — React Query + CORS

> Estado: **Completado**

## Objetivo

Conectar el frontend con el backend y manejar correctamente peticiones remotas:

1. Activar **CORS** en el backend para que el navegador permita al dev server de Vite (`http://localhost:5173`) llamar a la API en `http://localhost:3000`.
2. Añadir **React Query** (`@tanstack/react-query`) al frontend para gestionar peticiones, caché, reintentos y estados (loading / error / success).
3. Centralizar las llamadas al backend en un **cliente API** tipado.
4. Hacer que `Bloque`, `Tx` y `Balance` consuman el backend y muestren el JSON bruto (el formateo bonito llega en el paso 09).

## Requisitos previos

- Paso [04](./04-rutas-web3.md) (backend operativo).
- Paso [06](./06-formulario.md) (formulario navegando a las rutas).

## Comandos ejecutados

### Backend

```powershell
cd backend
yarn add cors
yarn add -D @types/cors
```

### Frontend

```powershell
cd frontend
yarn add @tanstack/react-query
```

## Paquetes instalados

| Paquete | Dónde | Versión | Uso |
|---|---|---|---|
| `cors` | backend dep | 2.8.6 | Middleware de Express para gestionar cabeceras CORS. |
| `@types/cors` | backend devDep | 2.8.19 | Tipos TS para `cors`. |
| `@tanstack/react-query` | frontend dep | 5.99.0 | Cliente de fetching con caché, loading/error state y reintentos. |

## Variables de entorno

### Frontend — `frontend/.env`

Vite solo inyecta variables que empiezan por `VITE_`. Añadimos una para la URL base del backend:

```env
VITE_API_URL=http://localhost:3000
```

Se añade `.env` al `.gitignore` del frontend y se deja `.env.example` versionado con los valores por defecto.

### Backend — `backend/.env` (opcional)

Por defecto el backend permite los dos orígenes típicos de Vite. Si queremos cambiar la lista, usamos `CORS_ORIGINS` (separados por coma, sin espacios):

```env
# CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

## CORS en el backend

Se añade justo después de crear el `app`, antes de las rutas:

```ts
import cors from 'cors'

const CORS_ORIGINS = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || CORS_ORIGINS.includes(origin)) {
        callback(null, true)
        return
      }
      console.warn(`CORS bloqueado para origen ${origin}`)
      callback(null, false)
    },
  }),
)
```

Puntos clave:

- `origin` es `undefined` para peticiones que no envían cabecera `Origin` (curl, servidor a servidor, REST Client). Las dejamos pasar — si el backend estuviera expuesto a internet habría que ser más estricto.
- Para orígenes no permitidos devolvemos `callback(null, false)` en vez de lanzar. Así la respuesta sigue siendo limpia (200 con JSON) pero **sin** cabecera `Access-Control-Allow-Origin`, y el navegador bloquea por sí mismo. Si lanzáramos, Express respondería `500` con HTML.
- Al arrancar el servidor, un `console.log` adicional muestra la lista de orígenes permitidos para que sea obvio en los logs.

### Verificación con curl

Origen permitido → devuelve la cabecera ACAO:

```bash
curl.exe -s -D - -H "Origin: http://localhost:5173" \
  http://localhost:3000/getBalance/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 -o NUL
```

```
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
```

Origen no permitido → 200 pero **sin** ACAO (el navegador bloqueará):

```bash
curl.exe -s -D - -H "Origin: http://evil.com" \
  http://localhost:3000/getBalance/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 -o NUL
```

```
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
```

## React Query en el frontend

### `src/main.tsx`

Se envuelve `<App />` con `QueryClientProvider` y se configura un cliente con valores sensatos para una app tipo explorer:

```tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,        // La data se considera fresca 30s → no refetch al cambiar de tab
      retry: 1,                 // Solo 1 reintento (evita machacar el provider en errores reales)
      refetchOnWindowFocus: false,
    },
  },
})
```

### Cliente API — `src/lib/api.ts`

Cliente pequeño con un único helper `request<T>()` y funciones tipadas `fetchBlock`, `fetchTx`, `fetchBalance`. Cosas relevantes:

- Lee la URL base desde `import.meta.env.VITE_API_URL`.
- Define una clase propia `ApiError` con el `status` HTTP para distinguir errores de red (status 0), errores del backend (400/404/500) y éxitos.
- Lee el body como texto y lo intenta parsear como JSON, así si el backend devuelve `{ok: false, error: "..."}` el mensaje llega bonito al usuario.
- Usa `encodeURIComponent` en los parámetros por seguridad (aunque las rutas reales son hex o `latest`).

```ts
async function request<T>(path: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`)
  } catch {
    throw new ApiError(`No se pudo contactar con el backend (${API_URL}). ¿Está arrancado?`, 0)
  }

  let body: unknown = null
  const text = await response.text()
  if (text) {
    try { body = JSON.parse(text) } catch { body = text }
  }

  if (!response.ok) {
    const errorMessage =
      (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : null) ?? (typeof body === 'string' ? body : null) ?? `Error ${response.status}`
    throw new ApiError(errorMessage, response.status)
  }

  return body as T
}
```

### Componente reutilizable `JsonResult`

Para no duplicar los tres estados en cada página:

```tsx
type Props = {
  isLoading: boolean
  error: Error | null
  data: unknown
}

function JsonResult({ isLoading, error, data }: Props) {
  if (isLoading) return <p className="state state-loading">Cargando…</p>
  if (error) return <div className="state state-error" role="alert"><strong>Error:</strong> {error.message}</div>
  return <pre className="json-box">{JSON.stringify(data, null, 2)}</pre>
}
```

### Páginas (`Bloque`, `Tx`, `Balance`)

Todas tienen la misma forma:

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
      <JsonResult isLoading={isLoading} error={error} data={data} />
    </section>
  )
}
```

El `queryKey` lleva el tipo y el parámetro, así React Query cachea cada bloque/tx/address por separado y al navegar a una ruta ya visitada la muestra al instante (respondiendo del caché).

## Pruebas manuales

1. Arranca el backend: `cd backend && yarn dev`. En los logs debe aparecer:
   ```
   CORS permitido para: http://localhost:5173, http://127.0.0.1:5173
   ```
2. Arranca el frontend: `cd frontend && yarn dev`.
3. En la caja del header prueba:
   - `latest` → bloque más reciente (verás el JSON gigante con `transactions`).
   - `18000000` → bloque antiguo.
   - `0xeda5c9aa795d7a9a8a9d5fc1a4135b9345edf7aadd0cbf68586952818a61a903` → tx real.
   - `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045` → balance de Vitalik.
4. Vuelve a escribir un valor ya consultado: la respuesta aparece **instantánea** (caché).
5. Para probar un error: `0x0000000000000000000000000000000000000000000000000000000000000001` → el backend responde 404 y se ve el mensaje rojo *"Transacción no encontrada"*.
6. Para probar "backend caído": corta el backend y recarga una ruta → aparece *"No se pudo contactar con el backend…"*.

## Incidencias y soluciones

### 1. `tsc` falla con `erasableSyntaxOnly`

Al hacer `yarn build` en el frontend saltó:

```
src/lib/api.ts(14,5): error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.
```

La plantilla de Vite + TS 5.8 activa `erasableSyntaxOnly`, que prohíbe los *parameter properties* (`public/private` en los args del constructor). Solución: declarar la propiedad explícitamente.

```ts
// ❌ Antes
class ApiError extends Error {
  constructor(message: string, public readonly status: number) { ... }
}

// ✅ Después
class ApiError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}
```

### 2. Origen no permitido devolvía HTML 500

La primera versión del middleware usaba `callback(new Error(...))` para orígenes no permitidos, lo que hacía que Express respondiera con su página de error HTML por defecto (500). Solución: `callback(null, false)` — la respuesta sigue siendo la normal del endpoint, pero no lleva la cabecera ACAO, así que el navegador ya bloquea por sí solo. Menos ruido y más estándar.

## Checklist

- [x] `cors` instalado y configurado en el backend con lista de orígenes permitidos.
- [x] Log `CORS permitido para: …` en el arranque.
- [x] `@tanstack/react-query` instalado y `QueryClientProvider` configurado.
- [x] `VITE_API_URL` añadido a `frontend/.env` + `.env.example` y `.env` en `.gitignore`.
- [x] `src/lib/api.ts` con `ApiError`, `fetchBlock`, `fetchTx`, `fetchBalance`.
- [x] `JsonResult` reutilizable para loading / error / éxito.
- [x] `Bloque`, `Tx` y `Balance` usando `useQuery` y mostrando el JSON.
- [x] `yarn build` (frontend) y `yarn typecheck` (backend) sin errores.
- [x] CORS verificado con curl (origen permitido vs. no permitido).
- [ ] Captura del flujo completo añadida a `docs/images/`.
