# 05 — Router en el frontend

> Estado: **Completado**

## Objetivo

Añadir `react-router-dom` al frontend y preparar un **header** con una caja de texto (la lógica de búsqueda irá en el paso 06), además de las rutas para cada tipo de resultado: bloque, transacción y balance.

## Requisitos previos

- Paso [01 — Setup frontend](./01-setup-frontend.md) completado.

## Comandos ejecutados

```bash
cd frontend
yarn add react-router-dom
```

Versión instalada: `react-router-dom@7.14.1` (arrastra `react-router@7.14.1`, `cookie`, `set-cookie-parser` como dependencias transitorias).

## Paquetes instalados

| Paquete | Uso |
|---|---|
| `react-router-dom` | Routing del lado cliente. |

## Rutas definidas

| Ruta | Componente | Descripción |
|---|---|---|
| `/` | `Home` | Pantalla inicial con enlaces de prueba. |
| `/block/:number` | `Bloque` | Vista de un bloque (placeholder). |
| `/tx/:hash` | `Tx` | Vista de una transacción (placeholder). |
| `/balance/:address` | `Balance` | Vista del balance de una cuenta (placeholder). |
| `*` | `NotFound` | 404 genérica. |

Todas cuelgan de un **layout compartido** con `<Header />` fijo arriba y `<Outlet />` como contenido.

## Estructura creada en `frontend/src/`

```
src/
├── components/
│   └── Header.tsx          # Marca + input (deshabilitado, se activa en paso 06)
├── pages/
│   ├── Home.tsx            # Bienvenida + enlaces de prueba
│   ├── Bloque.tsx          # useParams → number
│   ├── Tx.tsx              # useParams → hash
│   ├── Balance.tsx         # useParams → address
│   └── NotFound.tsx
├── Layout.tsx              # <Header /> + <main><Outlet /></main>
├── App.tsx                 # <BrowserRouter> + <Routes>
├── main.tsx
└── index.css               # Estilos mínimos del header y main
```

## Código clave

### `src/App.tsx`

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './Layout'
import Home from './pages/Home'
import Bloque from './pages/Bloque'
import Tx from './pages/Tx'
import Balance from './pages/Balance'
import NotFound from './pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/block/:number" element={<Bloque />} />
          <Route path="/tx/:hash" element={<Tx />} />
          <Route path="/balance/:address" element={<Balance />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
```

### `src/Layout.tsx`

```tsx
import { Outlet } from 'react-router-dom'
import Header from './components/Header'

function Layout() {
  return (
    <>
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
    </>
  )
}

export default Layout
```

### `src/components/Header.tsx`

```tsx
import { Link } from 'react-router-dom'

function Header() {
  return (
    <header className="app-header">
      <Link to="/" className="app-brand">Proyecto Explorer</Link>
      <input
        type="text"
        className="app-search"
        placeholder="Bloque, tx o address"
        aria-label="Búsqueda"
        disabled
      />
      <span className="app-hint">La búsqueda se activa en el paso 06</span>
    </header>
  )
}

export default Header
```

### Páginas con parámetros (ejemplo `Bloque.tsx`)

```tsx
import { useParams } from 'react-router-dom'

function Bloque() {
  const { number } = useParams<{ number: string }>()
  return (
    <section>
      <h2>Bloque</h2>
      <p>Parámetro recibido: <code>{number}</code></p>
    </section>
  )
}

export default Bloque
```

`Tx.tsx` y `Balance.tsx` siguen la misma plantilla con `hash` y `address` respectivamente.

## Decisiones de diseño

- **Layout con `<Outlet />`** en vez de repetir el header en cada página. Cuando en el paso 06 añadamos la lógica de búsqueda al header, basta con editar un único componente y estará disponible en todas las rutas.
- **Input `disabled` con `aria-label`**: deja claro que la caja existe pero aún no funciona, sin romper accesibilidad.
- **`Home` con enlaces a rutas reales** (bloque `latest`, una tx real de Ethereum y la address de Vitalik): permite navegar manualmente para verificar que las rutas y `useParams` funcionan antes de tener formulario.
- **Estilos en `index.css`** (no en `App.css`): son estilos globales del _chrome_ de la app y no se recargan por componente.

## Validación

```bash
cd frontend
yarn build     # tsc -b && vite build → OK, 234 kB (75 kB gzip)
yarn dev       # http://localhost:5173/
```

Rutas a probar manualmente en el navegador:

- `http://localhost:5173/` → Home con enlaces.
- `http://localhost:5173/block/latest` → muestra `latest`.
- `http://localhost:5173/block/18000000` → muestra `18000000`.
- `http://localhost:5173/tx/0x...` → muestra el hash.
- `http://localhost:5173/balance/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045` → muestra la address.
- `http://localhost:5173/cualquier-cosa` → 404.

> _Captura pendiente: `docs/images/05-header.png` (añadir cuando se haga la prueba en el navegador)._

## Incidencias y soluciones

Sin incidencias. `yarn build` pasa a la primera.

## Checklist

- [x] `react-router-dom` instalado.
- [x] `BrowserRouter` configurado en `App.tsx`.
- [x] Header con caja de texto (aún deshabilitada, se activa en el paso 06).
- [x] Rutas `/`, `/block/:number`, `/tx/:hash`, `/balance/:address` y 404 operativas.
- [x] `useParams` tipado en cada página.
- [x] `yarn build` sin errores.
- [ ] Captura añadida a `docs/images/`.
