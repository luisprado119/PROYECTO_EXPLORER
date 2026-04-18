import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <section>
      <h2>404 — Página no encontrada</h2>
      <p>
        La ruta que buscas no existe. <Link to="/">Volver al inicio</Link>.
      </p>
    </section>
  )
}

export default NotFound
